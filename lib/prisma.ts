import { Prisma, PrismaClient } from "@prisma/client"

const globalForPrisma = globalThis as unknown as { prisma: PrismaClient }

const logLevels: Prisma.LogLevel[] = (() => {
    const enabled = process.env.PRISMA_LOG_QUERIES === "true"
    if (enabled) return ["query", "warn", "error"]
    return ["warn", "error"]
})()

export const prisma = globalForPrisma.prisma || new PrismaClient({
    log: logLevels,
    datasources: {
        db: {
            url: process.env.DATABASE_URL,
        },
    },
})

if (process.env.NODE_ENV !== "production") globalForPrisma.prisma = prisma
