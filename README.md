# FinSight

A personal finance application that tracks income and expenses and shows where
your money goes each month.

## Features

- JWT-based authentication with bcrypt-hashed passwords and protected API routes
- Income and expense transactions: create, edit, delete and list
- Dashboard with all-time totals for income, expenses and balance
- Monthly income vs. expense chart, running balance chart and all-time spending
  by category
- A fixed category list in the transaction form
- Short text insights, including the change in total spend from one month to the
  next and the largest expense category
- A read-only demo account with three months of sample data. It's rebuilt on the
  first visit of each new month, so it covers the last three complete months.

Not built yet: a financial health score, a category-by-category "What Changed?"
comparison, budgets and recommendations.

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

**Frontend** — Next.js, TypeScript, Tailwind CSS, Recharts, Zustand
**Backend** — FastAPI, Python, Pydantic
**Database** — PostgreSQL, SQLAlchemy, Alembic
**Auth** — JWT, password hashing, request validation via Pydantic schemas

## Project structure

```
FinSight/
├── backend/
│   ├── app/
│   │   ├── routes/       # FastAPI routes
│   │   ├── services/     # business logic
│   │   ├── models/       # SQLAlchemy models
│   │   ├── schemas/      # Pydantic request/response schemas
│   │   ├── utils/        # passwords and JWTs, rate limiting, captcha, email
│   │   ├── config.py
│   │   └── main.py
│   ├── alembic/          # database migrations
│   ├── tests/
│   └── requirements.txt
├── frontend/
│   ├── app/              # Next.js routes
│   ├── components/       # UI components
│   ├── services/         # API client
│   ├── store/, hooks/    # client state
│   └── package.json
└── README.md
```

## Running locally

Requirements: Python 3.12, Node 22.12+, PostgreSQL 14+

**Backend**

```bash
cd backend
python -m venv venv
source venv/bin/activate        # Windows: venv\Scripts\activate
pip install -r requirements.txt

cp .env.example .env            # set DATABASE_URL and JWT_SECRET_KEY
alembic upgrade head            # run again after pulling new migrations
uvicorn app.main:app --reload
```

API runs at `http://localhost:8000`; interactive docs at `/docs`.

**Frontend**

```bash
cd frontend
cp .env.example .env.local
npm install
npm run dev
```

Runs at `http://localhost:3000`.

## Tests

The backend tests need a disposable PostgreSQL database whose name ends in
`_test`. **It is wiped on every run.**

```bash
cd backend
pip install -r requirements-dev.txt
TEST_DATABASE_URL=postgresql://user:pass@localhost:5432/finsight_test pytest
```

On Windows PowerShell:

```powershell
$env:TEST_DATABASE_URL = "postgresql://user:pass@localhost:5432/finsight_test"
pytest
```

Frontend tests, lint and build:

```bash
cd frontend
npm test
npm run lint
npm run build
```

GitHub Actions runs all of these, plus dependency audits, on every pull request.

## Security notes

- Passwords are hashed with bcrypt and never stored in plaintext
- The JWT secret is read from the environment; the app won't start without one
- Login, signup and password reset are rate limited (in memory, so limits reset
  on restart and aren't shared between instances)
- A password reset invalidates earlier reset codes and signs out all sessions
- Request bodies are parsed with Pydantic schemas; some edge cases are not yet
  validated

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

- Financial health score
- "What Changed?" month-over-month comparison by category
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
