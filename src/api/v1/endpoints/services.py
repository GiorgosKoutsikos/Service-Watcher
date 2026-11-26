from typing import Annotated
from fastapi import Depends, HTTPException, status, APIRouter, Query
from sqlalchemy import select, case, func, Select
from sqlalchemy.ext.asyncio import AsyncSession
from src.api.deps import get_current_user
from src.db.session import get_db
from src.models.service import MonitoredService
from src.models.user import User
from src.schemas.service import ServiceCreate, ServiceResponse, ServiceUpdate
from src.schemas.ping_log import PingLogResponse, ServiceStatsResponse
from src.models.ping_log import PingLog

#Ομαδοποιεί όλα τα endpoints των υπηρεσιών κάτω από το /services και τα εμφανίζει στην ενότητα "Services" στο /docs
router = APIRouter(prefix="/services", tags=["Services"])

@router.post("/", response_model=ServiceResponse, status_code=status.HTTP_201_CREATED)
async def create_service(service_in: ServiceCreate,
                         db: Annotated[AsyncSession, Depends(get_db)],
                         current_user: Annotated[User, Depends(get_current_user)]):

    new_service = MonitoredService(name = service_in.name,
                                   url = str(service_in.url),
                                   expected_status_code = service_in.expected_status_code, check_interval_seconds =service_in.check_interval_seconds, user_id = current_user.id)

    db.add(new_service)
    await db.commit()
    await db.refresh(new_service)
    return new_service

@router.get("/", response_model=list[ServiceResponse])
async def get_all_services(db: Annotated[AsyncSession, Depends(get_db)],
                           current_user: Annotated[User, Depends(get_current_user)]):
    result = await db.execute(select(MonitoredService).where(MonitoredService.user_id == current_user.id))

    return result.scalars().all()

@router.get("/{service_id}", response_model=ServiceResponse)
async def get_specific_service(service_id: int,
                               db: Annotated[AsyncSession, Depends(get_db)],
                               current_user: Annotated[User, Depends(get_current_user)]):
    result = await db.execute(select(MonitoredService).where(MonitoredService.id == service_id, MonitoredService.user_id == current_user.id))

    service = result.scalar_one_or_none()

    if service is None:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Service not found")
    else:
        return service

@router.patch("/{service_id}", response_model=ServiceResponse)
async def update_service(service_id: int,
                         service_in: ServiceUpdate,
                         db: Annotated[AsyncSession, Depends(get_db)],
                         current_user: Annotated[User, Depends(get_current_user)]):
    result = await db.execute(select(MonitoredService).where(MonitoredService.id == service_id, MonitoredService.user_id == current_user.id))

    service = result.scalar_one_or_none()

    if service is None:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Service not found")

    #Κρατάμε σε dictionary ΜΟΝΟ τα πεδία που έστειλε πραγματικά ο χρήστης (αγνοούμε όσα δεν στάλθηκαν)
    update_data = service_in.model_dump(exclude_unset=True)

    if "url" in update_data and update_data["url"] is not None:
        update_data["url"] = str(update_data["url"])

    #Βάζει τις νέες τιμές πάνω στα αντίστοιχα πεδία της υπηρεσίας(π.χ. service.name = ...)
    for field, value in update_data.items():
        setattr(service, field, value)

    await db.commit()
    await db.refresh(service)
    return service

@router.delete("/{service_id}", status_code=status.HTTP_204_NO_CONTENT)
async def delete_service(service_id: int,
                         db: Annotated[AsyncSession, Depends(get_db)],
                         current_user: Annotated[User, Depends(get_current_user)]):
    result = await db.execute(select(MonitoredService).where(MonitoredService.id == service_id, MonitoredService.user_id == current_user.id))

    service = result.scalar_one_or_none()

    if service is None:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Service not found")

    await db.delete(service)
    await db.commit()
    return None

@router.get("/{service_id}/logs", response_model=list[PingLogResponse])
async def get_service_log(service_id: int,
                          db: Annotated[AsyncSession, Depends(get_db)],
                          current_user: Annotated[User, Depends(get_current_user)],
                          limit: int = Query(default=50, ge=1, le=200)):
    result = await db.execute(select(MonitoredService).where(MonitoredService.id == service_id, MonitoredService.user_id == current_user.id))

    service = result.scalar_one_or_none()

    if service is None:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Service not found")

    log = await db.execute(select(PingLog).where(PingLog.service_id == service_id).order_by(PingLog.checked_at.desc()).limit(limit))

    logs = log.scalars().all()

    return logs

@router.get("/{service_id}/stats", response_model=ServiceStatsResponse)
async def get_service_stats(service_id: int,
                          db: Annotated[AsyncSession, Depends(get_db)],
                          current_user: Annotated[User, Depends(get_current_user)]):
    result = await db.execute(select(MonitoredService).where(MonitoredService.id == service_id, MonitoredService.user_id == current_user.id))

    service = result.scalar_one_or_none()

    if service is None:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Service not found")

    info = select(
        func.count(PingLog.id).label("total_checks"),
        func.sum(case((PingLog.is_up == True, 1), else_=0)).label("successful_checks"),
        func.avg(PingLog.response_time_ms).label("avg_ms"),
        func.min(PingLog.response_time_ms).label("min_ms"),
        func.max(PingLog.response_time_ms).label("max_ms"),
        func.max(PingLog.checked_at).label("last_checked_at"),
    ).where(PingLog.service_id == service_id)
    stats_result = await db.execute(info)
    #Φέρνει την γραμμή που έχει όλα τα έτοιμα αποτελέσματα.
    row = stats_result.one()

    #Αν είναι κενό (None), βάλ' το 0
    total = row.total_checks or 0
    successful = int(row.successful_checks or 0)
    uptime = round((successful / total) * 100, 2) if total > 0 else 0.0
    avg_ms = round(row.avg_ms, 2) if row.avg_ms is not None else None
    min_ms = round(row.min_ms, 2) if row.min_ms is not None else None
    max_ms = round(row.max_ms, 2) if row.max_ms is not None else None


    return ServiceStatsResponse(
        service_id=service_id,
        total_checks=total,
        successful_checks=successful,
        uptime_percentage=uptime,
        avg_response_time_ms=avg_ms,
        min_response_time_ms=min_ms,
        max_response_time_ms=max_ms,
        last_checked_at=row.last_checked_at
    )
