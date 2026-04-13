#!/bin/sh

DB_PATH="/app/data/kitab.db"

# Fix ownership of volume-mounted directories (runs as root)
chown -R nextjs:nodejs /app/data 2>/dev/null || true
chown -R nextjs:nodejs /app/public/uploads 2>/dev/null || true

# Run DB migrations as nextjs user
if [ ! -f "$DB_PATH" ]; then
  echo "First run — initializing database..."
  su-exec nextjs touch "$DB_PATH"
  su-exec nextjs npx prisma db push 2>&1
  if [ $? -ne 0 ]; then
    echo "CRITICAL: Initial db push failed!"
    exit 1
  fi
  echo "Running seed..."
  su-exec nextjs npx tsx prisma/seed.ts 2>&1 || echo "WARNING: seed failed (non-fatal)"
  echo "Database ready"
else
  echo "Applying schema updates..."
  su-exec nextjs npx prisma db push 2>&1
  if [ $? -ne 0 ]; then
    echo "WARNING: db push failed, trying with --accept-data-loss..."
    su-exec nextjs npx prisma db push --accept-data-loss 2>&1 || echo "CRITICAL: db push failed!"
  fi
  echo "Schema up to date"
fi

# Drop to nextjs user for the main process
exec su-exec nextjs "$@"
