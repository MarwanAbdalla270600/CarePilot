#!/bin/sh
set -e

echo "Running database migrations..."
bun run migrate

echo "Seeding database (idempotent, no-op if data already exists)..."
bun run seed

echo "Starting server..."
exec bun run start
