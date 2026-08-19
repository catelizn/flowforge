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

### Executions

| Method | Endpoint                                   | Description                     |
| ------ | ------------------------------------------ | ------------------------------- |
| POST   | `/workflows/:id/executions`                | Run a workflow through the queue |
| GET    | `/workflows/:id/executions`                | List executions                 |
| GET    | `/executions/:id`                          | Execution status and checkpoints |
| POST   | `/executions/:id/checkpoints/:index/restore` | Time-travel restore            |

### AI assistant (Ollama)

| Method | Endpoint           | Description                          |
| ------ | ------------------ | ------------------------------------ |
| POST   | `/ai/analyze`      | Review a workflow definition         |
| POST   | `/ai/suggest-steps`| Generate steps from a plain task     |

The AI layer talks to any OpenAI-compatible endpoint and works with
[Ollama](https://ollama.com) out of the box:

```bash
ollama pull llama3.2   # or any model you prefer
```

Configure it through env vars: `AI_BASE_URL` (default `http://localhost:11434/v1`),
`AI_MODEL` (default `llama3.2`), `AI_API_KEY` (optional). While the AI service is
offline the endpoints return 503 and `GET /health` reports `"ai": "down"`.

Progress is streamed over WebSocket at `/executions` (namespace) using
`socket.io` — subscribe to `execution:<id>` after authenticating with a JWT.

Every endpoint is protected by a global JWT guard unless marked with `@Public()`.

## Roadmap

- Workflow executor: async DAG processing via BullMQ + Redis
- Time Travel Debugging: checkpoints and state restore
- Local AI assistant (Ollama)
- Next.js frontend with a visual workflow builder
- WebSocket execution status, Prometheus + Grafana metrics

## License

MIT

