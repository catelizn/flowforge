# WoFlowOrchestr

[![CI](https://github.com/catelizn/flowforge/actions/workflows/ci.yml/badge.svg)](https://github.com/catelizn/flowforge/actions)
[![MIT License](https://img.shields.io/badge/License-MIT-blue.svg?style=for-the-badge)](LICENSE)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.9-3178C6?style=for-the-badge&logo=typescript)](https://www.typescriptlang.org/)
[![NestJS](https://img.shields.io/badge/NestJS-11-E0234E?style=for-the-badge&logo=nestjs)](https://nestjs.com/)
[![Next.js](https://img.shields.io/badge/Next.js-16-000000?style=for-the-badge&logo=next.js)](https://nextjs.org/)
[![Prisma](https://img.shields.io/badge/Prisma-7-2D3748?style=for-the-badge&logo=prisma)](https://www.prisma.io/)
[![PostgreSQL](https://img.shields.io/badge/PostgreSQL-15-4169E1?style=for-the-badge&logo=postgresql)](https://www.postgresql.org/)
[![Redis](https://img.shields.io/badge/Redis-8-DC382D?style=for-the-badge&logo=redis)](https://redis.io/)
[![BullMQ](https://img.shields.io/badge/BullMQ-5-512BD4?style=for-the-badge)](https://bullmq.io/)
[![Ollama](https://img.shields.io/badge/Ollama-AI-000000?style=for-the-badge&logo=ollama)](https://ollama.com/)

---

## What it does

WoFlowOrchestr is an enterprise workflow orchestration platform. You build workflows out of steps, run them through an async queue, watch every step complete in real time — and rewind failed runs to any checkpoint instead of restarting from scratch. A pluggable AI layer reviews workflows and suggests steps from a plain task description.

**Main flows:**

- Workflows with step-based definitions and full CRUD
- Async execution through BullMQ + Redis
- Time Travel Debugging: checkpoints after every step, restore to any of them
- Real-time execution progress over WebSocket
- AI assistant (Ollama / any OpenAI-compatible endpoint): workflow analysis and step generation
- JWT auth, rate limiting, health checks, Swagger docs

---

## Tech stack

| Layer | Technology |
|-------|------------|
| Backend | NestJS 11, TypeScript |
| Frontend | Next.js 16 (App Router) |
| Styling | Tailwind CSS |
| Database | PostgreSQL 15 + Prisma 7 |
| Queue | BullMQ + Redis |
| Real-time | Socket.IO |
| AI / LLM | Ollama (OpenAI-compatible API) |
| Auth | JWT bearer tokens, bcrypt |
| Testing | Jest (unit + e2e) |
| CI/CD | GitHub Actions |

---

## Architecture (short)

- Monorepo on pnpm workspaces: `backend` and `frontend`.
- Every API route is protected by a global JWT guard unless marked `@Public()`.
- Executions run in a BullMQ worker, checkpoints and logs persist to PostgreSQL.
- WebSocket gateway streams per-execution progress with JWT handshake auth.
- The AI layer talks to any OpenAI-compatible endpoint — swap the model by changing env vars.
- Migrations via Prisma, everything in code. Docker Compose spins up the whole stack.

---

## Screenshots

### Sign in

![Sign in](./docs/screenshots/login.png)

### Dashboard

![Dashboard](./docs/screenshots/dashboard.png)

### Workflow editor with execution and time travel

![Editor](./docs/screenshots/editor.png)

### API docs

![Swagger](./docs/screenshots/swagger.png)

---

## Quick start

```bash
git clone https://github.com/catelizn/flowforge.git
cd flowforge
pnpm install

# PostgreSQL and Redis via Docker
docker compose up -d

# Backend
cd backend
cp .env.example .env   # fill in your values
pnpm prisma:migrate
pnpm dev

# Frontend (second terminal)
cd ../frontend
cp .env.local.example .env.local   # or just set NEXT_PUBLIC_API_URL
pnpm dev
```

Backend runs on `http://localhost:5000` (Swagger at `/api/docs`), frontend on `http://localhost:3000`.

## Environment variables

Backend (`backend/.env`):

```
DATABASE_URL=postgresql://postgres:postgres@localhost:5432/flowforge?schema=public
REDIS_URL=redis://localhost:6379
JWT_SECRET=replace-with-a-long-random-string
PORT=5000
AI_BASE_URL=http://localhost:11434/v1
AI_MODEL=llama3.2
```

Frontend (`frontend/.env.local`):

```
NEXT_PUBLIC_API_URL=http://localhost:5000
```

To use the AI assistant, install [Ollama](https://ollama.com) and pull a model:

```bash
ollama pull llama3.2
```

---

## Tests

```bash
pnpm --filter backend test          # unit + e2e
pnpm --filter backend test:watch    # watch mode
pnpm --filter backend test:cov      # coverage report
```

---

## CI/CD

On push to `main` (or any pull request) GitHub Actions runs: install, migrations, lint, build, unit + e2e tests against real PostgreSQL and Redis, and a Docker image build.

---

## License

MIT

---

**Built by [catelizn](https://github.com/catelizn)**


