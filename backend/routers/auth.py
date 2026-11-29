from fastapi import APIRouter, Depends, HTTPException, Response
from sqlalchemy.orm import Session
from backend.database import get_db
from ..schemas.user import UserRegister
from ..models.user import User
from backend.security import hash_password, verify_password
from sqlalchemy import select
from sqlalchemy.exc import IntegrityError
from backend.schemas.user import UserResponse, UserLogin
from backend.auth_utils import create_access_token
from backend.dependencies import get_current_user



router = APIRouter()


@router.post("/auth/register", response_model=UserResponse, status_code=201)
def register_user(user: UserRegister, db: Session = Depends(get_db)):
    email_stmt = select(User).where(user.email == User.email)
    existing_email = db.scalars(email_stmt).first()

    if existing_email is not None:
        raise HTTPException(409, "Adres e-mail jest już zajęty")

    username_stmt = select(User).where(User.nazwa == user.username)
    existing_username = db.scalars(username_stmt).first()

    if existing_username is not None:
        raise HTTPException(409, "Nazwa użytkownika jest już zajęta")

    new_user = User()
    new_user.nazwa = user.username
    new_user.email = user.email
    new_user.haslo = hash_password(user.password)

    try:
        db.add(new_user)
        db.commit()
        db.refresh(new_user)
    except IntegrityError:
        db.rollback()
        raise HTTPException(409, "Nie udało się zarejestrować użytkownika. E-mail lub nazwa mogą być zajęte")

    return new_user

@router.post("/auth/login")
def login_user(user : UserLogin, response: Response, db: Session = Depends(get_db)):
    stmt = select(User).where(user.email == User.email)
    existing_user = db.scalars(stmt).first()

    if existing_user is None:
        raise HTTPException(401, "Nieprawidłowy e-mail lub hasło")

    if not verify_password(user.password, existing_user.haslo):
        raise HTTPException(401, "Nieprawidłowy e-mail lub hasło")

    if existing_user.status == "zablokowany":
        raise HTTPException(403, "Konto zostało zablokowane")

    access_token = create_access_token(existing_user.id_uzytkownika)

    response.set_cookie("access_token", access_token, httponly=True, secure=False, samesite="lax", max_age=1800)
    return {"message": "Zalogowano pomyślnie"}


@router.get("/auth/me", response_model=UserResponse)
def get_me(current_user: User = Depends(get_current_user)):
    return current_user


@router.post("/auth/logout")
def logout_user(response: Response):
    response.delete_cookie("access_token")
    return {"message": "Wylogowano pomyślnie"}