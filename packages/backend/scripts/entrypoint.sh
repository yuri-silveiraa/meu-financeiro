#!/bin/sh
set -e

echo "Executando Prisma Migrate Deploy..."
if ! OUTPUT=$(npx prisma migrate deploy --schema=prisma/schema.prisma 2>&1); then
  echo "$OUTPUT"
  if echo "$OUTPUT" | grep -q "P3005"; then
    echo "Banco existente detectado sem histórico do Prisma Migrate (P3005). Aplicando baseline da migração inicial..."
    npx prisma migrate resolve --applied 20261203000000_init --schema=prisma/schema.prisma
    npx prisma migrate deploy --schema=prisma/schema.prisma
  else
    exit 1
  fi
else
  echo "$OUTPUT"
fi

echo "Iniciando servidor backend..."
exec node dist/index.js
