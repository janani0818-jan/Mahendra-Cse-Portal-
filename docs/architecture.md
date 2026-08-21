# MAHENDRA CSE PORTAL ENTERPRISE ERP ARCHITECTURE DOCUMENTATION

## 1. System Overview
The Mahendra CSE Portal Enterprise ERP is built with a modern decoupled architecture:
- **Frontend**: React 18 + TypeScript + Vite SPA, rendered with original Bootstrap 5.3 CSS, FontAwesome 6, and custom visual identity stylesheets.
- **Backend API**: FastAPI (Python 3.12) REST API with Pydantic v2 validation schemas, Argon2 password hashing (`pwdlib`), and JWT authentication tokens.
- **Database Engine**: PostgreSQL 17 with SQLAlchemy 2.0 async ORM, Alembic schema migrations, custom trigger functions for automatic timestamp updates, soft deletes, and audit logs.
- **Containerization**: Docker & Docker Compose orchestrating PostgreSQL, FastAPI, and Nginx/Node services.

## 2. Directory Layout
```text
mahendra-cse-erp/
├── backend/
│   ├── app/
│   │   ├── api/v1/
│   │   ├── core/
│   │   ├── models/
│   │   ├── schemas/
│   │   └── main.py
│   ├── alembic/
│   ├── requirements.txt
│   └── tests/
├── frontend/
│   ├── src/
│   │   ├── assets/css/
│   │   ├── components/
│   │   ├── context/
│   │   ├── hooks/
│   │   ├── pages/
│   │   ├── services/
│   │   ├── App.tsx
│   │   └── main.tsx
│   ├── public/
│   ├── index.html
│   ├── package.json
│   └── vite.config.ts
├── database/
│   ├── schema.sql
│   ├── triggers.sql
│   └── seed_data.sql
├── docker/
│   ├── Dockerfile.backend
│   ├── Dockerfile.frontend
│   └── init-db.sql
└── docker-compose.yml
```
