import Link from "next/link";
import { MetaPixel } from "@/components/meta-pixel";

const shopName = process.env.NEXT_PUBLIC_SHOP_NAME || "Cửa hàng";
const hotline = process.env.NEXT_PUBLIC_HOTLINE || "";

export default function LandingLayout({ children }: LayoutProps<"/">) {
  return (
    <>
      <MetaPixel />
      <header className="border-b bg-white">
        <div className="mx-auto flex max-w-5xl items-center justify-between px-4 py-3">
          <Link href="/" className="text-lg font-bold text-brand">
            {shopName}
          </Link>
          {hotline && (
            <a href={`tel:${hotline}`} className="text-sm font-semibold">
              Hotline: {hotline}
            </a>
          )}
        </div>
      </header>

      <main className="flex-1">{children}</main>

      <footer className="mt-12 border-t bg-zinc-50 text-sm text-zinc-600">
        <div className="mx-auto grid max-w-5xl gap-4 px-4 py-8 sm:grid-cols-2">
          <div>
            <p className="font-semibold text-zinc-800">{shopName}</p>
            <p>{process.env.NEXT_PUBLIC_BUSINESS_INFO || "Hộ kinh doanh ... – MST ... – Địa chỉ ..."}</p>
            {hotline && <p>Hotline: {hotline}</p>}
          </div>
          <nav className="flex flex-col gap-1 sm:items-end">
            <Link href="/chinh-sach#doi-tra">Chính sách đổi trả</Link>
            <Link href="/chinh-sach#giao-hang">Chính sách giao hàng</Link>
            <Link href="/chinh-sach#bao-mat">Chính sách bảo mật</Link>
          </nav>
        </div>
      </footer>
    </>
  );
}
