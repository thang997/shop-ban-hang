// Dữ liệu mẫu để chạy thử: npm run db:seed
import "dotenv/config";
import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "../src/generated/prisma/client";

const db = new PrismaClient({
  adapter: new PrismaPg({ connectionString: process.env.DATABASE_URL }),
});

async function main() {
  const product = await db.product.upsert({
    where: { slug: "san-pham-mau" },
    update: {},
    create: {
      slug: "san-pham-mau",
      name: "Sản phẩm mẫu",
      description: "Mô tả sản phẩm mẫu.\nSửa hoặc ẩn sản phẩm này trong trang admin.",
      costPrice: 120000,
      packages: {
        create: [
          { label: "1 hộp", quantity: 1, price: 299000, sortOrder: 0 },
          { label: "Combo 2 hộp (tiết kiệm 49k)", quantity: 2, price: 549000, sortOrder: 1 },
        ],
      },
      stockMoves: { create: { quantity: 100, unitCost: 120000, reason: "IMPORT", note: "Tồn đầu kỳ (mẫu)" } },
    },
  });
  console.log("Đã tạo:", product.name, "-> /sp/" + product.slug);
}

main()
  .catch((err) => {
    console.error(err);
    process.exit(1);
  })
  .finally(() => db.$disconnect());
