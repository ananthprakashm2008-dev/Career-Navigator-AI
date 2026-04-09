# AI Career Development Recommendation Platform

## Overview

Full-stack SaaS platform called **Cerebro** for AI-driven career intelligence. Analyzes employee skills, performance, career goals, and market trends to generate personalized career recommendations.

## Stack

- **Monorepo tool**: pnpm workspaces
- **Node.js version**: 24
- **Package manager**: pnpm
- **TypeScript version**: 5.9
- **Frontend**: React + Vite + Tailwind CSS + Recharts
- **Backend API**: Express 5 (Node.js)
- **Database**: PostgreSQL + Drizzle ORM
- **Validation**: Zod (`zod/v4`), `drizzle-zod`
- **API codegen**: Orval (from OpenAPI spec)
- **Build**: esbuild (CJS bundle)
- **Auth**: Cookie + localStorage token (custom SHA-256 based)
- **AI Recommendation Engine**: Cosine similarity + keyword matching

## Artifacts

- `artifacts/career-platform` — React + Vite frontend (preview at `/`)
- `artifacts/api-server` — Express 5 backend (preview at `/api`)

## Demo Credentials

| Role | Email | Password |
|------|-------|----------|
| Employee | alice@techcorp.com | emp123 |
| HR | hr@techcorp.com | hr123 |
| Admin | admin@techcorp.com | admin123 |

## Key Features

- **Role-based access**: Employee, HR, Admin with different views
- **Employee profiles**: Skills, experience, performance, career goals
- **AI Recommendation Engine**:
  - Skill gap analysis (cosine similarity against market trends)
  - Career path matching (vector similarity scoring)
  - Course suggestions (relevance-scored against skill gaps)
  - Internal job matching (skill overlap scoring)
- **Analytics Dashboard**: Charts for skill distribution, performance trends, department breakdown
- **Market Trend Comparison**: In-demand skills vs employee skills
- **Dark/Light mode** via next-themes

## Architecture

```
artifacts/
  career-platform/     # React + Vite frontend
  api-server/          # Express 5 backend
    src/routes/
      auth.ts          # Login, /me, logout
      employees.ts     # Employee CRUD + skills/performance
      recommendations.ts # AI recommendations
      courses.ts       # Course catalog
      jobs.ts          # Internal job board
      analytics.ts     # Dashboard analytics + market trends
    src/lib/
      auth.ts          # Password hashing, token generation
      recommendations.ts # Cosine similarity AI engine
lib/
  db/src/schema/       # PostgreSQL schema (Drizzle ORM)
  api-spec/openapi.yaml # OpenAPI contract (source of truth)
  api-client-react/    # Generated React Query hooks
  api-zod/             # Generated Zod validation schemas
```

## Key Commands

- `pnpm run typecheck` — full typecheck across all packages
- `pnpm --filter @workspace/api-spec run codegen` — regenerate API hooks from OpenAPI spec
- `pnpm --filter @workspace/db run push` — push DB schema changes (dev only)
- `pnpm --filter @workspace/scripts run seed` — reseed the database with demo data
- `pnpm --filter @workspace/api-server run dev` — run API server locally
- `pnpm --filter @workspace/career-platform run dev` — run frontend locally
