import { PrismaClient } from "@prisma/client"

const globalForPrisma = global as unknown as { prisma: PrismaClient }

export const prisma = globalForPrisma.prisma || new PrismaClient()

// 别名导出，保持与代码中使用的名称兼容
export const db = prisma

if (process.env.NODE_ENV !== "production") globalForPrisma.prisma = prisma