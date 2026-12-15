import { ExternalLink, LogOut, Search, Shirt } from "lucide-react";
import Link from "next/link";
import { logout } from "@/app/admin/actions";
import { BottomNav, SideNav } from "@/components/admin/admin-nav";

const shopName = process.env.NEXT_PUBLIC_SHOP_NAME || "Cửa hàng";

/** Khung admin theo bố cục TailAdmin: thanh bên trắng, thanh trên cùng, nền xám nhạt. */
export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="admin-theme flex min-h-screen bg-paper font-sans text-ink">
      <aside className="sticky top-0 hidden h-screen w-[260px] shrink-0 flex-col border-r border-gray-200 bg-white px-5 lg:flex">
        <Link href="/admin" className="flex h-[72px] items-center gap-2.5 text-lg font-semibold text-ink">
          <span className="grid size-9 place-items-center rounded-lg bg-cobalt">
            <Shirt aria-hidden className="size-5 fill-sun text-sun" strokeWidth={1.75} />
          </span>
          {shopName}
        </Link>
        <p className="mt-4 mb-3 text-xs leading-5 font-medium tracking-wide text-gray-400 uppercase">Menu</p>
        <SideNav />
        <div className="mt-auto mb-6 rounded-2xl bg-gray-50 p-4">
          <p className="text-sm font-medium text-ink">Trang bán hàng</p>
          <p className="mt-1 text-xs text-ink-soft">Xem landing như khách thấy.</p>
          <Link href="/" target="_blank" className="btn mt-3 h-9 w-full">
            Mở trang <ExternalLink aria-hidden className="size-4" />
          </Link>
        </div>
      </aside>

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-20 flex h-16 items-center gap-3 border-b border-gray-200 bg-white px-4 lg:h-[72px] lg:px-6">
          <Link href="/admin" className="flex items-center gap-2 font-semibold lg:hidden">
            <span className="grid size-8 place-items-center rounded-lg bg-cobalt">
              <Shirt aria-hidden className="size-4.5 fill-sun text-sun" strokeWidth={1.75} />
            </span>
            {shopName}
          </Link>
          <form action="/admin/don-hang" className="relative hidden w-full max-w-md lg:block">
            <Search aria-hidden className="pointer-events-none absolute top-1/2 left-4 size-4.5 -translate-y-1/2 text-gray-400" />
            <input
              name="q"
              type="search"
              placeholder="Tìm đơn theo mã, SĐT hoặc tên khách..."
              aria-label="Tìm đơn hàng"
              className="admin-input bg-gray-50 pl-11 focus:bg-white"
            />
          </form>
          <form action={logout} className="ml-auto">
            <button className="btn-outline h-10 px-3 sm:px-4">
              <LogOut aria-hidden className="size-4.5" strokeWidth={1.75} />
              <span className="hidden sm:inline">Đăng xuất</span>
            </button>
          </form>
        </header>
        <main className="mx-auto w-full max-w-(--breakpoint-2xl) flex-1 p-4 pb-24 md:p-6 lg:pb-10">{children}</main>
      </div>
      <BottomNav />
    </div>
  );
}
