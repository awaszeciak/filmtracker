from sqlalchemy import Identity, String, ForeignKey, func
from .base import Base
from sqlalchemy.orm import Mapped, mapped_column
from datetime import datetime


class List(Base):
    __tablename__ = "lista"
    __table_args__ = {"schema": "filmtracker"}

    id_listy: Mapped[int] = mapped_column(Identity(always=False), primary_key=True)
    id_uzytkownika: Mapped[int] = mapped_column(ForeignKey("filmtracker.uzytkownik.id_uzytkownika"))
    nazwa: Mapped[str] = mapped_column(String(100))
    typ: Mapped[str] = mapped_column(String(20))
    data_utworzenia: Mapped[datetime] = mapped_column(server_default=func.current_timestamp())