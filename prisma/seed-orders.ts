// Đơn hàng MẪU để xem thử trang admin (chạy SAU prisma/seed.ts).
//   Tạo:  npx tsx prisma/seed-orders.ts
//   Xoá:  npx tsx prisma/seed-orders.ts --xoa
// Mọi đơn mẫu có mã bắt đầu bằng "MAU" và khách có SĐT 09120009xx,
// nên lệnh xoá chỉ đụng tới dữ liệu mẫu. Nhớ xoá trước khi chạy quảng cáo thật.
import "dotenv/config";
import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "../src/generated/prisma/client";
import type { OrderStatus } from "../src/generated/prisma/enums";

const db = new PrismaClient({
  adapter: new PrismaPg({ connectionString: process.env.DATABASE_URL }),
});

const PREFIX = "MAU";
const PHONE_PREFIX = "09120009";
const NOTE = "Đơn mẫu – xoá trước khi bán thật";

const customers = [
  ["Nguyễn Thị Lan", "12 Ngõ 34 Nguyễn Trãi, Thanh Xuân, Hà Nội"],
  ["Trần Văn Tuấn", "56 Lê Lợi, Quận 1, TP.HCM"],
  ["Lê Thu Hoa", "8 Trần Phú, Hải Châu, Đà Nẵng"],
  ["Phạm Minh Anh", "102 Hùng Vương, TP. Huế"],
  ["Hoàng Thị Mai", "45 Nguyễn Văn Cừ, Long Biên, Hà Nội"],
  ["Vũ Đức Thắng", "23 Lạch Tray, Ngô Quyền, Hải Phòng"],
  ["Đặng Thu Trang", "7 Phan Đình Phùng, TP. Nam Định"],
  ["Ngô Hải Yến", "90 Cách Mạng Tháng 8, Quận 3, TP.HCM"],
  ["Bùi Thanh Hương", "15 Quang Trung, TP. Vinh, Nghệ An"],
  ["Đỗ Quốc Bảo", "31 Trần Hưng Đạo, TP. Thái Bình"],
];

const campaigns = ["sale12_video", "ky_lan_carousel", "do_dong_reels", "remarketing"];

// [khách, số ngày trước, giờ, trạng thái cuối, gói thứ mấy, số gói]
type Row = [number, number, number, OrderStatus, number, number];
const plan: Row[] = [
  [0, 0, 1, "NEW", 0, 1],
  [1, 0, 3, "NEW", 1, 1],
  [2, 0, 6, "NEW", 0, 1],
  [3, 1, 2, "CONFIRMED", 1, 1],
  [4, 1, 5, "CONFIRMED", 0, 2],
  [5, 2, 3, "SHIPPING", 0, 1],
  [6, 2, 8, "SHIPPING", 1, 1],
  [7, 3, 4, "DELIVERED", 1, 1],
  [8, 4, 2, "DELIVERED", 0, 1],
  [9, 5, 7, "PAID", 1, 1],
  [0, 6, 3, "PAID", 0, 1],
  [1, 7, 5, "PAID", 1, 1],
  [2, 8, 2, "RETURNED", 0, 1],
  [3, 9, 6, "PAID", 0, 2],
  [4, 10, 4, "CANCELLED", 0, 1],
  [5, 11, 3, "PAID", 1, 1],
  [6, 12, 5, "PAID", 0, 1],
  [7, 13, 2, "RETURNED", 1, 1],
];

const PATH: Record<OrderStatus, OrderStatus[]> = {
  NEW: ["NEW"],
  CONFIRMED: ["NEW", "CONFIRMED"],
  SHIPPING: ["NEW", "CONFIRMED", "SHIPPING"],
  DELIVERED: ["NEW", "CONFIRMED", "SHIPPING", "DELIVERED"],
  PAID: ["NEW", "CONFIRMED", "SHIPPING", "DELIVERED", "PAID"],
  RETURNED: ["NEW", "CONFIRMED", "SHIPPING", "RETURNED"],
  CANCELLED: ["NEW", "CANCELLED"],
};

async function remove() {
  const orders = await db.order.findMany({ where: { code: { startsWith: PREFIX } }, select: { id: true } });
  const ids = orders.map((o) => o.id);
  const moves = await db.stockMove.deleteMany({ where: { orderId: { in: ids } } });
  const del = await db.order.deleteMany({ where: { id: { in: ids } } });
  const cus = await db.customer.deleteMany({ where: { phone: { startsWith: PHONE_PREFIX }, orders: { none: {} } } });
  console.log(`Đã xoá ${del.count} đơn mẫu, ${moves.count} dòng kho, ${cus.count} khách mẫu.`);
}

async function create() {
  const existing = await db.order.count({ where: { code: { startsWith: PREFIX } } });
  if (existing > 0) {
    console.log(`Đã có ${existing} đơn mẫu, không tạo thêm. Muốn tạo lại thì chạy --xoa trước.`);
    return;
  }
  const products = await db.product.findMany({
    where: { isActive: true },
    include: { packages: { where: { isActive: true }, orderBy: { sortOrder: "asc" } } },
    orderBy: { createdAt: "asc" },
  });
  if (products.length === 0) throw new Error("Chưa có sản phẩm. Chạy prisma/seed.ts trước.");

  for (const [i, [c, daysAgo, hoursAgo, status, pkgIdx, qty]] of plan.entries()) {
    const product = products[i % products.length];
    const pkg = product.packages[Math.min(pkgIdx, product.packages.length - 1)];
    const size = product.sizes[i % Math.max(product.sizes.length, 1)]?.split("|")[0].trim();
    const [name, address] = customers[c];
    const phone = PHONE_PREFIX + String(c).padStart(2, "0");
    const customer = await db.customer.upsert({
      where: { phone },
      create: { phone, name, address, note: NOTE },
      update: {},
    });

    const created = new Date(Date.now() - (daysAgo * 24 + hoursAgo) * 3600_000);
    const at = (step: number) => new Date(created.getTime() + step * 5 * 3600_000);
    const steps = PATH[status];
    const subtotal = pkg.price * qty;
    const shipped = steps.includes("SHIPPING");

    const order = await db.order.create({
      data: {
        code: `${PREFIX}${String(i + 1).padStart(3, "0")}`,
        customerId: customer.id,
        status,
        shipName: name,
        shipPhone: phone,
        shipAddress: address,
        note: NOTE,
        subtotal,
        shippingFee: shipped ? 30000 : 0,
        codAmount: subtotal,
        carrier: shipped ? "GHTK" : null,
        trackingNo: shipped ? `S${1000000 + i * 7919}` : null,
        utmSource: "facebook",
        utmMedium: "paid",
        utmCampaign: campaigns[i % campaigns.length],
        createdAt: created,
        confirmedAt: steps.includes("CONFIRMED") ? at(1) : null,
        deliveredAt: steps.includes("DELIVERED") ? at(3) : null,
        paidAt: steps.includes("PAID") ? at(4) : null,
        items: {
          create: {
            productId: product.id,
            packageId: pkg.id,
            label: `${product.name} – ${pkg.label}${size ? ` – size ${size}` : ""}`,
            variant: size || null,
            quantity: pkg.quantity * qty,
            price: subtotal,
            unitCost: product.costPrice,
          },
        },
        history: {
          create: steps.map((to, s) => ({
            from: s === 0 ? null : steps[s - 1],
            to,
            note: s === 0 ? "Khách đặt qua landing (mẫu)" : undefined,
            createdAt: at(s),
          })),
        },
      },
    });

    // kho: trừ khi gửi, cộng lại khi hoàn (giống changeOrderStatus)
    const units = pkg.quantity * qty;
    if (shipped) {
      await db.stockMove.create({
        data: { productId: product.id, quantity: -units, reason: "SHIP", orderId: order.id, createdAt: at(2) },
      });
    }
    if (status === "RETURNED") {
      await db.stockMove.create({
        data: { productId: product.id, quantity: units, reason: "RETURN", orderId: order.id, createdAt: at(3) },
      });
    }
    console.log("Đã tạo", order.code, status, name);
  }
}

(process.argv.includes("--xoa") ? remove() : create())
  .catch((err) => {
    console.error(err);
    process.exit(1);
  })
  .finally(() => db.$disconnect());
