from pydantic import BaseModel, EmailStr


class UserCreate(BaseModel):
    username: str
    email: EmailStr
    password: str


# Note: there is no UserLogin schema because the /login endpoint uses
# OAuth2PasswordRequestForm (form fields), not a JSON body.
