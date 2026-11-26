from datetime import datetime
from pydantic import BaseModel, ConfigDict

class PingLogResponse(BaseModel):
    id: int
    status_code: int | None
    response_time_ms: float | None
    is_up: bool
    error_message: str | None
    checked_at: datetime
    service_id: int
    model_config = ConfigDict(from_attributes=True)

class ServiceStatsResponse(BaseModel):
    service_id: int
