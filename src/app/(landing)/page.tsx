import Link from "next/link";
import { connection } from "next/server";
import { Suspense } from "react";
import { getActiveProducts } from "@/lib/catalog";
import { formatVnd } from "@/lib/format";

export default function HomePage() {
  return (
    <div className="mx-auto max-w-5xl px-4 py-10">
      <h1 className="mb-2 text-3xl font-bold">Sản phẩm</h1>
      <p className="mb-8 text-zinc-600">Giao hàng toàn quốc · Nhận hàng mới trả tiền</p>
      <Suspense fallback={<p className="text-zinc-500">Đang tải...</p>}>
        <ProductGrid />
      </Suspense>
    </div>
  );
}

async function ProductGrid() {
  await connection(); // đọc database lúc có khách vào, không đọc lúc build
  const products = await getActiveProducts();

  if (products.length === 0) {
    return <p className="text-zinc-500">Chưa có sản phẩm. Vào trang admin để thêm.</p>;
  }

  return (
    <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
      {products.map((p) => {
        const from = p.packages[0]?.price;
        return (
          <Link
            key={p.id}
            href={`/sp/${p.slug}`}
            className="overflow-hidden rounded-xl border bg-white transition hover:shadow-md"
          >
            {p.imageUrl ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={p.imageUrl} alt={p.name} className="aspect-square w-full object-cover" />
            ) : (
              <div className="aspect-square bg-zinc-100" />
            )}
            <div className="p-4">
              <p className="font-semibold">{p.name}</p>
              {from != null && <p className="mt-1 font-bold text-brand">Chỉ từ {formatVnd(from)}</p>}
            </div>
          </Link>
        );
      })}
    </div>
  );
}
