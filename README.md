# Cratzo — CRM & Task Manager

A full-stack client relationship management app built with:

- **Backend**: Java 21 + Spring Boot 3.5 + Spring Data JPA
- **Database**: PostgreSQL 16
- **Frontend**: React 19 + TypeScript + Vite + Tailwind CSS
- **HTTP Client**: Axios + TanStack React Query

---

## Features

- **Clients** — Create, edit, delete, search clients with name, phone, email, trust level, and follow-up flag
- **Mark Contacted** — One-click to stamp `lastContactedAt` and clear the follow-up flag
- **Todos** — Lightweight task list optionally linked to a client; toggle complete / filter pending

---

## Local Development

### Prerequisites

- Java 21+, Maven 3.9+
- Node.js 20+
- PostgreSQL running locally (or use Docker)

### 1. Start PostgreSQL

```bash
docker run -d \
  --name cratzo_db \
  -e POSTGRES_DB=cratzo \
  -e POSTGRES_USER=postgres \
  -e POSTGRES_PASSWORD=postgres \
  -p 5432:5432 \
  postgres:16-alpine
```

### 2. Start the backend

```bash
cd backend
./mvnw spring-boot:run
# Runs on http://localhost:8080
```

### 3. Start the frontend

```bash
cd frontend
npm install
npm run dev
# Runs on http://localhost:5173
```

---

## Docker Compose (all-in-one)

```bash
docker compose up --build
```

- Frontend: http://localhost:5173
- Backend API: http://localhost:8080/api

---

## API Reference

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/clients` | List all clients (optional `?search=`) |
| POST | `/api/clients` | Create a client |
| PUT | `/api/clients/{id}` | Update a client |
| DELETE | `/api/clients/{id}` | Delete a client |
| PATCH | `/api/clients/{id}/contact` | Mark as contacted |
| GET | `/api/todos` | List todos (optional `?pending=true`) |
| POST | `/api/todos` | Create a todo |
| PATCH | `/api/todos/{id}/toggle` | Toggle complete |
| DELETE | `/api/todos/{id}` | Delete a todo |
