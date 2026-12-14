import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "@/generated/prisma/client";

// Giữ 1 kết nối duy nhất khi dev (hot reload tạo lại module liên tục)
const globalForPrisma = globalThis as unknown as { prisma?: PrismaClient };

function createClient() {
  const adapter = new PrismaPg({
    // Trên Vercel/Netlify dùng chuỗi kết nối "pooled" của Neon (có -pooler trong host)
    connectionString: process.env.DATABASE_URL,
    // serverless: mỗi instance chỉ giữ ít kết nối để không làm cạn database
    max: Number(process.env.DB_POOL_MAX) || 5,
  });
  return new PrismaClient({ adapter });
}

export const db = globalForPrisma.prisma ?? createClient();

if (process.env.NODE_ENV !== "production") globalForPrisma.prisma = db;
