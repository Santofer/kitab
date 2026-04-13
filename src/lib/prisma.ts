import { PrismaClient } from "@/generated/prisma/client"
import { PrismaLibSql } from "@prisma/adapter-libsql"

const globalForPrisma = globalThis as unknown as {
  prisma: PrismaClient | undefined
  pragmaApplied?: boolean
}

function createPrismaClient() {
  const url = process.env.DATABASE_URL || "file:./dev.db"

  const adapter = new PrismaLibSql({
    url,
  })

  return new PrismaClient({
    adapter,
    log: process.env.NODE_ENV === "development" ? ["query"] : [],
  })
}

export const prisma = globalForPrisma.prisma ?? createPrismaClient()

// Apply SQLite performance PRAGMAs (busy_timeout + WAL mode)
if (!globalForPrisma.pragmaApplied) {
  globalForPrisma.pragmaApplied = true
  Promise.all([
    prisma.$executeRawUnsafe("PRAGMA busy_timeout = 5000").catch(() => {}),
    prisma.$executeRawUnsafe("PRAGMA journal_mode = WAL").catch(() => {}),
  ]).catch(() => {})
}

if (process.env.NODE_ENV !== "production") globalForPrisma.prisma = prisma
