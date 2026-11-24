from typing import Annotated
from fastapi import Depends, HTTPException, status, APIRouter
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession
from src.api.deps import get_current_user
from src.db.session import get_db
from src.models.service import MonitoredService
from src.models.user import User
from src.schemas.service import ServiceCreate, ServiceResponse, ServiceUpdate
