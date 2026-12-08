# Open Shelf | Community Library

Open Shelf is a community library platform supporting **UN Sustainable Development Goal 4: Quality Education**. It is designed to make books and welcoming study spaces easier for everyone to access, with fair queues when popular titles are unavailable. SDG 10, Reduced Inequalities, is a secondary focus.

## SDG alignment

- **Goal 4:** Ensure inclusive and equitable quality education and promote lifelong learning opportunities for all.
- **Target 4.6:** Free access to a searchable library catalog supports literacy and lifelong learning.
- **Target 4.a:** Community study spaces provide an inclusive place to learn.
- **SDG 10:** A first-in, first-notified book waitlist helps make access fair when demand is high.

## Features

- Public catalog with title/author search, genre filters, pagination, and book details.
- Patron registration and sign-in using JWT authentication.
- Personal reading lists and borrow-request tracking.
- Staff tools for managing books, genres, and borrow requests.
- Borrow lifecycle with a KES 20-per-day overdue fine calculated by the API.
- Free study-space reservations with overlap protection and patron cancellation.
- Book waitlists with queue positions and notification when a copy is returned.
- Staff impact dashboard for books borrowed, active patrons, and study-space hours booked.
- Responsive interface, keyboard-accessible navigation, visible focus, and reduced-motion support.
- `GET /health` health check for deployment monitoring.

## Technology

| Area | Stack |
| --- | --- |
| API | NestJS 10, TypeScript, Prisma ORM, PostgreSQL, Passport JWT |
| Validation and passwords | class-validator, class-transformer, bcrypt |
| Client | React 19, Vite 6, React Router, Context API, plain CSS |
| Tests | Jest, `@nestjs/testing`, Supertest |
| Deployment targets | Render (API), Vercel (client), hosted PostgreSQL |

## Architecture

```text
Browser
  └── React/Vite client (client/)
        └── HTTP + Bearer JWT
              └── NestJS API (api/)
                    └── Prisma ORM
                          └── PostgreSQL
```

The client uses `VITE_API_URL` to reach the API. The API owns authorization, validation, borrowing/fine calculations, booking conflict checks, waitlist transitions, and impact statistics. Prisma migrations are versioned in `api/prisma/migrations/`.

## Local setup

### Requirements

- Node.js 20 or newer and npm.
- PostgreSQL 14 or newer.
- Git.

### Install and configure

```sh
git clone https://github.com/susan-awori/library-management-system2.git
cd library-management-system2
```

Create `api/.env` from `api/.env.example` and set `DATABASE_URL` to a local PostgreSQL database. Set `JWT_SECRET` to a long, unique local secret. Create `client/.env` from `client/.env.example`; for a local API, `VITE_API_URL=http://localhost:3000` is suitable.

PowerShell:

```powershell
Copy-Item api\.env.example api\.env
Copy-Item client\.env.example client\.env
```

macOS/Linux:

```sh
cp api/.env.example api/.env
cp client/.env.example client/.env
```

Install dependencies and apply the checked-in migrations from the API directory:

```sh
cd api
npm install
npx prisma generate
npx prisma migrate dev
npm run prisma:seed
```

`prisma migrate dev` is for local development only. Production uses `prisma migrate deploy`; see [DEPLOYMENT.md](./DEPLOYMENT.md).

### Run the application

Start the API in one terminal:

```sh
cd api
npm run start:dev
```

Start the client in another terminal:

```sh
cd client
npm install
npm run dev
```

The client is available at `http://localhost:5173`, the API at `http://localhost:3000`, and the health check at `http://localhost:3000/health`.

### Demo accounts

The seed creates local demonstration accounts:

| Role | Email | Password |
| --- | --- | --- |
| Patron | `patron@example.com` | `Patron123!` |
| Librarian | `librarian@example.com` | `Librarian123!` |
| Admin | `admin@example.com` | `Admin123!` |

These known credentials are for local evaluation only. Do **not** seed them into a public production deployment or reuse these passwords.

## API overview

All routes are served from the API origin. Protected endpoints require `Authorization: Bearer <JWT>`. Patron and staff permissions are enforced by the API.

| Area | Routes |
| --- | --- |
| Health | `GET /health` |
| Authentication | `POST /auth/register`, `POST /auth/login`, `GET /auth/me` |
| Catalog | `GET /books`, `GET /books/:id`, staff `POST /books`, `PATCH /books/:id`, `DELETE /books/:id` |
| Genres | `GET /genres`, staff `POST /genres` |
| Reading list | `GET /reading-list`, `POST /reading-list/:bookId`, `DELETE /reading-list/:bookId` |
| Borrow requests | `POST /borrow-requests`, `GET /borrow-requests/mine`, staff `GET /borrow-requests`, `PATCH /borrow-requests/:id/approve`, `/reject`, `/borrow`, and `/return` |
| Spaces | `GET /spaces`, staff `POST /spaces` |
| Bookings | `POST /bookings`, `GET /bookings/mine`, staff `GET /bookings`, `PATCH /bookings/:id/cancel` |
| Waitlist | `POST` / `DELETE /books/:id/waitlist`, `GET /waitlist/mine`, staff `GET /waitlist` |
| Impact | staff `GET /admin/stats` |

`GET /books` accepts `search`, `genreId`, `page`, and `limit` query parameters (`limit` is capped at 50).

Import the ready-to-use [Postman collection](./docs/postman_collection.json) to explore the endpoints. `POST /auth/login` stores the returned token in the collection variable for subsequent requests.

## Screenshots

Add current screenshots to `docs/screenshots/` before submission:

![Home](docs/screenshots/home.png)
![Catalog](docs/screenshots/catalog.png)
![Book detail](docs/screenshots/book-detail.png)
![Space booking](docs/screenshots/space-booking.png)
![Impact dashboard](docs/screenshots/impact-dashboard.png)

## Project links

- Frontend: _Add deployed Vercel URL_
- API: _Add deployed Render URL_
- Repository: <https://github.com/susan-awori/library-management-system2>

## Testing

From `api/`:

```sh
npm test
npm run test:cov
npm run test:e2e
```

The focused unit suite covers fines, borrow transitions, booking conflicts, waitlist behavior, and impact statistics. HTTP e2e tests include a database-independent health check and database-backed cases for authentication, roles, booking conflicts, patron isolation, and validation. Database-backed e2e tests require a **separate** PostgreSQL database whose name contains `test` or `e2e`; see [DEPLOYMENT.md](./DEPLOYMENT.md#running-database-backed-e2e-tests). Never point test runs at a development or production database.

The client production bundle can be checked with `npm run build` from `client/`; the API can be compiled with `npm run build` from `api/`.

## Future improvements

- Add email or in-app delivery for waitlist notifications.
- Add accessibility testing with assistive technology and automated audits.
- Add richer reservation availability views and operational reporting.
- Add monitoring, backups, and a production-managed staff onboarding flow.
- Run the database-backed e2e suite in CI against an ephemeral PostgreSQL service.

## Contributions and assistance

Contributor sections are provided in [CONTRIBUTIONS.md](./CONTRIBUTIONS.md). This project was planned and implemented with AI-assisted development support; implementation decisions, validation, and final ownership remain with the project author and contributor team.
