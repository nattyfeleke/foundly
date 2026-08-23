FROM node:22-alpine AS builder
WORKDIR /app
RUN corepack enable

COPY package.json pnpm-lock.yaml pnpm-workspace.yaml ./
COPY packages/shared/package.json packages/shared/package.json
COPY apps/api/package.json apps/api/package.json
RUN pnpm install --frozen-lockfile

COPY packages/shared packages/shared
COPY apps/api apps/api
RUN pnpm --filter @lost-found/shared build && pnpm --filter @lost-found/api build \
    && mkdir -p /seed \
    && DATABASE_URL=file:/seed/lost-found.db pnpm --filter @lost-found/api exec prisma db push --skip-generate \
    && DATABASE_URL=file:/seed/lost-found.db node apps/api/dist/prisma/seed.js \
    && pnpm --filter @lost-found/api deploy --prod --no-optional --legacy /prod/api \
    && /app/apps/api/node_modules/.bin/prisma generate --schema /prod/api/prisma/schema.prisma

FROM node:22-alpine AS runner
WORKDIR /app
ENV NODE_ENV=production
RUN apk add --no-cache openssl && mkdir /data && chown node:node /data

COPY --from=builder --chown=node:node /prod/api ./
COPY --from=builder --chown=node:node /seed/lost-found.db /seed/lost-found.db

USER node
EXPOSE 4000
CMD ["sh", "-c", "if [ ! -f /data/lost-found.db ]; then cp /seed/lost-found.db /data/lost-found.db; fi; node dist/src/server.js"]
