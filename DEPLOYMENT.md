# Deploying FinSight

The recommended setup is the **frontend on Vercel** and the **backend on
Render**, with PostgreSQL from Render, Neon or another provider. Free plans have
limits (for example, services that sleep when idle and databases that expire),
so check your provider's current terms.

## Before you start

1. **Cloudflare Turnstile:** create a widget at
   <https://dash.cloudflare.com/?to=/:account/turnstile> and add your Vercel
   domain to its allowed hostnames. You get a *site key* (frontend) and a
   *secret key* (backend). The test keys used for local development are rejected
   by both deployments.
2. **JWT secret** (only if you aren't using the Blueprint, which generates one):
   `python -c "import secrets; print(secrets.token_hex(32))"`

## 1. Backend on Render

Create a **Web Service** from the repository:

| Setting | Value |
| --- | --- |
| Root directory | `backend` |
| Runtime | Python 3 |
| Build command | `pip install -r requirements.txt` |
| Start command | `sh start.sh` |
| Health check path | `/` |

`start.sh` runs `alembic upgrade head` and then starts uvicorn. The Python
version comes from `backend/.python-version`.

| Variable | Required | Value |
| --- | --- | --- |
| `DATABASE_URL` | Yes | Your PostgreSQL connection string |
| `JWT_SECRET_KEY` | Yes | 32 or more random characters |
| `TURNSTILE_SECRET_KEY` | Yes | Your real secret key |
| `ALLOWED_ORIGINS` | Yes | Your frontend's exact origin, such as `https://your-app.vercel.app`. Separate several with commas. |
| `TRUSTED_PROXY_HOPS` | Yes | `1` (see below) |
| `RESEND_API_KEY` | No | Only for password reset email |
| `EMAIL_FROM` | No | Sender on a domain you've verified in Resend |

The service **will not start** if a required secret is missing or weak, if
`ALLOWED_ORIGINS` contains `*`, or if the Turnstile key is a test key. If you
leave `ALLOWED_ORIGINS` unset it only allows localhost, so your deployed
frontend will be blocked.

Vercel gives each preview deployment its own address. Wildcards aren't accepted,
so previews can't call the production API unless you list their address.

## 2. Frontend on Vercel

Import the repository and set the **root directory** to `frontend`.

| Variable | Required | Value |
| --- | --- | --- |
| `NEXT_PUBLIC_API_URL` | Yes | The backend's full URL, such as `https://your-backend.onrender.com` |
| `NEXT_PUBLIC_TURNSTILE_SITE_KEY` | Yes | Your real site key |
| `NEXT_PUBLIC_PASSWORD_RESET_ENABLED` | No | `true` only once email works |

These values are built into the JavaScript, so **redeploy after changing one**.
The build fails with an explanation if one is missing or unsuitable.

Then set `ALLOWED_ORIGINS` on Render to the address Vercel gives you.

## 3. Check the deployment

1. Open the frontend and select **Try demo account**. This exercises the API,
   the database and CORS.
2. Create an account, which exercises Turnstile.
3. Log out and enter a wrong password six times. The sixth attempt should say
   there have been too many attempts.

**Check `TRUSTED_PROXY_HOPS`.** Login and signup are rate limited by IP address,
which the app reads from the `X-Forwarded-For` header. The value `1` has not
been verified against a live Render service. From two different networks (for
example Wi-Fi and mobile data), make sure that using up the demo or signup limit
on one doesn't block the other. If it does, the app is seeing a proxy's address
instead of the visitor's; inspect the header on your host and adjust the number.
Never set it higher than the number of proxies you control, or visitors can
forge their address.

Rate limits are held in memory. They reset on restart and aren't shared between
instances.

## Password reset email

The "Forgot password" link is hidden, and its page returns "Page not found",
until email works. Resend's default sender (`onboarding@resend.dev`) only
delivers to your own Resend account. To enable it:

1. Verify a domain in Resend.
2. On Render, set `RESEND_API_KEY` and `EMAIL_FROM` (an address on that domain).
3. Request a code for an address that isn't your Resend account, using the API's
   `/auth/forgot-password`, and confirm it arrives.
4. On Vercel, set `NEXT_PUBLIC_PASSWORD_RESET_ENABLED=true` and redeploy.

## Upgrading an existing installation

New versions can add database columns. On Render, `start.sh` applies them
automatically. Elsewhere:

```bash
cd backend
pip install -r requirements.txt
alembic upgrade head
```

Everyone is signed out once after upgrading to token versioning.

## Alternative: Render Blueprint

[`render.yaml`](./render.yaml) creates the database, backend and a Next.js
frontend on Render. In Render, choose **New → Blueprint** and enter the values
it asks for. If you use Vercel for the frontend, remove the `finsight-frontend`
service from the file first. The backend and frontend need each other's URLs, so
you may have to update `ALLOWED_ORIGINS` and `NEXT_PUBLIC_API_URL` after the
first deploy and then redeploy.

## Alternative: Docker Compose

Create a `.env` file next to `docker-compose.yml`:

```bash
# Letters and digits only, because it becomes part of a URL
POSTGRES_PASSWORD=...
JWT_SECRET_KEY=...
# For anything other than your own machine, also set:
# ALLOWED_ORIGINS=https://your-domain
# NEXT_PUBLIC_API_URL=https://api.your-domain
# NEXT_PUBLIC_TURNSTILE_SITE_KEY=...
# TURNSTILE_SECRET_KEY=...
```

Then run `docker compose up -d --build`. The defaults are for local use: they
use the Turnstile test keys and plain HTTP. The compose file does not set up
HTTPS, so put a reverse proxy in front before exposing it, and add
`ENVIRONMENT=production` to the `.env` file. The database port is only
reachable from the host machine.
