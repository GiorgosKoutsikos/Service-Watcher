from collections.abc import AsyncGenerator
from sqlalchemy.ext.asyncio import async_sessionmaker, AsyncSession, create_async_engine
from src.core.config import settings

#Δημιουργεί την ασύγχρονη μηχανή σύνδεσης με τη βάση δεδομένων και ρυθμίζει το connection pool
engine = create_async_engine(settings.DATABASE_URL, echo=False, pool_size=10, max_overflow=20)

#Παραγωγή ασύγχρονων συνεδριών(sessions), συνδεδεμένο με τη μηχανή(engine) της βάσης
AsyncSessionLocal = async_sessionmaker(bind=engine, class_=AsyncSession, expire_on_commit=False)

#Ορίζει το dependency του FastAPI που ανοίγει μια ασύγχρονη συνεδρία με τη βάση για κάθε αίτημα
async def get_db() -> AsyncGenerator[AsyncSession, None]:
    #Νέα συνεδρία με τη βάση και εξασφαλίζει ότι θα κλείσει αυτόματα μόλις ολοκληρωθεί το μπλοκ κώδικα
    async with AsyncSessionLocal() as session:
        yield session
