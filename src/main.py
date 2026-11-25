from fastapi import FastAPI, Depends, HTTPException
from sqlalchemy import text
from sqlalchemy.ext.asyncio import AsyncSession
from src.core.config import settings
from src.db.session import get_db
from src.api.v1.endpoints import auth
from src.api.v1.endpoints import services

app = FastAPI(title=settings.PROJECT_NAME, version="0.1.0")
app.include_router(auth.router, prefix="/api/v1")
app.include_router(services.router, prefix="/api/v1")

@app.get("/health", tags=["System"])
async def health_check(db: AsyncSession = Depends(get_db)):
    try:
        result = await db.execute(text("SELECT 1"))

        #Εξάγει πρώτη τιμή από το αποτέλεσμα του query (αγνοώντας τη δομή πίνακα/γραμμής) και ελέγχει αν είναι 1(scalar)
        if result.scalar() == 1:
            db_status = "connected"
        else:
            db_status = "error"

    except Exception as exc:
        raise HTTPException(status_code=503, detail=f"Database unreachable: {exc}")

    return {
        "status": "healthy",
        "service": settings.PROJECT_NAME,
        "database": db_status
    }
