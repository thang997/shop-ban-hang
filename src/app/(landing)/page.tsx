import type { Metadata } from "next";
import Link from "next/link";
import { connection } from "next/server";
import { Suspense } from "react";
import { HangTag } from "@/components/landing/hang-tag";
import { PromiseRow } from "@/components/landing/promise-strip";
import { WovenLabel } from "@/components/landing/woven-label";
import { getActiveProducts } from "@/lib/catalog";
import { ageRange, parseSizes } from "@/lib/product-display";

type Product = Awaited<ReturnType<typeof getActiveProducts>>[number];

const shopName = process.env.NEXT_PUBLIC_SHOP_NAME || "Cửa hàng";

export const metadata: Metadata = {
  title: `${shopName} – Quần áo trẻ em, xem hàng rồi mới trả tiền`,
  description:
    "Quần áo mềm cho bé từ sơ sinh đến 5 tuổi. Chọn size theo chiều cao, đặt trong một phút, nhận hàng kiểm tra rồi mới trả tiền.",
  alternates: { canonical: "/" },
  openGraph: { siteName: shopName, locale: "vi_VN", type: "website" },
};

export default function HomePage({ searchParams }: PageProps<"/">) {
  return (
    <>
      <section className="relative overflow-hidden bg-sun">
        <div className="mx-auto grid max-w-6xl gap-4 px-4 pt-6 pb-2 md:grid-cols-[1fr_1.1fr] md:items-center md:gap-6 md:pt-12 md:pb-10">
          <div>
            <h1 className="max-w-[13ch] font-display text-display-sm leading-[0.95] font-bold tracking-[-0.02em] text-balance text-ink md:text-6xl">
              Quần áo mềm cho bé,{" "}
              <span className="text-cobalt">xem hàng rồi mới trả tiền</span>
            </h1>
            <p className="mt-3 max-w-[38ch] text-base text-ink/80 md:mt-4 md:text-lg">
              Chọn size theo chiều cao của bé. Đặt trong một phút, shop gọi xác
              nhận trong ngày.
            </p>
            <a
              href="#ds-san-pham"
              className="mt-5 inline-flex h-12 items-center rounded-2xl bg-cobalt px-6 font-display text-lg font-bold text-white shadow-lift transition-colors hover:bg-cobalt-deep focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-ink"
            >
              Xem đồ mới về
            </a>
          </div>
          <Suspense fallback={<div className="h-40 md:h-80" />}>
            <Clothesline />
          </Suspense>
        </div>
      </section>
      <div className="border-b border-ink/10 bg-white">
        <PromiseRow className="mx-auto max-w-3xl px-4 py-4" />
      </div>

      <Suspense fallback={<GridSkeleton />}>
        <Catalog searchParams={searchParams} />
      </Suspense>
    </>
  );
}

/** Dây phơi với vài món đồ mới nhất — kẹp như phơi quần áo thật */
async function Clothesline() {
  await connection();
  const items = (await getActiveProducts())
    .filter((p) => p.imageUrl)
    .slice(0, 3);
  if (items.length === 0) return null;
  const tilt = ["-rotate-3", "rotate-2", "-rotate-1"];
  return (
    <div className="relative h-40 md:h-80" aria-label="Sản phẩm mới">
      <svg
        aria-hidden
        viewBox="0 0 400 40"
        preserveAspectRatio="none"
        className="absolute inset-x-0 top-3 h-10 w-full"
      >
        <path
          d="M0 4 Q200 44 400 4"
          fill="none"
          stroke="currentColor"
          strokeOpacity="0.55"
          className="text-ink"
          strokeWidth="1.5"
        />
      </svg>
      <ul className="relative flex h-full justify-around px-2">
        {items.map((p, i) => (
          <li
            key={p.id}
            className={`relative ${i === 1 ? "mt-9 md:mt-12" : "mt-5 md:mt-7"} w-[30%] max-w-[180px]`}
          >
            <Link
              href={`/sp/${p.slug}`}
              className={`block origin-top ${tilt[i]} transition-transform duration-300 hover:rotate-0`}
            >
              {/* kẹp phơi */}
              <span
                aria-hidden
                className="absolute -top-2.5 left-1/2 z-10 h-5 w-2.5 -translate-x-1/2 rounded-[3px] bg-tomato"
              />
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={p.imageUrl!}
                alt={p.name}
                className="aspect-[3/4] w-full rounded-xl border-4 border-white object-cover shadow-lift"
              />
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}

async function Catalog({
  searchParams,
}: {
  searchParams: PageProps<"/">["searchParams"];
}) {
  await connection(); // đọc database lúc có khách vào, không đọc lúc build
  const { nhom } = await searchParams;
  const products = await getActiveProducts();

  if (products.length === 0) {
    return (
      <p className="mx-auto max-w-6xl px-4 py-16 text-center text-ink-soft">
        Shop đang chuẩn bị hàng mới, bạn quay lại sau nhé.
      </p>
    );
  }

  const categories = [
    ...new Set(products.map((p) => p.category).filter((c): c is string => !!c)),
  ];
  const active =
    typeof nhom === "string" && categories.includes(nhom) ? nhom : null;
  const shown = active
    ? products.filter((p) => p.category === active)
    : products;

  return (
    <section
      className="mx-auto max-w-6xl px-4 pt-8 pb-14 md:pt-12"
      aria-labelledby="ds-san-pham"
    >
      <div className="flex flex-wrap items-end justify-between gap-4">
        <h2
          id="ds-san-pham"
          className="scroll-mt-20 font-display text-3xl font-bold leading-none md:text-4xl"
        >
          {active ?? "Đồ mới về"}
        </h2>
        {categories.length > 1 && (
          <nav
            aria-label="Nhóm hàng"
            className="-mx-4 flex w-[calc(100%+2rem)] gap-2 overflow-x-auto px-4 pb-1 sm:mx-0 sm:w-auto sm:px-0"
          >
            <Chip href="/" active={!active}>
              Tất cả
            </Chip>
            {categories.map((c) => (
              <Chip
                key={c}
                href={`/?nhom=${encodeURIComponent(c)}`}
                active={active === c}
              >
                {c}
              </Chip>
            ))}
          </nav>
        )}
      </div>

      <ul className="mt-6 grid grid-cols-2 gap-x-3 gap-y-8 sm:gap-x-5 md:grid-cols-3 lg:grid-cols-4">
        {shown.map((p, i) => (
          <li key={p.id}>
            <ProductCard product={p} eager={i < 2} />
          </li>
        ))}
      </ul>
    </section>
  );
}

function Chip({
  href,
  active,
  children,
}: {
  href: string;
  active: boolean;
  children: React.ReactNode;
}) {
  return (
    <Link
      href={href}
      aria-current={active ? "page" : undefined}
      className={`shrink-0 rounded-full px-4 py-2 text-sm font-semibold transition-colors ${
        active ? "bg-cobalt text-white" : "bg-white text-ink hover:bg-sun-soft"
      }`}
    >
      {children}
    </Link>
  );
}

function ProductCard({
  product: p,
  eager,
}: {
  product: Product;
  eager: boolean;
}) {
  const from = p.packages[0];
  const ages = ageRange(parseSizes(p.sizes));
  return (
    <Link
      href={`/sp/${p.slug}`}
      className="group block rounded-card outline-offset-4 focus-visible:outline-3 focus-visible:outline-cobalt"
    >
      <div className="relative">
        <div className="aspect-product overflow-hidden rounded-card bg-sun-soft">
          {p.imageUrl && (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={p.imageUrl}
              alt={p.name}
              loading={eager ? "eager" : "lazy"}
              className="size-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.04]"
            />
          )}
        </div>
        {p.category && (
          <WovenLabel className="absolute top-3 left-3 text-xs">
            {p.category}
          </WovenLabel>
        )}
        {from && (
          <HangTag
            size="sm"
            price={from.price}
            compareAt={from.compareAtPrice}
            prefix={p.packages.length > 1 ? "chỉ từ" : undefined}
            className="right-3 bottom-3"
          />
        )}
      </div>
      <h3 className="mt-3 font-display text-lg leading-tight font-semibold text-ink group-hover:text-cobalt md:text-xl">
        {p.name}
      </h3>
      {ages && <p className="mt-0.5 text-sm text-ink-soft">{ages}</p>}
    </Link>
  );
}

function GridSkeleton() {
  return (
    <div className="mx-auto grid max-w-6xl grid-cols-2 gap-3 px-4 pt-24 pb-8 md:grid-cols-3 lg:grid-cols-4">
      {Array.from({ length: 4 }, (_, i) => (
        <div
          key={i}
          className="aspect-product animate-pulse rounded-card bg-ink/5"
        />
      ))}
    </div>
  );
}
