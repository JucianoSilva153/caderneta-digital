#!/bin/sh
# Arranque da imagem de produção: migrações, primeiro administrador e API.
set -e
npx prisma migrate deploy --config prisma7.config.ts
node dist/prisma/seed.js
exec node dist/src/main.js
