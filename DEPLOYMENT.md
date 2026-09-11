# FinSight Deployment Guide

FinSight is built with:
- **Frontend**: Next.js 16 (React 19, Tailwind CSS, Recharts)
- **Backend**: FastAPI (Python 3.12, SQLAlchemy 2, Alembic, Pydantic)
- **Database**: PostgreSQL 14+

Below are the 3 best ways to deploy FinSight, from zero-cost free cloud hosting to full Docker containerization.

---

## Quick Reference: Environment Variables

### Backend Environment Variables (`backend/.env`)

| Variable | Description | Example / Default |
| :--- | :--- | :--- |
| `DATABASE_URL` | PostgreSQL connection string | `postgresql://user:pass@host:5432/dbname?sslmode=require` |
| `JWT_SECRET_KEY` | 32+ character hex string for signing JWT tokens | `openssl rand -hex 32` |
| `ALLOWED_ORIGINS` | Comma-separated allowed frontend domains (or `*`) | `https://finsight.vercel.app,http://localhost:3000` |
| `TURNSTILE_SECRET_KEY` | Cloudflare Turnstile captcha secret key | `1x0000000000000000000000000000000AA` (testing default) |
| `RESEND_API_KEY` | Resend API key for password reset emails (optional) | `re_123456789...` |

### Frontend Environment Variables (`frontend/.env.local`)

| Variable | Description | Example / Default |
| :--- | :--- | :--- |
| `NEXT_PUBLIC_API_URL` | Base URL of your deployed FastAPI backend | `https://finsight-backend.onrender.com` |
| `NEXT_PUBLIC_TURNSTILE_SITE_KEY`| Cloudflare Turnstile site key | `1x00000000000000000000AA` (testing default) |

---

## Option 1: Free Managed Cloud (Recommended)

This setup costs **\$0/month** and uses standard modern hosting:
- **Database**: [Neon](https://neon.tech) or [Supabase](https://supabase.com) (Free PostgreSQL)
- **Backend API**: [Render](https://render.com) (Free Web Service)
- **Frontend**: [Vercel](https://vercel.com) (Free Next.js Edge Hosting)

### Step 1: Create Free PostgreSQL Database (Neon or Supabase)
1. Go to [neon.tech](https://neon.tech) and create a free project named `finsight`.
2. Copy your Connection String (`postgresql://...`).
   *(Note: FinSight automatically handles `postgres://` or `postgresql://` formats).*

### Step 2: Deploy Backend on Render
1. Push your repository to your GitHub account.
2. Sign up / Log in to [Render](https://render.com).
3. Click **New +** → **Web Service**.
4. Connect your GitHub repository.
5. Configure the following:
   - **Name**: `finsight-backend`
   - **Root Directory**: `backend`
   - **Environment**: `Python 3`
   - **Build Command**: `pip install -r requirements.txt`
   - **Start Command**: `sh start.sh` (or `alembic upgrade head && uvicorn app.main:app --host 0.0.0.0 --port $PORT`)
   - **Instance Type**: `Free`
6. Under **Environment Variables**, add:
   - `DATABASE_URL`: *(Your Neon/Supabase connection string)*
   - `JWT_SECRET_KEY`: *(Generate with `python -c "import secrets; print(secrets.token_hex(32))"`)*
   - `ALLOWED_ORIGINS`: `*` (or your Vercel URL once deployed)
   - `TURNSTILE_SECRET_KEY`: `1x0000000000000000000000000000000AA`
   - `RESEND_API_KEY`: *(Leave blank or enter your key from resend.com)*
7. Click **Deploy Web Service**.
8. Once deployed, copy your backend URL: e.g. `https://finsight-backend.onrender.com`.

### Step 3: Deploy Frontend on Vercel
1. Sign up / Log in to [Vercel](https://vercel.com).
2. Click **Add New** → **Project**.
3. Import your GitHub repository.
4. Set **Root Directory** to `frontend`.
5. Under **Environment Variables**, add:
   - `NEXT_PUBLIC_API_URL`: `https://finsight-backend.onrender.com` (your backend URL from Step 2, no trailing slash)
   - `NEXT_PUBLIC_TURNSTILE_SITE_KEY`: `1x00000000000000000000AA`
6. Click **Deploy**.
7. Your app will be live at `https://your-project.vercel.app`!

*(Optional: Once Vercel provides your domain, update `ALLOWED_ORIGINS` in Render environment variables to `https://your-project.vercel.app` for strict security).*

---

## Option 2: All-in-One Cloud via Render Blueprint

This repository includes a [`render.yaml`](./render.yaml) file that can deploy PostgreSQL, FastAPI, and Next.js together:

1. Push your repository to GitHub.
2. In [Render](https://render.com), click **New +** → **Blueprint**.
3. Select your repository.
4. Render will parse `render.yaml` and provision:
   - `finsight-db` (PostgreSQL)
   - `finsight-backend` (FastAPI Web Service with auto-migrations)
   - `finsight-frontend` (Next.js Web Service)
5. Click **Apply**.

---

## Option 3: Docker Compose (VPS / AWS EC2 / DigitalOcean / Local)

Deploy the entire stack (Database + Backend + Frontend) on any server with Docker installed:

### 1. Prerequisites
Ensure `docker` and `docker compose` are installed on your host machine.

### 2. Run the Stack
From the project root directory:

```bash
docker compose up -d --build
```

### 3. Verify
- **Frontend**: `http://<your-server-ip>:3000`
- **Backend API**: `http://<your-server-ip>:8000`
- **Interactive API Docs**: `http://<your-server-ip>:8000/docs`
- **Database**: Running on port `5432` with automated persistent volume `finsight-pgdata`.

To check logs:
```bash
docker compose logs -f backend
```

To stop the services:
```bash
docker compose down
```

---

## Production Security Checklist

- [x] **Database migrations**: Automated on boot via `start.sh` and Docker entrypoint.
- [x] **CORS origins**: Set `ALLOWED_ORIGINS` to your exact frontend domain in production.
- [x] **Secret Keys**: Never commit `.env` files with production secrets. Use strong random strings for `JWT_SECRET_KEY`.
- [x] **Turnstile Captcha**: For production, register a domain on [Cloudflare Turnstile](https://dash.cloudflare.com/?to=/:account/turnstile) and replace test keys with your production site key and secret key.
- [x] **Password Reset Email**: Provide a verified sender domain and API key from [Resend](https://resend.com) in `RESEND_API_KEY`.
