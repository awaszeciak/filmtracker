from pydantic import BaseModel, Field


class ListCreate(BaseModel):
    nazwa: str = Field(min_length=1, max_length=100)
