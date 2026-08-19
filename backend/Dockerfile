FROM node:24-alpine AS build

WORKDIR /app

RUN corepack enable

COPY package.json pnpm-lock.yaml pnpm-workspace.yaml ./
COPY backend ./backend

ENV DATABASE_URL="postgresql://postgres:postgres@localhost:5432/flowforge?schema=public"

RUN pnpm install --frozen-lockfile && pnpm --filter backend build

RUN pnpm --filter=backend deploy --prod --legacy /prod/backend

FROM node:24-alpine

ENV NODE_ENV=production

WORKDIR /app/backend

COPY --from=build /prod/backend ./

EXPOSE 5000

CMD ["node", "dist/main"]
