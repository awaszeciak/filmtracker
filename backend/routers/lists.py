from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from sqlalchemy import select
from ..models.user import User
from ..models.film import Film
from ..models.list import List
from ..models.film_list import FilmList
from backend.database import get_db
from backend.dependencies import get_current_user
from ..models.list_create import ListCreate

router = APIRouter()

def ensure_default_lists(current_user: User, db: Session):
    default_lists = {
        "obejrzane": "Obejrzane",
        "do_obejrzenia": "Do obejrzenia"
    }

    for list_type, list_name in default_lists.items():
        stmt = select(List).where(List.id_uzytkownika == current_user.id_uzytkownika, List.typ == list_type)

        existing_list = db.scalar(stmt)

        if existing_list is None:
            new_list = List(id_uzytkownika=current_user.id_uzytkownika, nazwa=list_name, typ=list_type)

            db.add(new_list)

    
    db.commit()


@router.get("/lists")
def get_lists(current_user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    ensure_default_lists(current_user, db)
    stmt = select(List).where(List.id_uzytkownika == current_user.id_uzytkownika, List.typ != 'ulubione')
    lists = db.scalars(stmt).all()
    return lists



@router.post("/lists")
def create_list(data: ListCreate, current_user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    new_list = List(id_uzytkownika=current_user.id_uzytkownika, nazwa = data.nazwa, typ="wlasna")
    db.add(new_list)
    db.commit()
    db.refresh(new_list)

    return new_list


@router.get("/lists/{id}")
def get_list(id: int, current_user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    stmt = select(List).where(List.id_uzytkownika == current_user.id_uzytkownika, List.id_listy == id)
    list = db.scalar(stmt)

    stmt_film = select(Film).join(FilmList, FilmList.id_filmu == Film.id_filmu).where(FilmList.id_listy == id)
    films = db.scalars(stmt_film).all()

    if list is None:
        raise HTTPException(404, "List not found")

    return {
        "list": {
            "id_listy": list.id_listy,
            "nazwa": list.nazwa,
            "typ": list.typ
        },
        "films": films
    }


@router.post("/lists/{id}/films/{film_id}", status_code=201)
def add_film_to_list(id: int, film_id: int, current_user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    stmt_list = select(List).where(List.id_listy == id, List.id_uzytkownika == current_user.id_uzytkownika)
    list = db.scalar(stmt_list)

    if list is None:
        raise HTTPException(404, "List not found")

    stmt_film = select(Film).where(Film.id_filmu == film_id)
    film = db.scalar(stmt_film)

    if film is None:
        raise HTTPException(404, "Film not found")

    stmt_film_list = select(FilmList).where(FilmList.id_filmu == film_id, FilmList.id_listy == id)
    existing_film = db.scalar(stmt_film_list)

    if existing_film is not None:
        raise HTTPException(409, "Film already exists on this list")

    film_list = FilmList(id_filmu=film_id, id_listy=id)

    db.add(film_list)
    db.commit()

    return {"message": "Film added to list successfully"}


@router.delete("/lists/{id}/films/{film_id}")
def remove_film_from_list(id: int, film_id: int, current_user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    stmt_list = select(List).where(List.id_listy == id, List.id_uzytkownika == current_user.id_uzytkownika)
    list = db.scalar(stmt_list)

    if list is None:
        raise HTTPException(404, "List not found")

    stmt_film_list = select(FilmList).where(FilmList.id_filmu == film_id, FilmList.id_listy == id)
    existing_film = db.scalar(stmt_film_list)
    
    if existing_film is None:
        raise HTTPException(404, "Film not found on this list")

    db.delete(existing_film)
    db.commit()

    return {"message": "Film removed from list successfully"}


@router.put("/lists/{id}")
def rename_list(id: int, data: ListCreate, current_user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    stmt = select(List).where(List.id_listy == id, List.id_uzytkownika == current_user.id_uzytkownika)

    user_list = db.scalar(stmt)

    if user_list is None:
        raise HTTPException(404, "List not found")

    if user_list.typ != "wlasna":
        raise HTTPException(403, "Cannot rename a system list")

    user_list.nazwa = data.nazwa

    db.commit()
    db.refresh(user_list)

    return user_list


@router.delete("/lists/{id}")
def delete_list(id: int, current_user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    stmt = select(List).where(List.id_uzytkownika == current_user.id_uzytkownika, List.id_listy == id)
    list = db.scalar(stmt)

    if list is None:
        raise HTTPException(404, "List not found")

    if list.typ != "wlasna":
        raise HTTPException(403, "Cannot delete a system list")

    db.delete(list)
    db.commit()

    return {"message": "List deleted successfully"}
    