from schemas.user import UserCreate
from auth import create_access_token, verify_password, hash_password

from fastapi import APIRouter, Depends, HTTPException
from fastapi.security import OAuth2PasswordRequestForm
from sqlalchemy.orm import Session

from database import get_db
from models.user import User

router = APIRouter()


#register function #
@router.post("/register")
def register(user: UserCreate, db: Session = Depends(get_db)):
    # Convert email to lowercase
    email = user.email.lower()

    # Check if email already exists
    existing_user = db.query(User).filter(
        User.email == email
    ).first()

    if existing_user:
        raise HTTPException(
            status_code=400,
            detail="Email already registered"
        )

    # Check if username already exists
    existing_username = db.query(User).filter(
        User.username == user.username
    ).first()

    if existing_username:
        raise HTTPException(
            status_code=400,
            detail="Username already taken"
        )

    # Create new user
    new_user = User(
        username=user.username,
        email=email,
        password=hash_password(user.password)
    )

    db.add(new_user)
    db.commit()
    db.refresh(new_user)

    return {
        "message": "User registered successfully"
    }


#login function#
@router.post("/login")
def login(
    form_data: OAuth2PasswordRequestForm = Depends(),
    db: Session = Depends(get_db)
):
    email = form_data.username.lower()


    # Find user
    db_user = db.query(User).filter(
        User.email == email
    ).first()


    if not db_user:
        raise HTTPException(
            status_code=401,
            detail="Invalid email or password"
        )


    password_match = verify_password(
        form_data.password,
        db_user.password
    )


    if not password_match:
        raise HTTPException(
            status_code=401,
            detail="Invalid email or password"
        )

    access_token = create_access_token(
        {"sub": db_user.email}
    )

    return {
        "access_token": access_token,
        "token_type": "bearer"
    }