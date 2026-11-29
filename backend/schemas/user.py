from pydantic import BaseModel, EmailStr, Field, ConfigDict
from datetime import datetime

class UserRegister(BaseModel):
    username: str = Field(min_length=3, max_length=50)
    email: EmailStr 
    password: str = Field(min_length=8, max_length=128)

class UserResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int = Field(validation_alias="id_uzytkownika")
    username: str = Field(validation_alias="nazwa")
    email: EmailStr
    role: str = Field(validation_alias="rola")
    created_at: datetime = Field(validation_alias="data_rejestracji")


class UserLogin(BaseModel):
    email: EmailStr
    password: str