# Production multi-stage Dockerfile for Local Connect API
FROM node:22-alpine AS runner

WORKDIR /app

RUN apk add --no-cache curl

# Copy monorepo package manifests
COPY package.json package-lock.json tsconfig.base.json ./
COPY packages/types/package.json ./packages/types/
COPY packages/database/package.json ./packages/database/
COPY apps/api/package.json ./apps/api/

# Install production dependencies only
RUN npm ci --omit=dev

# Copy pre-compiled JavaScript dist and PostGIS migration SQL files
COPY packages/types/dist ./packages/types/dist
COPY packages/database/dist ./packages/database/dist
COPY packages/database/migrations ./packages/database/migrations
COPY apps/api/dist ./apps/api/dist

ENV NODE_ENV=production
ENV PORT=3000
ENV HOST=0.0.0.0

EXPOSE 3000

HEALTHCHECK --interval=15s --timeout=5s --start-period=5s --retries=3 \
  CMD curl -f http://localhost:3000/health || exit 1

CMD ["node", "apps/api/dist/server.js"]
