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
# The address of the site, for link previews and search engines
ARG SITE_URL
RUN DOCKER=1 SITE_URL="$SITE_URL" npm run build
# These pages know nothing of the database. So old, each of them is made anew before the first visitor sees it.
RUN find .next/standalone/.next/server/app -type f -exec touch -d 2001-01-01 {} +

# For the database: migrations, backups and restores, see deploy/clipbomber. pg_dump has the same version as the database.
FROM postgres:16-trixie@sha256:8c56a5f8982cf54400049fdfa1887ac6c3894f9a3c2e1c96646a69a7b9751084 AS tools
WORKDIR /app
ENV NODE_ENV=production
COPY --from=base /usr/local/bin/node /usr/local/bin/node
# Of all packages, these scripts need only "pg" and what it asks for itself
COPY --from=build /app/.next/standalone/node_modules ./node_modules
COPY migrations ./migrations
COPY scripts ./scripts
USER 1000:1000
ENTRYPOINT []
CMD ["node", "scripts/migrate.mjs"]

FROM base AS app
# The proxy in front keeps its connections for a minute, so this server has to keep them longer
ENV NODE_ENV=production PORT=3000 HOSTNAME=0.0.0.0 UPLOADS_DIR=/data/uploads OWN_SERVER=1 KEEP_ALIVE_TIMEOUT=75000
# What the server needs and nothing else. It belongs to root, so the app cannot change its own code.
COPY --from=build /app/.next/standalone ./
COPY --from=build /app/.next/static ./.next/static
COPY --from=build /app/public ./public
COPY scripts/start.mjs ./start.mjs
# Only here the app may write: uploads, and two folders of Next.js with the pages that were made anew after publishing
RUN mkdir -p /data/uploads .next/cache .next/server/route-cache && chown -R node:node /data .next/cache .next/server/route-cache
VOLUME /data
USER node
EXPOSE 3000
HEALTHCHECK --interval=30s --timeout=5s --start-period=90s --start-interval=1s --retries=3 \
  CMD ["node", "-e", "fetch('http://127.0.0.1:3000/api/health').then((r) => process.exit(r.ok ? 0 : 1), () => process.exit(1))"]
CMD ["node", "start.mjs"]
