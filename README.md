# AI Agent Studio — Neon edition

Multi-tenant SaaS starter for building, operating and monetizing AI agents.

## Stack
- Next.js App Router + TypeScript
- Neon Serverless PostgreSQL
- Drizzle ORM
- FastAPI runtime boundary (execution adapter intentionally not enabled yet)
- Vercel for the web application

## Provisioning required
1. In Vercel, open Storage / Marketplace and add **Neon** to the AI Agent Studio Vercel project.
2. Complete the Neon account authorization and database creation.
3. Ensure the integration provides `DATABASE_URL` (pooled) and `DATABASE_URL_UNPOOLED` (direct).
4. Add the variables to Development, Preview and Production as appropriate.
5. Apply SQL migration `database/migrations/0001_core.sql` using a migration-capable direct connection.
6. Configure an authentication provider before enabling customer-facing routes.

No live database was created by generating this starter. No credentials are included.
