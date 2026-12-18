from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from sqlalchemy import select, func
from backend.database import get_db
from backend.models import Film, Rating, User
from backend.dependencies import get_current_user

router = APIRouter()

@router.get("/stats/overview")
def get_overview(db: Session = Depends(get_db)):
    film_stmt = select(func.count(Film.id_filmu))
    film_count = db.scalar(film_stmt)

    rating_stmt = select(func.count(Rating.id_oceny))
    rating_count = db.scalar(rating_stmt)

    user_stmt = select(func.count(User.id_uzytkownika))
    user_count = db.scalar(user_stmt)

    return {
        "film_count": film_count,
        "rating_count": rating_count,
        "user_count": user_count
    }

