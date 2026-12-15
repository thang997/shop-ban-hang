import { Check } from "lucide-react";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { HangTag } from "@/components/landing/hang-tag";
import { LeadForm } from "@/components/landing/lead-form";
import { PromiseMarquee, PromiseRow } from "@/components/landing/promise-strip";
import { StickyOrderBar } from "@/components/landing/sticky-order-bar";
import { WovenLabel } from "@/components/landing/woven-label";
import { OrderForm } from "@/components/order-form";
import { getDeliveredCount, getProductBySlug } from "@/lib/catalog";
import { formatVnd } from "@/lib/format";
import { parseSizes, SOLD_DISPLAY_MIN } from "@/lib/product-display";

/**
 * Landing 1 sản phẩm — link đặt trong quảng cáo FB/IG, kèm UTM, ví dụ:
 * /sp/ten-san-pham?utm_source=facebook&utm_campaign=sale12&utm_content=video_a
 */
export default function ProductPage({ params }: PageProps<"/sp/[slug]">) {
  return (
    <Suspense fallback={<div className="mx-auto aspect-product max-w-md animate-pulse rounded-hero bg-ink/5 m-4" />}>
      <ProductLanding params={params} />
    </Suspense>
  );
}

async function ProductLanding({ params }: { params: PageProps<"/sp/[slug]">["params"] }) {
  const { slug } = await params;
  const product = await getProductBySlug(slug);
  if (!product) notFound();

  const [delivered] = await Promise.all([getDeliveredCount(product.id)]);
  const cheapest = product.packages[0];
  const sizes = parseSizes(product.sizes);
  const multi = product.packages.length > 1;

  return (
    <div className="pb-28 md:pb-16">
      <div className="mx-auto grid max-w-6xl grid-cols-[minmax(0,1fr)] gap-x-12 px-4 pt-4 md:grid-cols-[minmax(0,1.1fr)_minmax(0,1fr)] md:pt-10">
        {/* ảnh + tên */}
        <section className="md:col-start-1 md:row-start-1">
          <figure className="relative">
            <div className="aspect-product overflow-hidden rounded-hero bg-sun-soft">
              {product.imageUrl && (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={product.imageUrl}
                  alt={product.name}
                  fetchPriority="high"
                  className="size-full object-cover"
                />
              )}
            </div>
            {product.category && <WovenLabel className="absolute top-4 left-4">{product.category}</WovenLabel>}
            {cheapest && (
              <HangTag
                swing
                price={cheapest.price}
                compareAt={cheapest.compareAtPrice}
                prefix={multi ? "chỉ từ" : undefined}
                className="top-8 right-5"
              />
            )}
          </figure>

          <h1 className="mt-6 font-display text-display-sm leading-[0.98] font-bold tracking-[-0.02em] text-balance md:text-6xl">
            {product.name}
          </h1>
          {product.tagline && <p className="mt-2 text-lg text-ink-soft">{product.tagline}</p>}
          {delivered >= SOLD_DISPLAY_MIN && (
            <p className="mt-3 inline-flex rounded-full bg-white px-3 py-1 text-sm font-semibold text-cobalt">
              Đã giao {new Intl.NumberFormat("vi-VN").format(delivered)} sản phẩm
            </p>
          )}

          {product.highlights.length > 0 && (
            <ul className="mt-5 space-y-2.5">
              {product.highlights.map((h) => (
                <li key={h} className="flex gap-3 text-base leading-snug">
                  <span className="mt-0.5 grid size-5 shrink-0 place-items-center rounded-full bg-cobalt text-white">
                    <Check aria-hidden className="size-3.5" strokeWidth={3} />
                  </span>
                  {h}
                </li>
              ))}
            </ul>
          )}
        </section>

        <div className="-mx-4 mt-8 md:hidden">
          <PromiseMarquee />
        </div>

        {/* form đặt hàng — cột phải, dính khi cuộn trên máy tính */}
        <section className="mt-8 md:col-start-2 md:row-span-2 md:row-start-1 md:mt-0 md:self-start md:sticky md:top-20">
          {product.packages.length > 0 ? (
            <OrderForm
              productName={product.name}
              sizes={sizes}
              packages={product.packages.map((p) => ({
                id: p.id,
                label: p.label,
                price: p.price,
                compareAtPrice: p.compareAtPrice,
              }))}
            />
          ) : (
            <p className="rounded-3xl bg-white p-8 text-center text-ink-soft">
              Mẫu này tạm hết hàng. Gọi hotline để được báo khi có lại.
            </p>
          )}
        </section>

        {/* chi tiết + bảng size */}
        <section className="mt-12 md:col-start-1 md:row-start-2" aria-labelledby="chi-tiet">
          {sizes.length > 0 && (
            <>
              <h2 id="chi-tiet" className="font-display text-2xl font-bold">
                Bảng size
              </h2>
              <p className="mt-1 text-sm text-ink-soft">Bé ở giữa hai size thì chọn size lớn hơn.</p>
              <table className="mt-4 w-full overflow-hidden rounded-2xl bg-white text-left text-sm tabular-nums">
                <thead className="bg-sun-soft text-ink">
                  <tr>
                    <th className="px-4 py-2.5 font-semibold">Size</th>
                    <th className="px-4 py-2.5 font-semibold">Tuổi</th>
                    <th className="px-4 py-2.5 font-semibold">Chiều cao</th>
                  </tr>
                </thead>
                <tbody>
                  {sizes.map((s) => (
                    <tr key={s.code} className="border-t border-ink/8">
                      <td className="px-4 py-2.5 font-display text-base font-bold text-cobalt">{s.code}</td>
                      <td className="px-4 py-2.5">{s.age}</td>
                      <td className="px-4 py-2.5">{s.height}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </>
          )}
          <LeadForm productId={product.id} className="mt-6" />
          {product.description && (
            <>
              <h2 className="mt-10 font-display text-2xl font-bold">Chi tiết sản phẩm</h2>
              <div className="mt-3 max-w-[65ch] leading-relaxed whitespace-pre-line text-ink/85">{product.description}</div>
            </>
          )}
          <PromiseRow className="mt-10" />
        </section>
      </div>

      {cheapest && (
        <StickyOrderBar priceText={formatVnd(cheapest.price)} note={multi ? "Chỉ từ" : undefined} />
      )}
    </div>
  );
}
