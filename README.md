# Open Shelf | Community Library

A community library platform supporting **UN Sustainable Development Goal 4: Quality Education**. Open Shelf makes learning resources and study spaces easier for everyone to access.

**Live app:** https://library-management-system2-pied.vercel.app/

| **API:** https://library-management-system2-ky2c.onrender.com

| **Health check:** https://library-management-system2-ky2c.onrender.com/health


## Our SDG

- **SDG 4, Target 4.a:** inclusive, accessible learning facilities (free study-space booking with fair conflict checking).
- **SDG 4, Target 4.6:** access to learning resources (searchable catalog, reading lists, fair waitlists for popular books).
- **SDG 10 (secondary):** free access regardless of income.

## Features

- JWT authentication with Patron, Librarian and Admin roles (registration always creates a Patron)
- Searchable, filterable, paginated book catalog
- Personal reading lists
- Borrow request tracking: request, approve, borrow, return, with validated status transitions
- Backend-calculated overdue fines (KES 20 per day)
- Study-space booking with overlap detection (conflicts return 409)
- Advanced feature: waitlist for unavailable books, with position in line
- Admin tools for books, genres, requests and bookings
- SDG impact dashboard: books borrowed, active patrons, space hours booked

## Screenshots

![Home](docs/screenshots/home.png)
![Catalog](docs/screenshots/catalog.png)
![Space booking](docs/screenshots/booking.png)
![Admin dashboard](docs/screenshots/admin.png)

## Tech Stack

| Layer | Technology |
|---|---|
| Backend | NestJS, TypeScript, Prisma, PostgreSQL |
| Auth | JWT (passport-jwt), bcrypt |
| Frontend | React, Vite, React Router, Context API |
| Testing | Jest, @nestjs/testing, Supertest |
| Hosting | [Render, Vercel, database provider] |

## Setup

Requirements: Node.js 20+ and PostgreSQL 14+.

**API**
```bash
cd api
cp .env.example .env        # set DATABASE_URL, JWT_SECRET, CORS_ORIGIN
npm install
npx prisma generate
npx prisma migrate dev
npm run prisma:seed
npm run start:dev
```

**Client**
```bash
cd client
cp .env.example .env        # set VITE_API_URL
npm install
npm run dev
```

API: http://localhost:3000/health | Client: http://localhost:5173

## Demo Accounts

| Role | Email | Password |
|---|---|---|
| Patron | patron@example.com | Patron123! |
| Librarian | librarian@example.com | Librarian123! |
| Admin | admin@example.com | Admin123! |

They don't work on the live site.

## Testing

From `api/`: `npm test` (unit), `npm run test:cov` (coverage), `npm run test:e2e` (HTTP tests).

E2E tests need `TEST_DATABASE_URL` pointing to a dedicated database whose name contains `test` or `e2e`, with migrations applied. The setup refuses any other URL so real data is never touched.

Covered: fine calculation, booking conflicts, status transitions, waitlist logic, role checks (patron blocked from librarian routes), auth, and validation.

## Deployment

See [DEPLOYMENT.md](DEPLOYMENT.md). In production, use `npx prisma migrate deploy`, never `migrate dev`.

## Documentation

- [DEPLOYMENT.md](DEPLOYMENT.md)
- [CONTRIBUTIONS.md](CONTRIBUTIONS.md)

## Development Assistance

This project was planned and implemented with Susan Awori and AI-assisted. I reviewed, tested and customized the result, and I am responsible for the final implementation.

## Future Improvements

- Email notifications when a waitlisted book becomes available
- Due-date reminders
- Book reviews and ratings
