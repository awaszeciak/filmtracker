from datetime import datetime
from decimal import Decimal
from pydantic import BaseModel, Field

class RatingCreate (BaseModel):
    wartosc: int = Field(ge=1, le=10)



class RatingResponse (BaseModel):
    id_oceny: int
    id_filmu: int
    wartosc: Decimal
    data_wystawienia: datetime

    model_config={"from_attributes": True}
    