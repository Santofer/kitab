# ── Stage 1: Install dependencies ──
FROM node:22-alpine AS deps
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci

# ── Stage 2: Build ──
FROM node:22-alpine AS builder
WORKDIR /app
COPY --from=deps /app/node_modules ./node_modules
COPY . .

# Generate Prisma client (outputs to src/generated/prisma)
RUN npx prisma generate

# Build Next.js (standalone)
RUN npm run build

# ── Stage 3: Production runner ──
FROM node:22-alpine AS runner
WORKDIR /app

ENV NODE_ENV=production
ENV NEXT_TELEMETRY_DISABLED=1

# Install su-exec for privilege drop in entrypoint
RUN apk add --no-cache su-exec

# Create non-root user
RUN addgroup --system --gid 1001 nodejs \
 && adduser --system --uid 1001 nextjs

# Copy built standalone app (includes all needed node_modules)
COPY --from=builder /app/public ./public
COPY --from=builder /app/.next/standalone ./
COPY --from=builder /app/.next/static ./.next/static

# Prisma schema + seed for runtime init
COPY --from=builder /app/prisma ./prisma
COPY --from=builder /app/prisma.config.ts ./prisma.config.ts
COPY --from=builder /app/src/generated ./src/generated
COPY --from=builder /app/package.json ./package.json

# Copy full node_modules for prisma CLI + tsx seed at runtime
# (standalone only includes what Next.js needs, not prisma CLI)
COPY --from=builder /app/node_modules ./node_modules

# Migration scripts
COPY --from=builder /app/scripts ./scripts

# Entrypoint script
COPY docker-entrypoint.sh /app/docker-entrypoint.sh

# Create data & uploads dirs, fix ownership
RUN mkdir -p /app/data /app/public/uploads \
 && chmod +x /app/docker-entrypoint.sh \
 && chown -R nextjs:nodejs /app

# Entrypoint runs as root to fix volume permissions, then drops to nextjs
EXPOSE 3000

ENV PORT=3000
ENV HOSTNAME="0.0.0.0"

ENTRYPOINT ["/app/docker-entrypoint.sh"]
CMD ["node", "server.js"]
