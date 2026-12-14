// Dữ liệu MẪU để xem thử giao diện: npm run db:seed
// Ảnh lấy từ Unsplash (giấy phép Unsplash, dùng miễn phí). Tên, giá, mô tả đều là ví dụ:
// thay bằng sản phẩm thật trong trang admin trước khi chạy quảng cáo.
import "dotenv/config";
import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "../src/generated/prisma/client";

const db = new PrismaClient({
  adapter: new PrismaPg({ connectionString: process.env.DATABASE_URL }),
});

const img = (id: string) => `https://images.unsplash.com/photo-${id}?w=1000&q=80&auto=format&fit=crop`;

const KID_SIZES = ["S | 1-2 tuổi | 80-90cm", "M | 2-3 tuổi | 90-100cm", "L | 3-4 tuổi | 100-110cm", "XL | 4-5 tuổi | 110-120cm"];
const BABY_SIZES = ["3M | 0-3 tháng | 52-62cm", "6M | 3-6 tháng | 62-68cm", "9M | 6-9 tháng | 68-74cm", "12M | 9-12 tháng | 74-80cm"];

type Sample = {
  slug: string;
  name: string;
  category: string;
  tagline: string;
  highlights: string[];
  description: string;
  sizes: string[];
  image: string;
  costPrice: number;
  packages: { label: string; quantity: number; price: number; compareAtPrice?: number }[];
};

const samples: Sample[] = [
  {
    slug: "vay-tutu-ky-lan",
    name: "Váy tutu kỳ lân",
    category: "Bé gái",
    tagline: "Áo cotton in kỳ lân, chân váy voan ba lớp",
    highlights: ["Thân áo 100% cotton, thấm mồ hôi", "Chân váy voan 3 lớp, có lót cotton không cấn da", "Khoá kéo sau lưng, mặc vào cởi ra nhanh"],
    description:
      "Váy cho bé đi tiệc, đi chơi cuối tuần.\nGiặt tay hoặc cho vào túi giặt, không vắt mạnh phần voan.",
    sizes: KID_SIZES,
    image: img("1759313560255-0458c8f4e615"),
    costPrice: 95000,
    packages: [
      { label: "1 váy", quantity: 1, price: 219000, compareAtPrice: 289000 },
      { label: "Combo 2 váy", quantity: 2, price: 399000, compareAtPrice: 578000 },
    ],
  },
  {
    slug: "bo-ao-soc-quan-short",
    name: "Bộ áo sọc quần short",
    category: "Bé trai",
    tagline: "Áo thun sọc mảnh, quần short kaki lưng chun",
    highlights: ["Áo cotton co giãn 4 chiều", "Quần lưng chun, bé tự kéo lên được", "Màu bền, không phai sau nhiều lần giặt"],
    description: "Bộ mặc hằng ngày, đi học, đi chơi.\nGiặt máy chế độ nhẹ, lộn trái khi phơi.",
    sizes: KID_SIZES,
    image: img("1627639679690-db4d401aae84"),
    costPrice: 70000,
    packages: [
      { label: "1 bộ", quantity: 1, price: 169000, compareAtPrice: 219000 },
      { label: "Combo 3 bộ", quantity: 3, price: 459000, compareAtPrice: 657000 },
    ],
  },
  {
    slug: "vay-len-co-lo",
    name: "Váy len cổ lọ",
    category: "Bé gái",
    tagline: "Len tăm mềm, giữ ấm mà không ngứa",
    highlights: ["Len tăm pha cotton, không xù lông", "Cổ lọ gập đôi, giữ ấm cổ", "Dáng suông, bé chạy nhảy thoải mái"],
    description: "Hợp đi học, đi chơi những ngày se lạnh.\nGiặt tay nước lạnh, phơi ngang.",
    sizes: KID_SIZES,
    image: img("1613248948503-74857459cd73"),
    costPrice: 85000,
    packages: [
      { label: "1 váy", quantity: 1, price: 199000 },
      { label: "Combo 2 váy", quantity: 2, price: 369000, compareAtPrice: 398000 },
    ],
  },
  {
    slug: "bo-ni-co-mu-tap-di",
    name: "Bộ nỉ có mũ cho bé tập đi",
    category: "Sơ sinh",
    tagline: "Áo nỉ có mũ, quần short kẻ mềm",
    highlights: ["Nỉ bông mặt trong, êm da bé", "Khoá kéo có nắp che, không cọ cằm", "Quần cạp cao, che bụng khi bé bò"],
    description: "Bộ mặc ở nhà và đi dạo.\nGiặt máy túi giặt, không sấy nóng.",
    sizes: BABY_SIZES,
    image: img("1608093602519-ccd31f515f83"),
    costPrice: 80000,
    packages: [
      { label: "1 bộ", quantity: 1, price: 189000, compareAtPrice: 239000 },
      { label: "Combo 2 bộ", quantity: 2, price: 349000, compareAtPrice: 478000 },
    ],
  },
  {
    slug: "set-3-body-cotton",
    name: "Set 3 body cotton cộc tay",
    category: "Sơ sinh",
    tagline: "Body chéo vai, cúc bấm đáy thay tã nhanh",
    highlights: ["Cotton organic, không chất tẩy", "Cổ chéo vai, chui đầu dễ", "Cúc bấm ở đáy, thay tã không cần cởi hết"],
    description: "Set 3 chiếc màu trơn, mặc trong hoặc mặc riêng.\nGiặt riêng lần đầu.",
    sizes: BABY_SIZES,
    image: img("1622290319146-7b63df48a635"),
    costPrice: 60000,
    packages: [
      { label: "1 set (3 chiếc)", quantity: 1, price: 149000 },
      { label: "2 set (6 chiếc)", quantity: 2, price: 279000, compareAtPrice: 298000 },
    ],
  },
  {
    slug: "ao-phao-sieu-nhe",
    name: "Áo phao siêu nhẹ có mũ",
    category: "Bé gái",
    tagline: "Nhẹ như áo khoác gió, ấm như áo phao",
    highlights: ["Lớp ngoài chống gió, trượt nước nhẹ", "Gập gọn vào túi đi kèm", "Bo tay chun, gió không lùa vào"],
    description: "Áo khoác cho mùa đông miền Bắc và đi du lịch.\nGiặt tay, vỗ nhẹ cho bông phồng lại khi phơi.",
    sizes: KID_SIZES,
    image: img("1695263747144-a52aa3739d62"),
    costPrice: 150000,
    packages: [{ label: "1 áo", quantity: 1, price: 329000, compareAtPrice: 399000 }],
  },
  {
    slug: "bo-henley-quan-jean",
    name: "Bộ áo henley quần jean mềm",
    category: "Bé trai",
    tagline: "Áo henley ba cúc, jean cotton co giãn",
    highlights: ["Áo cotton slub thoáng mát", "Jean mềm, không cứng như jean người lớn", "Lưng chun có dây rút"],
    description: "Bộ đi chơi, đi tiệc nhẹ.\nGiặt máy chế độ nhẹ, lộn trái quần jean.",
    sizes: KID_SIZES,
    image: img("1603792273674-543a44863980"),
    costPrice: 100000,
    packages: [
      { label: "1 bộ", quantity: 1, price: 239000, compareAtPrice: 299000 },
      { label: "Combo 2 bộ", quantity: 2, price: 449000, compareAtPrice: 598000 },
    ],
  },
];

async function main() {
  for (const s of samples) {
    const data = {
      name: s.name,
      category: s.category,
      tagline: s.tagline,
      highlights: s.highlights,
      description: s.description,
      sizes: s.sizes,
      imageUrl: s.image,
      costPrice: s.costPrice,
    };
    const product = await db.product.upsert({
      where: { slug: s.slug },
      update: data,
      create: {
        slug: s.slug,
        ...data,
        packages: { create: s.packages.map((p, i) => ({ ...p, sortOrder: i })) },
        stockMoves: { create: { quantity: 50, unitCost: s.costPrice, reason: "IMPORT", note: "Tồn đầu kỳ (mẫu)" } },
      },
    });
    console.log("Đã tạo:", product.name, "-> /sp/" + product.slug);
  }
}

main()
  .catch((err) => {
    console.error(err);
    process.exit(1);
  })
  .finally(() => db.$disconnect());
