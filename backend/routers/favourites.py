from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from sqlalchemy import select
from ..models.user import User
from ..models.film import Film
from ..models.list import List
from ..models.film_list import FilmList
from backend.database import get_db
from backend.dependencies import get_current_user

router = APIRouter()

@router.post("/films/{id}/favorite")
def add_favorite(id: int, current_user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    stmt = select(Film).where(Film.id_filmu == id)
    film = db.scalar(stmt)

    if film is None:
        raise HTTPException(404, "Film not found")

    favorite_stmt = select(List).where(List.id_uzytkownika == current_user.id_uzytkownika, List.typ == 'ulubione')

    favorite_list = db.scalar(favorite_stmt)

    if favorite_list is None:
        favorite_list = List(
            id_uzytkownika=current_user.id_uzytkownika,
            nazwa="Ulubione",
            typ="ulubione"
        )
            
        db.add(favorite_list)
        db.flush()

    list_stmt = select(FilmList).where(FilmList.id_filmu == id, FilmList.id_listy == favorite_list.id_listy)
    existing_favorite = db.scalar(list_stmt)

    if existing_favorite is not None:
        raise HTTPException(409, "Film already in favorites")

    film_list = FilmList()
    film_list.id_filmu = id
    film_list.id_listy = favorite_list.id_listy

    db.add(film_list)
    db.commit()

    return {"message": "Film added to favorites"}

@router.delete("/films/{id}/favorite")
def remove_favorite(id: int, current_user: User = Depends(get_current_user), db: Session = Depends(get_db)):
        favorite_stmt = select(List).where(List.id_uzytkownika == current_user.id_uzytkownika, List.typ == 'ulubione')
        
        favorite_list = db.scalar(favorite_stmt)

        if favorite_list is None:
             raise HTTPException(404, "Favorites list not found")

        list_stmt = select(FilmList).where(FilmList.id_filmu == id, FilmList.id_listy == favorite_list.id_listy)
        existing_favorite = db.scalar(list_stmt)

        if existing_favorite is None:
             raise HTTPException(404, "Film not in favorites")

        db.delete(existing_favorite)
        db.commit()

        return {"message": "Film removed from favorites"}

@router.get("/films/{id}/favorite")
def get_favorite_status(id: int, current_user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    favorite_stmt = select(List).where(List.id_uzytkownika == current_user.id_uzytkownika, List.typ == 'ulubione')
             
    favorite_list = db.scalar(favorite_stmt)

    if favorite_list is None:
        return {"is_favorite": False}

    list_stmt = select(FilmList).where(FilmList.id_filmu == id, FilmList.id_listy == favorite_list.id_listy)
    existing_favorite = db.scalar(list_stmt)

    return {"is_favorite": existing_favorite is not None}


@router.get("/favorites")
def get_favorites(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    stmt = (
        select(Film)
        .join(FilmList, Film.id_filmu == FilmList.id_filmu)
        .join(List, FilmList.id_listy == List.id_listy)
        .where(
            List.id_uzytkownika == current_user.id_uzytkownika,
            List.typ == "ulubione"
        )
        .order_by(FilmList.data_dodania.desc())
    )

    films = db.scalars(stmt).all()

    return films