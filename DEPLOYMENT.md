# Deployment guide

The recommended deployment separates the Vite client, NestJS API, and PostgreSQL database:

```text
Vercel client  ── HTTPS requests + JWT ──>  Render API  ── Prisma ──>  Hosted PostgreSQL
```

Deploy the API and database first so you can set the client API URL and the API's allowed CORS origin.

## 1. Provision PostgreSQL

Create a PostgreSQL database with a hosted provider such as Neon, Supabase, or Render PostgreSQL. Store the connection string as a deployment secret; do not commit it or put it in `client/.env`.

The API uses `DATABASE_URL` for Prisma. Because the Render start command runs migrations, provide a connection URL that supports Prisma Migrate (use the provider's direct/non-pooled connection URL when its pooler does not support migrations).

## 2. Deploy the API to Render

1. Create a **Web Service** in Render and connect this repository.
2. Set **Root Directory** to `api`.
3. Use the Node runtime and the following commands:

   **Build command**

   ```sh
   npm install && npx prisma generate && nest build
   ```

   **Start command**

   ```sh
   npx prisma migrate deploy && node dist/main.js
   ```

4. Add the environment variables below in the Render service settings.
5. Set the Render health check path to `/health`.
6. Deploy and confirm that `https://<your-api-host>/health` responds with `{"status":"ok"}`.

| Variable | Required | Value |
| --- | --- | --- |
| `DATABASE_URL` | Yes | Hosted PostgreSQL connection URL. Keep it private. |
| `JWT_SECRET` | Yes | A long, unique random secret. Never use the example value. |
| `JWT_EXPIRES_IN` | Yes | JWT lifetime, for example `1d`. |
| `CORS_ORIGIN` | Yes | Exact client origin, for example `https://your-project.vercel.app`. Multiple allowed origins may be comma-separated. |
| `PORT` | Platform-provided | Render supplies this value; the API listens on it. Do not hard-code a production port. |
| `TEST_DATABASE_URL` | No | Local/CI e2e only. Do not set this on the production API. |

Generate a secret locally, for example with `node -e "console.log(require('crypto').randomBytes(48).toString('base64url'))"`, and paste its output directly into Render's secret settings. Never put a real secret in this document or in source control.

The API reads `CORS_ORIGIN` as a comma-separated origin list. Update it to the final Vercel domain after deploying the client, then redeploy the API if needed. Include a local origin only if you intentionally need local development against the deployed API.

### Production migration and seed policy

Production startup applies committed migrations with `prisma migrate deploy`. Do not run `prisma migrate dev` in production: it is a development workflow and may create migrations interactively.

Do not run the demo `prisma:seed` command on a public production database. It creates predictable demo credentials documented in the README. If production staff accounts are required, provision them through a deliberate, secure process rather than reusing seeded passwords.

## 3. Deploy the client to Vercel

1. Import the repository into Vercel.
2. Set **Root Directory** to `client`; use the Vite framework preset.
3. Set the production environment variable `VITE_API_URL` to the deployed API origin, with no trailing slash (for example `https://your-api.onrender.com`).
4. Deploy the client.
5. Copy the final Vercel origin into the API's `CORS_ORIGIN`, and redeploy the API.
6. Test the home page, sign-in, catalog, and a client-side deep link such as `/books/<book-id>` after a hard refresh.

The checked-in [client/vercel.json](./client/vercel.json) rewrites browser routes to `index.html`, so React Router paths resolve when opened directly or refreshed. The API is a separate Render service; Vercel does not proxy `/api` requests.

## 4. Environment variables at a glance

| Variable | API | Client | Purpose |
| --- | :---: | :---: | --- |
| `DATABASE_URL` | Yes | No | PostgreSQL connection used by Prisma. |
| `JWT_SECRET` | Yes | No | Signs and verifies API JWTs. Keep identical across API instances. |
| `JWT_EXPIRES_IN` | Yes | No | Token lifetime, such as `1d`. |
| `CORS_ORIGIN` | Yes | No | Allowed browser origin(s), comma-separated. |
| `PORT` | Platform | No | HTTP port supplied by the API host. |
| `VITE_API_URL` | No | Yes | Public API origin embedded in the Vite client at build time. |
| `TEST_DATABASE_URL` | Local/CI only | No | Separate database for database-backed e2e tests. |

The example files are [api/.env.example](./api/.env.example) and [client/.env.example](./client/.env.example). Never commit `.env` files.

## Running database-backed e2e tests

Create a disposable database whose database name contains `test` or `e2e`. The test setup rejects a URL without one of those names and rejects reusing the configured application database URL.

From `api/`, in PowerShell:

```powershell
$env:TEST_DATABASE_URL = "postgresql://USER:PASSWORD@HOST:5432/library_management_test?schema=public"
$env:DATABASE_URL = $env:TEST_DATABASE_URL
npx prisma migrate deploy
Remove-Item Env:DATABASE_URL
npm run test:e2e
```

In macOS/Linux shells:

```sh
export TEST_DATABASE_URL="postgresql://USER:PASSWORD@HOST:5432/library_management_test?schema=public"
export DATABASE_URL="$TEST_DATABASE_URL"
npx prisma migrate deploy
unset DATABASE_URL
npm run test:e2e
```

Use only a disposable test database: the e2e suite creates and mutates records. Do not put credentials in checked-in files or command logs.

## Issues & fixes

| Symptom | Likely cause | Fix |
| --- | --- | --- |
| `@prisma/client did not initialize yet` or Prisma Client cannot be found | The generated client is missing after installing API packages. | From `api/`, run `npx prisma generate`. Render's build command already includes this step. |
| Browser reports a CORS error | `CORS_ORIGIN` does not exactly match the deployed client origin, or the API was not restarted after changing it. | Set the full `https://...` Vercel origin (no path or trailing slash), separate multiple origins with commas, then redeploy the API. |
| A deep link such as `/books/abc` returns a Vercel 404 on refresh | The SPA rewrite is missing or the deployed root directory is wrong. | Confirm Vercel's root is `client` and that `client/vercel.json` is deployed with the rewrite to `/index.html`. |
| Login works locally but deployed requests return `401` | The token is expired/invalid, or requests are reaching a different API instance with a different signing secret. | Verify `VITE_API_URL` points to the intended API and keep `JWT_SECRET` identical across all API instances. Have users sign in again after rotating the secret. |
| Production migration command fails or prompts for migration changes | `migrate dev` was used, the migration history is out of sync, or the database URL is incompatible with Prisma Migrate. | Deploy only checked-in migrations with `npx prisma migrate deploy`; use a direct PostgreSQL connection if the provider's pooler does not support migrations. Investigate migration state before making changes. |
| API does not bind to Render's expected port | A fixed port was configured or `PORT` was ignored. | Let Render supply `PORT`; the NestJS bootstrap reads it and falls back to `3000` only for local development. |
| Client requests go to `localhost:3000` after deployment | `VITE_API_URL` was missing at Vite build time. | Set `VITE_API_URL` in the Vercel project's production environment, then trigger a new build and deployment. |
