from fastapi import FastAPI, Depends, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy import text
from sqlalchemy.ext.asyncio import AsyncSession
from contextlib import asynccontextmanager
import asyncio
from src.core.config import settings
from src.db.session import get_db
from src.api.v1.endpoints import auth
from src.api.v1.endpoints import services
from src.services.monitor import start_monitoring

#Διαχειριστής κύκλου ζωής (Startup & Shutdown) της εφαρμογής
@asynccontextmanager
async def lifespan(app: FastAPI):
    monitor = asyncio.create_task(start_monitoring())

    #Ο server μένει ανοιχτός και δέχεται κανονικά αιτήματα από χρήστες
    yield

    #Shutdown: Στέλνουμε σήμα τερματισμού στον background monitor όταν κλείνει ο server
    monitor.cancel()
    try:
        #Περιμένουμε να ολοκληρώσει τον τερματισμό του
        await monitor
    except asyncio.CancelledError:
        #Αγνοούμε το αναμενόμενο σφάλμα ακύρωσης για να κλείσει ο server χωρίς tracebacks
        pass

app = FastAPI(title=settings.PROJECT_NAME, version="0.1.0", lifespan=lifespan)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173", "http://127.0.0.1:5173"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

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
