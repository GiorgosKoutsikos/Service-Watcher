from datetime import datetime
from pydantic import BaseModel, ConfigDict, Field, HttpUrl

class ServiceBase(BaseModel):
    name: str = Field(..., min_length=1, max_length=100)
    url: HttpUrl
    expected_status_code: int = Field(default=200, ge=100, le=599)
    check_interval_seconds: int = Field(default=60, ge=10, le=86400)

class ServiceCreate(ServiceBase):
    pass

class ServiceUpdate(BaseModel):
    name: str | None = Field(default=None, min_length=1, max_length=100)
    url: str | None = None
    expected_status_code: int | None = Field(default=None, ge=100, le=599)
    check_interval_seconds: int | None = Field(default=None, ge=10, le=86400)
    is_active: bool | None = None
