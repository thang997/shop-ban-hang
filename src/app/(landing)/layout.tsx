import { Phone, Shirt } from "lucide-react";
import Link from "next/link";
import { MetaPixel } from "@/components/meta-pixel";

const shopName = process.env.NEXT_PUBLIC_SHOP_NAME || "Cửa hàng";
const hotline = process.env.NEXT_PUBLIC_HOTLINE || "";

export default function LandingLayout({ children }: LayoutProps<"/">) {
  return (
    <div className="flex min-h-full flex-1 flex-col bg-paper text-ink">
      <MetaPixel />
      <header className="sticky top-0 z-20 border-b border-ink/10 bg-paper/95 backdrop-blur-sm">
        <div className="mx-auto flex h-14 max-w-6xl items-center justify-between px-4">
          <Link href="/" className="flex items-center gap-2 font-display text-2xl font-bold leading-none text-cobalt">
            <Shirt aria-hidden className="size-6 fill-sun" strokeWidth={1.75} />
            {shopName}
          </Link>
          {hotline && (
            <a
              href={`tel:${hotline}`}
              className="flex items-center gap-1.5 rounded-full bg-white px-3.5 py-2 text-sm font-semibold text-ink shadow-[0_2px_8px_-4px_rgba(22,32,74,0.4)] transition-colors hover:bg-sun-soft"
            >
              <Phone aria-hidden className="size-4 text-cobalt" />
              {hotline}
            </a>
          )}
        </div>
      </header>

      <main className="flex-1">{children}</main>

      <footer className="bg-cobalt-deep text-sm text-white/80">
        <div className="mx-auto grid max-w-6xl gap-6 px-4 py-10 sm:grid-cols-2">
          <div className="space-y-1.5">
            <p className="font-display text-xl font-bold text-white">{shopName}</p>
            <p>{process.env.NEXT_PUBLIC_BUSINESS_INFO || "Hộ kinh doanh ... – MST ... – Địa chỉ ..."}</p>
            {hotline && (
              <p>
                Hotline:{" "}
                <a href={`tel:${hotline}`} className="font-semibold text-sun underline-offset-4 hover:underline">
                  {hotline}
                </a>
              </p>
            )}
          </div>
          <nav className="flex flex-col gap-2 sm:items-end">
            <Link className="underline-offset-4 hover:text-white hover:underline" href="/chinh-sach#doi-tra">
              Chính sách đổi trả
            </Link>
            <Link className="underline-offset-4 hover:text-white hover:underline" href="/chinh-sach#giao-hang">
              Chính sách giao hàng
            </Link>
            <Link className="underline-offset-4 hover:text-white hover:underline" href="/chinh-sach#bao-mat">
              Chính sách bảo mật
            </Link>
          </nav>
        </div>
      </footer>
    </div>
  );
}
