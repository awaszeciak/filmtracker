from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from sqlalchemy import func, select
from backend.database import get_db
from backend.models import Rating, Film, User
from backend.schemas.rating import RatingCreate, RatingResponse
from backend.dependencies import get_current_user
from sqlalchemy import text
from sqlalchemy.exc import SQLAlchemyError

router = APIRouter()

@router.post("/films/{id}/rating", response_model=RatingResponse, status_code=201)
def add_rating(id: int, rating: RatingCreate, current_user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    stmt = select(Film).where(Film.id_filmu == id)
    film = db.scalars(stmt).first()

    if film is None:
        raise HTTPException(404, "Nie znaleziono filmu")

    stmt_rating = select(Rating).where(Rating.id_filmu == id).where(Rating.id_uzytkownika == current_user.id_uzytkownika)

    existing_rating = db.scalars(stmt_rating).first()

    if existing_rating is not None:
        raise HTTPException(409, "Ten film został już oceniony")

    try:
        db.execute(text("SELECT filmtracker.dodaj_ocene(:p_id_uzytkownika, :p_id_filmu, :p_ocena)"), {"p_id_uzytkownika": current_user.id_uzytkownika, "p_id_filmu": id, "p_ocena": rating.wartosc})

        db.commit()
    except SQLAlchemyError as e:
        db.rollback()
        print(repr(e))
        raise HTTPException(status_code=500, detail="Nie udało się zapisać oceny")

    saved_rating = db.scalars(stmt_rating).first()

    return saved_rating


@router.get("/films/{id}/rating", response_model=RatingResponse)
def get_rating(id: int, current_user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    
    stmt = select(Rating).where(Rating.id_filmu == id).where(Rating.id_uzytkownika == current_user.id_uzytkownika)
    
    rating = db.scalars(stmt).first()

    if rating is None:
        raise HTTPException(404, "Nie wystawiono jeszcze oceny temu filmowi")

    return rating


@router.put("/films/{id}/rating", response_model=RatingResponse)
def put_rating(id: int, rating: RatingCreate, current_user: User = Depends(get_current_user), db: Session = Depends(get_db)):

    stmt = select(Rating).where(Rating.id_filmu == id).where(Rating.id_uzytkownika == current_user.id_uzytkownika)

    existing_rating = db.scalars(stmt).first()

    if existing_rating is None:
        raise HTTPException(404, "Nie znaleziono oceny do edycji")

    existing_rating.wartosc = rating.wartosc
    db.commit()

    return existing_rating