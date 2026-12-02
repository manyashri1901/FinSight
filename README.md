# FinSight

A personal finance application that tracks income and expenses and shows where
your money goes each month.

## Features

- JWT-based authentication with bcrypt-hashed passwords and protected API routes
- A landing page with screenshots of the real app, and a read-only demo account
- Four pages under `/dashboard`:
  - **Overview**: totals, short insights and the five latest transactions
  - **Charts**: income against expenses by month, and the running balance
  - **Categories**: a donut and a table of spending by category, for any month
    or all time
  - **Transactions**: the full list, with search and filters by type, category
    and month, and add, edit and delete
- A fixed category list in the transaction form
- Insights that compare a month with the one before it. A month that isn't over
  yet says "so far" and isn't compared as if it were complete.
- The demo has six months of sample data: this month so far and the five before.
  It is rebuilt when the date calls for it.

Layout: a sidebar on desktop (icons only on a tablet), and on a phone a bottom
tab bar, a slim top bar, a floating + button and a bottom sheet for the form.
Text is at least 13px, touch targets are at least 44px, and the layout respects
the iPhone's notch and home indicator.

### Install on a phone

FinSight can be added to the home screen and opens full-screen like an app. On
iPhone, use Share, then Add to Home Screen. On Android, use the browser menu and
Install app. There is no offline mode.

### Landing page screenshots

The screenshots in `frontend/public/screenshots` come from the running app with
the demo account. To refresh them after changing the UI, start the API and the
frontend, then run `node scripts/landing-screenshots.mjs` in `frontend/`. It
needs Chrome (set `CHROME_PATH` if it isn't found).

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
