from .base import Base
from sqlalchemy.orm import Mapped, mapped_column
from sqlalchemy import Identity, String, func
from datetime import datetime

class User(Base):
    __tablename__ = "uzytkownik"
    __table_args__ = {"schema": "filmtracker"}

    id_uzytkownika: Mapped[int] = mapped_column(Identity(always=False), primary_key=True)
    nazwa: Mapped[str] = mapped_column(String(50), unique=True)
    email: Mapped[str] = mapped_column(String(100), unique=True)
    haslo: Mapped[str] = mapped_column(String(255))
    rola: Mapped[str] = mapped_column(String(20), server_default="uzytkownik")
    status: Mapped[str] = mapped_column(String(20), server_default="aktywny")
    data_rejestracji: Mapped[datetime] = mapped_column(server_default=func.current_timestamp())