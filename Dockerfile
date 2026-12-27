# syntax=docker/dockerfile:1
# The website outside of Vercel. `docker compose up --build` runs it with a database, see compose.yaml.
FROM node:22.24.0-trixie-slim@sha256:45721e27b64d8e502e2f73c1662ecc4ec1e21da6c750402cbff7b508b4e42298 AS base
WORKDIR /app
ENV NEXT_TELEMETRY_DISABLED=1

FROM base AS packages
COPY package.json package-lock.json ./
# No script of a package runs here. The ones that need a program for this system bring it along.
RUN npm ci --ignore-scripts

FROM packages AS build
COPY . .
RUN DOCKER=1 npm run build

# Only for the start of a new version: the tables, and the role that the app uses
FROM base AS migrate
ENV NODE_ENV=production
COPY package.json package-lock.json ./
RUN npm ci --ignore-scripts --omit=dev && npm cache clean --force
COPY migrations ./migrations
COPY scripts ./scripts
USER node
CMD ["node", "scripts/migrate.mjs"]

FROM base AS app
ENV NODE_ENV=production PORT=3000 HOSTNAME=0.0.0.0 UPLOADS_DIR=/data/uploads
# What the server needs and nothing else. It belongs to root, so the app cannot change its own code.
COPY --from=build /app/.next/standalone ./
COPY --from=build /app/.next/static ./.next/static
COPY --from=build /app/public ./public
# Only here the app may write: uploads, and two folders of Next.js with the pages that were made anew after publishing
RUN mkdir -p /data/uploads .next/cache .next/server/route-cache && chown -R node:node /data .next/cache .next/server/route-cache
VOLUME /data
USER node
EXPOSE 3000
HEALTHCHECK --interval=30s --timeout=5s --start-period=15s --retries=3 \
  CMD ["node", "-e", "fetch('http://127.0.0.1:3000/api/health').then((r) => process.exit(r.ok ? 0 : 1), () => process.exit(1))"]
CMD ["node", "server.js"]
