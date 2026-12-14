import "dotenv/config";
import { defineConfig } from "prisma/config";

export default defineConfig({
  schema: "prisma/schema.prisma",
  migrations: {
    path: "prisma/migrations",
    seed: "tsx prisma/seed.ts",
  },
  datasource: {
    // Migration cần kết nối trực tiếp (không qua pooler).
    // - Tự khai:                      DIRECT_URL (chuỗi không có "-pooler")
    // - Cài Neon qua Vercel Marketplace: Neon tự gắn DATABASE_URL_UNPOOLED
    // - Dev trên máy:                 chỉ cần DATABASE_URL
    url:
      process.env["DIRECT_URL"] ||
      process.env["DATABASE_URL_UNPOOLED"] ||
      process.env["DATABASE_URL"],
  },
});
