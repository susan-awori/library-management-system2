# Open Shelf | Community Library

A community library platform supporting **UN Sustainable Development Goal 4: Quality Education**. Open Shelf aims to make learning resources and community study spaces easier for everyone to access.

## Phase 1 setup

Requirements: Node.js 20+ and PostgreSQL 14+.

1. Copy `api/.env.example` to `api/.env` and set `DATABASE_URL` to your PostgreSQL database.
2. In `api/`, install dependencies and prepare the database:

   ```sh
   npm install
   npx prisma generate
   npx prisma migrate dev
   npm run prisma:seed
   npm run start:dev
   ```

3. In `client/`, install dependencies, copy `.env.example` to `.env`, and start the Vite development server:

   ```sh
   npm install
   npm run dev
   ```

The API health check is available at `http://localhost:3000/health`; the client runs at `http://localhost:5173`.

### Run tests

From `api/`, run the unit tests with `npm test` or coverage with `npm run test:cov`. HTTP e2e tests require `TEST_DATABASE_URL` to point to a dedicated database whose name contains `test` or `e2e`; apply the Prisma migrations to that database before running `npm run test:e2e`. The e2e setup refuses test database URLs that do not meet that separation check.

### Seed demo accounts

| Role | Email | Password |
| --- | --- | --- |
| Patron | `patron@example.com` | `Patron123!` |
| Librarian | `librarian@example.com` | `Librarian123!` |
| Admin | `admin@example.com` | `Admin123!` |

These are local demonstration credentials only. Do not use them in a deployed environment.

The API and client are being implemented in phases. Current features include JWT authentication with role checks, book and genre APIs, a searchable catalog, staff book/genre management, patron reading lists, tracked borrowing with KES 20-per-day overdue fines, conflict-checked free study-space bookings, fair book waitlists, and an SDG impact dashboard.

## Development assistance

This project was planned and implemented with AI-assisted development support. Final implementation decisions, review, testing, customization, and project ownership remain the responsibility of the project author and contributor team.