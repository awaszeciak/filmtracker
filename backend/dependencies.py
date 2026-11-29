from sqlalchemy import select
from backend.auth_utils import decode_access_token
from jwt.exceptions import InvalidTokenError
from fastapi import Cookie, Depends, HTTPException
from sqlalchemy.orm import Session
from backend.database import get_db
from backend.models import User

def get_current_user(access_token: str | None = Cookie(default=None), db: Session = Depends(get_db)):
    if not access_token:
        raise HTTPException(401, "Nie jesteś zalogowany")

    try:
        payload = decode_access_token(access_token)
        user_id = payload.get("sub")
        if not user_id:
            raise HTTPException(401)
        user_id_int = int(user_id)
    except (InvalidTokenError, ValueError):
        raise HTTPException(401, "Nieprawidłowy lub wygasły token")

    stmt = select(User).where(User.id_uzytkownika == user_id_int)
    current_user = db.scalars(stmt).first()

    if current_user is None:
        raise HTTPException(401, "Użytkownik nie istnieje")

    if current_user.status == "zablokowany":
        raise HTTPException(403, "Konto zostało zablokowane")

    return current_user