# FinSight

A personal finance application that tracks income and expenses and turns the
transaction history into spending analytics — category breakdowns, month-over-month
movement, and where a budget is actually going.

Most expense trackers stop at recording transactions. The goal here is the layer
above that: given a few months of data, what changed, and what's worth acting on.

## Status

MVP is functional. Authentication, transaction management, the dashboard and the
analytics views all work end to end. Financial health scoring and the
month-over-month "What Changed?" comparison are partially built — see Roadmap.

## Features

Working

- JWT-based authentication with hashed passwords and protected API routes
- Income and expense transactions — create, edit, delete, list with filtering
- Dashboard summarising balance, income and spend for the selected period
- Category-wise expense breakdown with interactive charts
- Spending analytics across time periods

**In progress**

- Financial health score — a composite metric over savings rate, category
  concentration and spending volatility
- "What Changed?" — month-over-month comparison highlighting the categories
  driving a change in total spend

## Architecture

```
Next.js frontend  ──▶  FastAPI backend  ──▶  PostgreSQL
   (TypeScript)          (JWT auth,           (SQLAlchemy
                          REST API)            + Alembic migrations)
```

The backend owns all business logic and validation; the frontend is a typed
client over the REST API. Schema changes go through Alembic migrations rather
than being applied by hand, so the database state is reproducible.

## Stack

**Frontend** — Next.js, TypeScript, Tailwind CSS, shadcn/ui, Recharts
**Backend** — FastAPI, Python, Pydantic
**Database** — PostgreSQL, SQLAlchemy, Alembic
**Auth** — JWT, password hashing, request validation via Pydantic schemas

## Project structure

```
FinSight/
├── backend/
│   ├── app/
│   │   ├── api/          # FastAPI routes
│   │   ├── models/       # SQLAlchemy models
│   │   ├── schemas/      # Pydantic request/response schemas
│   │   ├── core/         # config, security, JWT handling
│   │   └── main.py
│   ├── alembic/          # database migrations
│   └── requirements.txt
├── frontend/
│   ├── app/              # Next.js routes
│   ├── components/       # UI components
│   ├── lib/              # API client, helpers
│   └── package.json
└── README.md
```

## Running locally

Requirements: Python 3.11+, Node 18+, PostgreSQL 14+

**Backend**

```bash
cd backend
python -m venv venv
source venv/bin/activate        # Windows: venv\Scripts\activate
pip install -r requirements.txt

cp .env.example .env            # set DATABASE_URL and SECRET_KEY
alembic upgrade head
uvicorn app.main:app --reload
```

API runs at `http://localhost:8000`; interactive docs at `/docs`.

**Frontend**

```bash
cd frontend
npm install
npm run dev
```

Runs at `http://localhost:3000`.

## Security notes

- Passwords are hashed, never stored or logged in plaintext
- JWTs are signed with a secret read from the environment, not committed
- `.env` is gitignored — no credentials in the repository
- All request bodies are validated by Pydantic schemas before reaching the
  database layer

## Limitations

- Transactions are entered manually; there is no bank or UPI import yet, which
  is the main thing standing between this and daily use
- Single currency (INR), no conversion handling
- Analytics are computed on request rather than precomputed, which is fine at
  personal-scale data volumes but would need caching beyond a few thousand
  transactions
- No recurring-transaction detection, so subscriptions appear as unrelated
  monthly entries

## Roadmap

- Complete the financial health score and month-over-month comparison
- Subscription and recurring-payment detection
- Budget forecasting from historical spend
- Bank statement / CSV import
- [x] Production Deployment (Docker + Vercel / Render / AWS) — see [DEPLOYMENT.md](DEPLOYMENT.md)

## Deployment

Refer to [DEPLOYMENT.md](DEPLOYMENT.md) for full deployment instructions:
- **Cloud (Free)**: Vercel (Frontend) + Render / Railway (Backend) + Neon / Supabase (Postgres)
- **1-Click**: Render Blueprint (`render.yaml`)
- **Docker Compose**: `docker compose up --build`

## Author

Manya Shrivastava

## License

MIT
