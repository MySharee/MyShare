FROM node:24-alpine

RUN corepack enable

WORKDIR /repo

COPY package.json pnpm-lock.yaml pnpm-workspace.yaml ./
COPY backend/package.json backend/
COPY frontend/package.json frontend/
RUN pnpm install --frozen-lockfile --filter frontend

COPY frontend frontend

WORKDIR /repo/frontend

EXPOSE 5173

CMD ["pnpm", "run", "dev", "--host", "0.0.0.0"]
