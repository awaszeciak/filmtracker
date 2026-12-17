from database import engine
from sqlalchemy import text

with engine.connect() as conn:
    result = conn.execute(text("""
        SELECT f.tytul,
               ROUND(AVG(o.wartosc), 1) AS srednia_ocena,
               COUNT(o.id_oceny) AS liczba_ocen
        FROM filmtracker.film f
        JOIN filmtracker.ocena o ON f.id_filmu = o.id_filmu
        GROUP BY f.id_filmu, f.tytul
        ORDER BY srednia_ocena DESC
    """))

    for row in result:
        print(row)