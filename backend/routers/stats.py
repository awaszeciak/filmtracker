from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from sqlalchemy import select, func
from backend.database import get_db
from backend.models import Film, Rating, User
from backend.dependencies import get_current_user
from backend.models.list import List
from backend.models.film_list import FilmList
from backend.models.genre import Genre
from backend.models.film_genre import film_genre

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


@router.get("/stats/me")
def get_user_stats(db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    rating_count_stmt = select(func.count(Rating.id_oceny)).where(Rating.id_uzytkownika == current_user.id_uzytkownika)
    rating_count = db.scalar(rating_count_stmt)

    average_rating_stmt = select(func.avg(Rating.wartosc)).where(Rating.id_uzytkownika == current_user.id_uzytkownika)
    average_rating = db.scalar(average_rating_stmt)

    watched_count_stmt = select(func.count(FilmList.id_filmu)).join(List, FilmList.id_listy == List.id_listy).where(List.id_uzytkownika == current_user.id_uzytkownika, List.typ == 'obejrzane')
    watched_count = db.scalar(watched_count_stmt)

    favourite_count_stmt = select(func.count(FilmList.id_filmu)).join(List, FilmList.id_listy == List.id_listy).where(List.id_uzytkownika == current_user.id_uzytkownika, List.typ == 'ulubione')
    favourite_count = db.scalar(favourite_count_stmt)

    watchlist_count_stmt = select(func.count(FilmList.id_filmu)).join(List, FilmList.id_listy == List.id_listy).where(List.id_uzytkownika == current_user.id_uzytkownika, List.typ == 'do_obejrzenia')
    watchlist_count = db.scalar(watchlist_count_stmt)

    custom_list_count_stmt = select(func.count(List.id_listy)).where(List.id_uzytkownika == current_user.id_uzytkownika, List.typ == 'wlasna')
    custom_list_count = db.scalar(custom_list_count_stmt)


    return {"rating_count": rating_count,
            "average_rating": average_rating,
            "watched_count": watched_count,
            "favourite_count": favourite_count,
            "watchlist_count": watchlist_count,
            "custom_list_count": custom_list_count
            }


@router.get("/stats/me/rating-distribution")
def get_rating_distribution(db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    stmt = select(Rating.wartosc, func.count(Rating.id_oceny)).where(current_user.id_uzytkownika == Rating.id_uzytkownika).group_by(Rating.wartosc).order_by(Rating.wartosc)
    result = db.execute(stmt).all()
 
    counts = dict(result)
    distribution = []

    for rating in range(1, 11):
        distribution.append({"rating": rating, "count": counts.get(rating, 0)})

    return distribution


@router.get("/stats/me/genres")
def get_user_genres(db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    stmt = select(Genre.nazwa, func.count(FilmList.id_filmu)).select_from(Genre).join(film_genre, Genre.id_gatunku == film_genre.c.id_gatunku).join(FilmList, film_genre.c.id_filmu == FilmList.id_filmu).join(List, FilmList.id_listy == List.id_listy).where(List.id_uzytkownika == current_user.id_uzytkownika, List.typ == 'obejrzane').group_by(Genre.id_gatunku, Genre.nazwa).order_by(func.count(FilmList.id_filmu).desc()).limit(5)

    result = db.execute(stmt).all()
    genres = []

    for genre, count in result:
        genres.append({"genres": genre, "count": count})


    return genres


@router.get("/stats/me/top-rated")
def get_user_top_rated(db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    stmt = select(Film.id_filmu, Film.tytul, Film.plakat_url, Film.rok_produkcji, Rating.wartosc).join(Rating, Film.id_filmu == Rating.id_filmu).where(current_user.id_uzytkownika == Rating.id_uzytkownika).order_by(Rating.wartosc.desc()).limit(5)
    result = db.execute(stmt).all()

    films = []

    for film_id, title, poster_url, year, rating in result:
        films.append({
            "id_filmu": film_id,
            "tytul": title,
            "plakat_url": poster_url,
            "rok_produkcji": year,
            "rating": rating
        })

    return films
