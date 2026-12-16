import { Check, ChevronDown } from "lucide-react";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { HangTag } from "@/components/landing/hang-tag";
import { LeadForm } from "@/components/landing/lead-form";
import { PromiseRow } from "@/components/landing/promise-strip";
import { StickyOrderBar } from "@/components/landing/sticky-order-bar";
import { WovenLabel } from "@/components/landing/woven-label";
import { OrderForm } from "@/components/order-form";
import { getDeliveredCount, getProductBySlug } from "@/lib/catalog";
import { formatVnd } from "@/lib/format";
import {
  FAQ,
  ORDER_STEPS,
  parseSizes,
  savingPercent,
  SOLD_DISPLAY_MIN,
} from "@/lib/product-display";

const shopName = process.env.NEXT_PUBLIC_SHOP_NAME || "Cửa hàng";

/** Tiêu đề, mô tả và ảnh xem trước khi chia sẻ link sản phẩm lên Facebook / Zalo */
export async function generateMetadata({
  params,
}: PageProps<"/sp/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const product = await getProductBySlug(slug);
  if (!product) return { title: shopName };
  const cheapest = product.packages[0];
  const price = cheapest ? ` – chỉ từ ${formatVnd(cheapest.price)}` : "";
  const description = `${product.tagline ? `${product.tagline}. ` : ""}Xem hàng rồi mới trả tiền, đặt trong một phút.`;
  const title = `${product.name}${price}`;
  return {
    title: `${title} | ${shopName}`,
    description,
    alternates: { canonical: `/sp/${product.slug}` },
    openGraph: {
      title,
      description,
      type: "website",
      siteName: shopName,
      locale: "vi_VN",
      images: product.imageUrl
        ? [{ url: product.imageUrl, alt: product.name }]
        : undefined,
    },
  };
}

/**
 * Landing 1 sản phẩm — link đặt trong quảng cáo FB/IG, kèm UTM, ví dụ:
 * /sp/ten-san-pham?utm_source=facebook&utm_campaign=sale12&utm_content=video_a
 */
export default function ProductPage({ params }: PageProps<"/sp/[slug]">) {
  return (
    <Suspense
      fallback={
        <div className="m-4 mx-auto aspect-square max-w-md animate-pulse rounded-hero bg-ink/5" />
      }
    >
      <ProductLanding params={params} />
    </Suspense>
  );
}

async function ProductLanding({
  params,
}: {
  params: PageProps<"/sp/[slug]">["params"];
}) {
  const { slug } = await params;
  const product = await getProductBySlug(slug);
  if (!product) notFound();

  const delivered = await getDeliveredCount(product.id);
  const cheapest = product.packages[0];
  const sizes = parseSizes(product.sizes);
  const multi = product.packages.length > 1;
  const saving = cheapest
    ? savingPercent(cheapest.price, cheapest.compareAtPrice)
    : null;

  return (
    <div className="pb-28 lg:pb-0">
      <div className="mx-auto grid max-w-xl grid-cols-[minmax(0,1fr)] lg:max-w-6xl gap-x-12 px-4 pt-4 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,1fr)] lg:pt-10">
        {/* đầu trang: ảnh, tên, giá, nút đặt — vừa một màn hình điện thoại */}
        <section
          className="lg:col-start-1 lg:row-start-1"
          aria-labelledby="ten-sp"
        >
          <figure className="relative">
            <div className="aspect-square overflow-hidden rounded-hero bg-sun-soft lg:aspect-product">
              {product.imageUrl && (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={product.imageUrl}
                  alt={product.name}
                  width={800}
                  height={1000}
                  fetchPriority="high"
                  className="size-full object-cover"
                />
              )}
            </div>
            {product.category && (
              <WovenLabel className="absolute top-4 left-4">
                {product.category}
              </WovenLabel>
            )}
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

          <h1
            id="ten-sp"
            className="mt-5 font-display text-display-sm leading-[0.98] font-bold tracking-[-0.02em] text-balance lg:mt-7 lg:text-6xl"
          >
            {product.name}
          </h1>
          {product.tagline && (
            <p className="mt-2 text-lg text-pretty text-ink-soft">
              {product.tagline}
            </p>
          )}

          {cheapest && (
            <a
              id="nut-dat-dau"
              href="#dat-hang"
              className="mt-5 flex h-14 w-full items-center justify-center rounded-2xl bg-cobalt px-6 font-display text-lg font-bold text-white shadow-lift transition-colors hover:bg-cobalt-deep focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-cobalt active:bg-cobalt-deep lg:hidden"
            >
              Đặt hàng – xem hàng rồi trả tiền
            </a>
          )}
          {saving && (
            <p className="mt-2 text-center text-sm text-ink-soft lg:hidden">
              Đang giảm{" "}
              <b className="font-semibold text-tomato-deep">{saving}%</b> so với
              giá gốc
            </p>
          )}

          {delivered >= SOLD_DISPLAY_MIN && (
            <p className="mt-4 inline-flex rounded-full bg-white px-3 py-1 text-sm font-semibold text-cobalt">
              Đã giao {new Intl.NumberFormat("vi-VN").format(delivered)} sản
              phẩm
            </p>
          )}

          <PromiseRow className="mt-6 lg:mt-8" />

          {product.highlights.length > 0 && (
            <ul className="mt-8 space-y-3" aria-label="Điểm nổi bật">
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

        {/* form đặt hàng — dưới phần đầu trên điện thoại, cột phải dính khi cuộn trên máy tính */}
        <section className="mt-10 scroll-mt-20 lg:sticky lg:top-20 lg:col-start-2 lg:row-span-3 lg:row-start-1 lg:mt-0 lg:self-start">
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

        {/* cách đặt hàng */}
        <section
          className="mt-14 lg:col-start-1 lg:row-start-2"
          aria-labelledby="cach-dat"
        >
          <h2 id="cach-dat" className="font-display text-3xl font-bold">
            Đặt hàng thế nào?
          </h2>
          <ol className="mt-5 space-y-0">
            {ORDER_STEPS.map((s, i) => (
              <li key={s.title} className="relative flex gap-4 pb-6 last:pb-0">
                {i < ORDER_STEPS.length - 1 && (
                  <span
                    aria-hidden
                    className="absolute top-10 bottom-0 left-5 w-0.5 -translate-x-1/2 bg-cobalt/20"
                  />
                )}
                <span className="grid size-10 shrink-0 place-items-center rounded-full bg-sun font-display text-lg font-bold text-ink">
                  {i + 1}
                </span>
                <div className="pt-1.5">
                  <p className="font-semibold text-ink">{s.title}</p>
                  <p className="mt-1 text-sm leading-relaxed text-ink-soft">
                    {s.text}
                  </p>
                </div>
              </li>
            ))}
          </ol>
        </section>

        {/* bảng size, tư vấn, chi tiết */}
        <section
          className="mt-14 lg:col-start-1 lg:row-start-3"
          aria-labelledby="bang-size"
        >
          {sizes.length > 0 && (
            <>
              <h2 id="bang-size" className="font-display text-3xl font-bold">
                Bảng size
              </h2>
              <p className="mt-1 text-sm text-ink-soft">
                Chọn theo chiều cao của bé. Ở giữa hai size thì lấy size lớn
                hơn.
              </p>
              <table className="mt-4 w-full overflow-hidden rounded-2xl bg-white text-left text-sm tabular-nums">
                <thead className="bg-sun-soft text-ink">
                  <tr>
                    <th scope="col" className="px-4 py-2.5 font-semibold">
                      Size
                    </th>
                    <th scope="col" className="px-4 py-2.5 font-semibold">
                      Tuổi
                    </th>
                    <th scope="col" className="px-4 py-2.5 font-semibold">
                      Chiều cao
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {sizes.map((s) => (
                    <tr key={s.code} className="border-t border-ink/8">
                      <th
                        scope="row"
                        className="px-4 py-2.5 font-display text-base font-bold text-cobalt"
                      >
                        {s.code}
                      </th>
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
              <h2 className="mt-14 font-display text-3xl font-bold">
                Chi tiết sản phẩm
              </h2>
              <div className="mt-3 max-w-[65ch] leading-relaxed whitespace-pre-line text-ink/85">
                {product.description}
              </div>
            </>
          )}
        </section>
      </div>

      {/* câu hỏi thường gặp */}
      <section
        className="mx-auto mt-16 max-w-xl px-4 lg:max-w-3xl"
        aria-labelledby="hoi-dap"
      >
        <h2 id="hoi-dap" className="font-display text-3xl font-bold">
          Câu hỏi thường gặp
        </h2>
        <div className="mt-5 divide-y divide-ink/10 rounded-2xl bg-white px-5">
          {FAQ.map((f) => (
            <details key={f.q} className="group py-1">
              <summary className="flex min-h-12 cursor-pointer list-none items-center justify-between gap-4 py-3 font-semibold text-ink [&::-webkit-details-marker]:hidden">
                {f.q}
                <ChevronDown
                  aria-hidden
                  className="size-5 shrink-0 text-cobalt transition-transform duration-200 group-open:rotate-180"
                />
              </summary>
              <p className="pb-4 leading-relaxed text-ink-soft">{f.a}</p>
            </details>
          ))}
        </div>
      </section>

      {/* lời mời đặt hàng cuối trang */}
      {cheapest && (
        <section className="mt-16 bg-sun">
          <div className="mx-auto flex max-w-3xl flex-col items-center gap-4 px-4 py-12 text-center">
            <h2 className="font-display text-3xl font-bold text-balance text-ink">
              Đặt cho bé ngay hôm nay, nhận hàng mới trả tiền
            </h2>
            <p className="text-ink/80">
              {product.name} {multi ? "chỉ từ" : "giá"}{" "}
              <b className="font-display text-xl text-tomato-deep tabular-nums">
                {formatVnd(cheapest.price)}
              </b>
            </p>
            <a
              href="#dat-hang"
              className="flex h-14 items-center justify-center rounded-2xl bg-cobalt px-8 font-display text-lg font-bold text-white shadow-lift transition-colors hover:bg-cobalt-deep focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-cobalt"
            >
              Đặt hàng ngay
            </a>
          </div>
        </section>
      )}

      {cheapest && (
        <StickyOrderBar
          priceText={formatVnd(cheapest.price)}
          note={multi ? "Chỉ từ" : undefined}
        />
      )}
    </div>
  );
}
