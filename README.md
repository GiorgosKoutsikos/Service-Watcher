# Service Watcher — Full-Stack Uptime Monitoring Engine

A self-hosted, full-stack uptime monitoring application built with **FastAPI**, **React**, **PostgreSQL**, and **Docker**. Service Watcher continuously tracks the availability and response latency of web services and APIs via an asynchronous background worker, providing real-time status updates, uptime percentages, and historical ping logs.

## Screenshots

### JWT Authentication

![Login Screen](./docs/login.png)

### Dashboard Overview

![Dashboard Preview](./docs/dashboard.png)

### Ping Logs & Uptime History

![Ping Logs Modal](./docs/logs-modal.png)

### Error Diagnostics (`DOWN` State)

![Down Service Logs](./docs/down-logs.png)

## Key Features

- **Asynchronous Background Monitoring:** Concurrent HTTP health checks powered by `asyncio` and `httpx` with custom browser `User-Agent` headers to bypass basic WAF/bot blocks.
- **JWT Authentication & Multi-User Isolation:** Secure user registration and login using OAuth2 Password Flow and JWT tokens; users can only view and manage their own monitored endpoints.
- **Real-Time Dashboard:** Auto-refreshing React interface displaying live `UP` / `DOWN` / `PENDING` status, response latency (`ms`), and calculated uptime percentage.
- **Ping Logs & Uptime History Modal:** Detailed inspection modal per service featuring a visual uptime bar (last 25 checks) alongside timestamps, HTTP status codes, latency, and exact error diagnostics.
- **Fully Containerized:** One-command startup for the database, backend API + worker, and frontend using Docker Compose.

## Tech Stack

- **Backend:** Python 3.12, FastAPI, SQLAlchemy (Async), Alembic, Pydantic, `httpx`, `python-jose` / `passlib`
- **Database:** PostgreSQL 16 (`asyncpg`)
- **Frontend:** React, Vite, Tailwind CSS, Lucide Icons
- **Infrastructure:** Docker & Docker Compose

## Architecture

```text
┌──────────────────┐       REST API (JWT)       ┌──────────────────────────────────┐
│  React Frontend  │ ◄────────────────────────► │         FastAPI Backend          │
│   (Vite :5173)   │                            │         (Uvicorn :8000)          │
└──────────────────┘                            └───────────┬────────────┬─────────┘
                                                            │            │
                                                    SQLAlchemy     Async Worker
                                                     (Async)      (httpx loop)
                                                            │            │
                                                            ▼            ▼
                                                ┌──────────────────────────────────┐
                                                │        PostgreSQL Database       │
                                                │  (users, services, ping_logs)    │
                                                └──────────────────────────────────┘
```

## Quickstart (Docker)

### 1. Clone the repository

```bash
git clone https://github.com/GiorgosKoutsikos/Service-Watcher.git
cd Service-Watcher
```

### 2. Configure environment variables

Copy the example environment file and adjust values if needed:

```bash
cp .env.example .env
```

### 3. Start the entire stack

```bash
docker compose up -d --build
```

Once the containers are healthy:

- **Frontend Dashboard:** `http://localhost:5173`
- **Interactive API Docs (Swagger):** `http://localhost:8000/docs`

### 4. Run database migrations (first-time setup)

```bash
docker compose exec api alembic upgrade head
```

## API Overview

| Method   | Endpoint                      | Description                                      | Auth |
| :------- | :---------------------------- | :----------------------------------------------- | :--: |
| `POST`   | `/api/v1/auth/register`       | Register a new user account                      |  No  |
| `POST`   | `/api/v1/auth/login`          | Authenticate and receive a JWT access token      |  No  |
| `GET`    | `/api/v1/services/`           | List all monitored services for the current user | Yes  |
| `POST`   | `/api/v1/services/`           | Add a new URL to monitor                         | Yes  |
| `DELETE` | `/api/v1/services/{id}`       | Remove a monitored service                       | Yes  |
| `GET`    | `/api/v1/services/{id}/stats` | Get uptime percentage and average latency        | Yes  |
| `GET`    | `/api/v1/services/{id}/logs`  | Retrieve recent ping history (`?limit=25`)       | Yes  |
