from sqlalchemy import DateTime, String, Boolean, Integer, ForeignKey, Float
from datetime import timezone, datetime
from sqlalchemy.orm import mapped_column, Mapped, relationship
from src.db.base import Base

from typing import TYPE_CHECKING

if TYPE_CHECKING:
    from src.models.service import MonitoredService

class PingLog(Base):
    __tablename__ = "ping_logs"

    id: Mapped[int] = mapped_column(primary_key=True,index=True)
    status_code: Mapped[int | None] = mapped_column(Integer, nullable=True)
    response_time_ms: Mapped[float | None] = mapped_column(Float, nullable=True)
    is_up: Mapped[bool] = mapped_column(Boolean, nullable=False)
    error_message: Mapped[str | None] = mapped_column(String(500), nullable=True)
    checked_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=lambda: datetime.now(timezone.utc), index=True)
    service_id: Mapped[int] = mapped_column(ForeignKey("monitored_services.id", ondelete="CASCADE"), nullable=False, index=True)
    service: Mapped["MonitoredService"] = relationship(back_populates="ping_logs")
