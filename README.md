# FlowForge

Enterprise workflow orchestration platform with time-travel debugging and a local AI assistant.

## Stack

| Layer    | Technology                                    |
| -------- | --------------------------------------------- |
| Backend  | NestJS 11, TypeScript, Passport JWT           |
| Database | PostgreSQL 15 (Docker), Prisma 7              |
| Auth     | JWT bearer tokens, bcrypt                     |
| Frontend | Next.js 16 (planned)                          |
| Tooling  | pnpm workspaces, Docker Compose               |

## Prerequisites

- Node.js 20+
- pnpm 11+
- Docker Desktop

## Getting started

```bash
pnpm install
docker compose up -d

cd backend
cp .env.example .env   # fill in your values
pnpm prisma:migrate
pnpm dev
```

The backend listens on `http://localhost:5000`.

## API

### Auth

| Method | Endpoint         | Description                  |
| ------ | ---------------- | ---------------------------- |
| POST   | `/auth/register` | Create an account            |
| POST   | `/auth/login`    | Exchange credentials for JWT |

### Workflows (require `Authorization: Bearer <token>`)

| Method | Endpoint        | Description     |
| ------ | --------------- | --------------- |
| GET    | `/workflows`    | List workflows  |
| POST   | `/workflows`    | Create workflow |
| GET    | `/workflows/:id`| Get workflow    |
| PATCH  | `/workflows/:id`| Update workflow |
| DELETE | `/workflows/:id`| Delete workflow |

Every endpoint is protected by a global JWT guard unless marked with `@Public()`.

## Roadmap

- Workflow executor: async DAG processing via BullMQ + Redis
- Time Travel Debugging: checkpoints and state restore
- Local AI assistant (DeepSeek)
- Next.js frontend with a visual workflow builder
- WebSocket execution status, Prometheus + Grafana metrics

## License

MIT

