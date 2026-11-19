from sqlalchemy import DateTime, Boolean, String, Integer, ForeignKey
from datetime import timezone, datetime
from sqlalchemy.orm import mapped_column, Mapped, relationship
from src.db.base import Base
from typing import TYPE_CHECKING

if TYPE_CHECKING:
    from src.models.user import User
    from src.models.ping_log import PingLog


class MonitoredService(Base):
    __tablename__ = "monitored_services"

    id: Mapped[int] = mapped_column(primary_key=True, index=True)
    name: Mapped[str] = mapped_column(String(100), nullable=False)
    url: Mapped[str] = mapped_column(String(2048), nullable=False)
    expected_status_code: Mapped[int] = mapped_column(Integer, default=200)
    check_interval_seconds: Mapped[int] = mapped_column(Integer, default=60)
    is_active: Mapped[bool] = mapped_column(Boolean, default=True)
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=lambda: datetime.now(timezone.utc))
    #Foreign Key που αποθηκεύει το ID του ιδιοκτήτη χρήστη
    user_id: Mapped[int] = mapped_column(ForeignKey("users.id", ondelete="CASCADE"), nullable=False, index=True)
    #Αμφίδρομη σχέση που μας δίνει απευθείας πρόσβαση στο αντικείμενο User του ιδιοκτήτη (service.owner)
    owner: Mapped["User"] = relationship(back_populates="services")
    ping_logs: Mapped[list["PingLog"]] = relationship(back_populates="service", cascade="all, delete-orphan")
