#Builder
FROM python:3.12-slim AS builder

WORKDIR /app

ENV PYTHONDONTWRITEBYTECODE=1 \
    PYTHONUNBUFFERED=1

#Εγκατάσταση compilers για το build των πακέτων
RUN apt-get update && apt-get install -y --no-install-recommends gcc libpq-dev && rm -rf /var/lib/apt/lists/*

COPY requirements.txt .

#Δημιουργία των compiled wheels
RUN pip wheel --no-cache-dir --wheel-dir /app/wheels -r requirements.txt

#Runtime
FROM python:3.12-slim

WORKDIR /app

ENV PYTHONDONTWRITEBYTECODE=1 \
    PYTHONUNBUFFERED=1

#Εγκατάσταση μόνο του runtime library της PostgreSQL
RUN apt-get update && apt-get install -y --no-install-recommends libpq5 && rm -rf /var/lib/apt/lists/*

#Δημιουργία non-root user για ασφάλεια
RUN addgroup --system appgroup && adduser --system --ingroup appgroup appuser

COPY --from=builder /app/wheels /wheels

#Εγκατάσταση των πακέτων από τα wheels
RUN pip install --no-cache /wheels/*

COPY ./src ./src

RUN chown -R appuser:appgroup /app

USER appuser

EXPOSE 8000

CMD ["uvicorn", "src.main:app", "--host", "0.0.0.0", "--port", "8000"]
