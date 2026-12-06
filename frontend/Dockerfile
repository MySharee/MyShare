FROM node:24-alpine AS base

RUN corepack enable

WORKDIR /repo

COPY package.json pnpm-lock.yaml pnpm-workspace.yaml ./
COPY backend/package.json backend/
COPY frontend/package.json frontend/

FROM base AS build

RUN pnpm install --frozen-lockfile --filter frontend

COPY frontend frontend
RUN pnpm --filter frontend build

FROM base

RUN pnpm install --frozen-lockfile --prod --filter frontend --ignore-scripts

COPY --from=build /repo/frontend/build frontend/build

WORKDIR /repo/frontend

ENV NODE_ENV=production
ENV HOST=0.0.0.0
ENV PORT=3000

EXPOSE 3000

CMD ["node", "build"]
