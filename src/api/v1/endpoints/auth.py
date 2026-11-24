from typing import Annotated
from fastapi import Depends, HTTPException, status, APIRouter
from fastapi.security import OAuth2PasswordRequestForm
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession
from src.db.session import get_db
from src.models import User
from src.schemas.user import UserCreate, UserResponse, Token
from src.core.security import get_password_hash, verify_password, create_access_token
from src.api.deps import get_current_user

# Ομαδοποιεί όλα τα endpoints ταυτοποίησης κάτω από το /auth και τα εμφανίζει στην ενότητα "Authentication" στο /docs
router = APIRouter(prefix="/auth", tags=["Authentication"])

@router.post("/register", response_model=UserResponse, status_code=status.HTTP_201_CREATED)
async def register(user_in: UserCreate, db: Annotated[AsyncSession, Depends(get_db)]):
    result = await db.execute(select(User).where(User.email == user_in.email))

    if result.scalar_one_or_none():
        raise HTTPException(status_code=400, detail="Email already registered")

    new_user = User(email=user_in.email, hashed_password=get_password_hash(user_in.password))

    db.add(new_user)
    await db.commit()
    await db.refresh(new_user)
    return new_user

@router.post("/login", response_model=Token)
async def login(form_data: Annotated[OAuth2PasswordRequestForm, Depends()], db: Annotated[AsyncSession, Depends(get_db)]):
    #Στο OAuth2 spec το πεδίο ονομάζεται πάντα username, εκεί θα περνάμε το email
    result = await db.execute(select(User).where(User.email == form_data.username))
    user = result.scalar_one_or_none()

    #Ελέγχουμε αν υπάρχει ο χρήστης ΚΑΙ αν ο κωδικός ταιριάζει με το hash της βάσης
    if not user or not verify_password(form_data.password, user.hashed_password):
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Incorrect email or password", headers={"WWW-Authenticate": "Bearer"})

    if not user.is_active:
        raise HTTPException(status_code=400, detail="Inactive user")

    #Φτιάχνουμε το JWT token κλειδώνοντας μέσα το ID του χρήστη
    access_token = create_access_token(subject=user.id)
    return Token(access_token=access_token, token_type="bearer")

@router.get("/me", response_model=UserResponse)
async def read_users_me(
    current_user: Annotated[User, Depends(get_current_user)],
):
    return current_user
