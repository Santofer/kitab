#!/bin/sh
echo "=== Kitab Deploy ==="

echo "Stopping containers..."
docker compose down

echo "Cleaning Docker cache..."
docker system prune -f
docker image prune -a -f --filter "label!=keep"

echo "Building fresh image..."
docker compose build --no-cache

echo "Starting..."
docker compose up -d

echo "Waiting for startup..."
sleep 10
docker compose logs --tail=20

echo "=== Deploy complete ==="
