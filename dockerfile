# syntax=docker/dockerfile:1

# NestJS + pnpm — multi-stage production image
#   docker build -t nest-app .
#   docker run --rm -p 3000:3000 --env-file .env nest-app

# Node 26 is the current Active LTS. If package.json pins "packageManager",
# pnpm switches to that version automatically; otherwise PNPM_VERSION is used.
ARG NODE_VERSION=26
ARG PNPM_VERSION=12

# ---------- base: Node + pnpm ----------
FROM node:${NODE_VERSION}-alpine AS base
ARG PNPM_VERSION
# Corepack is no longer bundled with Node 25+, so install pnpm from npm.
RUN npm install -g pnpm@${PNPM_VERSION}
WORKDIR /app

# ---------- build: all dependencies + compile ----------
FROM base AS build
# Manifests first, so the install layer stays cached until dependencies change.
# The trailing * makes pnpm-workspace.yaml and .npmrc optional.
COPY package.json pnpm-lock.yaml pnpm-workspace.yaml* .npmrc* tsconfig.json tsconfig.build.json ./
RUN --mount=type=cache,id=pnpm,target=/var/cache/pnpm \
    pnpm install --frozen-lockfile --store-dir /var/cache/pnpm
COPY ./src ./src
COPY ./prisma ./prisma
RUN DATABASE_URL="postgresql://placeholder:placeholder@localhost:5432/placeholder" \
    pnpm prisma:generate
RUN pnpm run build

# ---------- prod-deps: production dependencies only ----------
FROM base AS prod-deps
COPY package.json pnpm-lock.yaml pnpm-workspace.yaml* .npmrc* tsconfig.json tsconfig.build.json ./
RUN --mount=type=cache,id=pnpm,target=/var/cache/pnpm \
    pnpm install --frozen-lockfile --prod --store-dir /var/cache/pnpm

# ---------- runtime: small, non-root ----------
FROM node:${NODE_VERSION}-alpine AS runtime
ENV NODE_ENV=production
# tini runs as PID 1 and forwards SIGTERM/SIGINT to Node for clean shutdowns.
RUN apk add --no-cache tini
WORKDIR /app
COPY .env prisma7.config.ts ./
COPY ./prisma ./prisma
COPY --from=prod-deps /app/node_modules ./node_modules
COPY --from=build /app/dist ./dist
# package.json tells Node how to load dist/*.js ("type": "module" in Nest 12 apps).
COPY package.json ./
# The image's built-in "node" user; numeric so Kubernetes runAsNonRoot can verify it.
USER 1000:1000
EXPOSE 3000
ENTRYPOINT ["/sbin/tini", "--"]
CMD ["node", "dist/main"]