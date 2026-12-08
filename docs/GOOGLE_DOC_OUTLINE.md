# Google Doc submission outline

Use this outline to prepare the final project submission. Replace bracketed notes with verified project details; do not invent URLs, screenshots, team contributions, or test results.

## 1. Project and SDG statement

- Project name: Open Shelf Community Library
- Briefly state UN SDG 4: Quality Education and the relevance of Targets 4.6 and 4.a.
- Explain the secondary SDG 10 alignment.
- Describe the platform's intended community benefit and scope.

## 2. Project links

- Live frontend: [Insert deployed Vercel URL]
- Live API: [Insert deployed Render URL]
- Source repository: <https://github.com/susan-awori/library-management-system2>
- API health endpoint: [Insert deployed API URL followed by `/health`]

## 3. Features and screenshots

For each feature, add a short explanation, the intended user, and a screenshot with descriptive alt text.

- Home page, SDG mission, and catalog discovery.
- Book detail, reading list, and borrow request.
- Staff processing for borrow requests, including return fine calculation.
- Study-space booking and overlap-conflict feedback.
- Waitlist positions and staff waitlist view.
- Admin impact dashboard.
- Responsive/mobile and accessible interaction examples.

## 4. Technology stack and architecture

- NestJS, TypeScript, Prisma, PostgreSQL, JWT, Passport, bcrypt.
- React, Vite, React Router, Context API, plain CSS.
- Describe the client → API → Prisma → PostgreSQL request flow.
- Include a small architecture diagram and note where environment variables are configured.

## 5. Testing

- Commands used: API unit tests, API e2e tests, client build, API build.
- Summarize the behaviors covered: fine calculations, borrow transitions, booking conflicts, waitlist notification, auth/roles, patron isolation, and validation.
- State which tests ran successfully and which were skipped or blocked.
- Identify the isolated test database used for database-backed e2e tests; never include credentials.

## 6. Deployment

- Database provider and migration approach.
- Render API configuration and health-check URL.
- Vercel client configuration and SPA deep-link rewrite.
- Environment variable names (never publish secret values).
- Describe how `CORS_ORIGIN` and `VITE_API_URL` connect the deployments.
- Note that production uses `prisma migrate deploy`, not `prisma migrate dev`.

## 7. Contributions

- Add one factual contribution section per team member using [CONTRIBUTIONS.md](../CONTRIBUTIONS.md).
- Include each person's role, personally completed work, PR/commit references, and learning.
- Do not infer or fabricate individual contributions.

## 8. Reflection

- What worked well and what was challenging?
- What was learned about full-stack design, validation, authorization, database transactions, accessibility, and deployment?
- What limitations remain?
- What would the team improve next?

## 9. Future improvements

- Email or in-app waitlist notifications.
- Expanded accessibility review with assistive technology.
- CI with an ephemeral PostgreSQL database for e2e tests.
- Monitoring, backup, and operational improvements.
