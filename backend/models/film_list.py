from sqlalchemy import ForeignKey, func
from .base import Base
from sqlalchemy.orm import Mapped, mapped_column
from datetime import datetime


class FilmList(Base):
    __tablename__ = "film_lista"
    __table_args__ = {"schema": "filmtracker"}

    id_filmu: Mapped[int] = mapped_column(ForeignKey("filmtracker.film.id_filmu"), primary_key=True)
    id_listy: Mapped[int] = mapped_column(ForeignKey("filmtracker.lista.id_listy"), primary_key=True)
    data_dodania: Mapped[datetime] = mapped_column(server_default=func.current_timestamp())