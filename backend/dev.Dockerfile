FROM node:24-alpine

RUN corepack enable

WORKDIR /repo

COPY package.json pnpm-lock.yaml pnpm-workspace.yaml ./
COPY backend/package.json backend/
COPY frontend/package.json frontend/
RUN pnpm install --frozen-lockfile --filter backend

COPY backend backend

WORKDIR /repo/backend

ENV NODE_ENV=development
ENV PORT=8000

EXPOSE 8000

CMD ["pnpm", "run", "dev"]
