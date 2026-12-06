FROM node:24-alpine AS base

RUN corepack enable

WORKDIR /repo

COPY package.json pnpm-lock.yaml pnpm-workspace.yaml ./
COPY backend/package.json backend/
COPY frontend/package.json frontend/

FROM base AS build

RUN pnpm install --frozen-lockfile --filter backend

COPY backend/tsconfig.json backend/
COPY backend/src backend/src
RUN pnpm --filter backend build
RUN cp -r backend/src/db/migrations backend/dist/db/migrations

FROM base

RUN pnpm install --frozen-lockfile --prod --filter backend

COPY --from=build /repo/backend/dist backend/dist

WORKDIR /repo/backend

ENV NODE_ENV=production
ENV PORT=8000

EXPOSE 8000

CMD ["pnpm", "start"]
