import { notFound } from "next/navigation";
import { Suspense } from "react";
import { OrderForm } from "@/components/order-form";
import { getProductBySlug } from "@/lib/catalog";
import { formatVnd } from "@/lib/format";

/**
 * Landing 1 sản phẩm — link đặt trong quảng cáo FB/IG, kèm UTM, ví dụ:
 * /sp/ten-san-pham?utm_source=facebook&utm_campaign=sale12&utm_content=video_a
 */
export default function ProductPage({ params }: PageProps<"/sp/[slug]">) {
  return (
    <Suspense fallback={<div className="mx-auto max-w-5xl px-4 py-10 text-zinc-500">Đang tải...</div>}>
      <ProductLanding params={params} />
    </Suspense>
  );
}

async function ProductLanding({ params }: { params: PageProps<"/sp/[slug]">["params"] }) {
  const { slug } = await params;
  const product = await getProductBySlug(slug);
  if (!product) notFound();

  const cheapest = product.packages[0];

  return (
    <div className="mx-auto grid max-w-5xl gap-8 px-4 py-8 md:grid-cols-2">
      <section>
        {product.imageUrl ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={product.imageUrl} alt={product.name} className="w-full rounded-2xl object-cover" />
        ) : (
          <div className="aspect-square rounded-2xl bg-zinc-100" />
        )}
        <h1 className="mt-6 text-3xl font-bold">{product.name}</h1>
        {cheapest && (
          <p className="mt-2 text-2xl font-bold text-brand">Chỉ từ {formatVnd(cheapest.price)}</p>
        )}
        <ul className="mt-4 space-y-1 text-sm text-zinc-700">
          <li>✅ Miễn phí giao hàng toàn quốc</li>
          <li>✅ Được kiểm tra hàng trước khi thanh toán</li>
          <li>✅ Đổi trả nếu lỗi từ nhà sản xuất</li>
        </ul>
        {product.description && (
          <div className="mt-6 whitespace-pre-line leading-relaxed text-zinc-800">{product.description}</div>
        )}
      </section>

      <section className="md:sticky md:top-4 md:self-start">
        {product.packages.length > 0 ? (
          <OrderForm
            productName={product.name}
            packages={product.packages.map((p) => ({ id: p.id, label: p.label, price: p.price }))}
          />
        ) : (
          <p className="rounded-xl border p-6 text-center text-zinc-500">Sản phẩm tạm hết hàng</p>
        )}
      </section>

      {/* nút đặt hàng dính đáy màn hình trên điện thoại */}
      <a
        href="#dat-hang"
        className="fixed inset-x-4 bottom-4 z-10 rounded-xl bg-brand py-3 text-center font-bold uppercase text-white shadow-lg md:hidden"
      >
        Đặt hàng ngay
      </a>
    </div>
  );
}
