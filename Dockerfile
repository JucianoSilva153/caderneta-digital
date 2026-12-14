# syntax=docker/dockerfile:1

# O workflow de CI/CD só conhece dois alvos deste ficheiro:
#   - "test": corre as verificações e falha se algo estiver mal
#   - o último estágio: imagem final, a escutar na 8080

# ── Site (React) ───────────────────────────────────────────────────────
# Caminhos relativos: o mesmo site funciona na raiz ou em /02-caderneta/.
FROM node:24-alpine AS web
WORKDIR /web
COPY frontend/package.json frontend/package-lock.json ./
RUN npm ci --no-audit --no-fund
COPY frontend/ ./
ENV VITE_API_URL=./api
RUN npm run build -- --base=./

# ── API (NestJS) ───────────────────────────────────────────────────────
FROM node:24-alpine AS api
WORKDIR /app
COPY backend/package.json backend/package-lock.json ./
RUN npm ci --no-audit --no-fund
COPY backend/ ./
RUN npx prisma generate --config prisma7.config.ts && npm run build

# ── Alvo "test" ────────────────────────────────────────────────────────
# Parte da imagem do PostgreSQL, na mesma versão da produção. Numa base vazia, aplica as
# migrações, confirma que coincidem com o schema.prisma e corre os testes de ponta a ponta.
FROM postgres:16-alpine AS test
RUN apk add --no-cache libstdc++
COPY --from=api /usr/local/bin/node /usr/local/bin/node
COPY --from=api /usr/local/lib/node_modules /usr/local/lib/node_modules
RUN ln -s ../lib/node_modules/npm/bin/npm-cli.js /usr/local/bin/npm \
    && ln -s ../lib/node_modules/npm/bin/npx-cli.js /usr/local/bin/npx
WORKDIR /app
COPY --from=api /app ./
ENV DATABASE_URL=postgresql://postgres@127.0.0.1:5432/postgres?schema=public \
    JWT_SECRET=apenas-para-os-testes-nesta-imagem
RUN npm test
RUN su postgres -c "initdb -A trust -D /tmp/pg >/dev/null && pg_ctl -w -D /tmp/pg -l /tmp/pg.log start" \
    && npx prisma migrate deploy --config prisma7.config.ts \
    && npx prisma migrate diff --exit-code --from-config-datasource --to-schema prisma/schema.prisma --config prisma7.config.ts \
    && npm run test:e2e
COPY --from=web /web/dist/index.html /web-ok

# ── Dependências de produção ───────────────────────────────────────────
FROM node:24-alpine AS deps
WORKDIR /app
COPY backend/package.json backend/package-lock.json ./
RUN npm ci --omit=dev --no-audit --no-fund

# ── Imagem final ───────────────────────────────────────────────────────
FROM node:24-alpine AS final
WORKDIR /app
COPY --from=deps /app/node_modules ./node_modules
COPY --from=api /app/dist ./dist
COPY backend/package.json backend/prisma7.config.ts backend/docker-entrypoint.sh ./
COPY backend/prisma ./prisma
COPY --from=web /web/dist ./public
ENV NODE_ENV=production \
    PORT=8080 \
    STATIC_DIR=/app/public \
    CHECKPOINT_DISABLE=1 \
    NPM_CONFIG_UPDATE_NOTIFIER=false
USER node
EXPOSE 8080
HEALTHCHECK --interval=10s --timeout=5s --start-period=40s --retries=3 \
    CMD wget -q -O /dev/null http://127.0.0.1:8080/api/health || exit 1
CMD ["sh", "docker-entrypoint.sh"]
