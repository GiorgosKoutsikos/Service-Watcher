from pydantic_settings import BaseSettings, SettingsConfigDict

class Settings(BaseSettings):
    PROJECT_NAME: str
    POSTGRES_USER: str
    POSTGRES_PASSWORD: str
    POSTGRES_DB: str
    POSTGRES_HOST: str
    POSTGRES_PORT: int
    ALGORITHM: str = "HS256"
    ACCESS_TOKEN_EXPIRE_MINUTES: int = 30

    #Κλειδί ασφαλείας (JWT authentication)
    SECRET_KEY: str

    #Συνάρτηση σε ιδιότητα (πχ settings.DATABASE_URL)
    @property
    def DATABASE_URL(self) -> str:

        """Δημιουργεί τη διεύθυνση σύνδεσης του ασύγχρονου SQLAlchemy."""

        return f"postgresql+asyncpg://{self.POSTGRES_USER}:{self.POSTGRES_PASSWORD}@{self.POSTGRES_HOST}:{self.POSTGRES_PORT}/{self.POSTGRES_DB}"

    #Διαβάζει τις τιμές από το αρχείο .env και αγνοεί τυχόν επιπλέον μεταβλητές
    model_config = SettingsConfigDict(env_file=".env", extra="ignore")

#Δημιουργούμε ένα αντικείμενο ρυθμίσεων για να το κάνουμε import σε όλη την εφαρμογή
settings = Settings()
