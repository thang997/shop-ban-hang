import Link from "next/link";
import { logout } from "@/app/admin/actions";
import { BottomNav, SideNav } from "@/components/admin/admin-nav";
import { Dropdown } from "@/components/admin/dropdown";
import { ChevronDownIcon, GlobeIcon, LogOutIcon, SearchIcon } from "@/components/admin/icons";

const shopName = process.env.NEXT_PUBLIC_SHOP_NAME || "Cửa hàng";
const initial = shopName.trim().charAt(0).toUpperCase();

function Logo({ small = false }: { small?: boolean }) {
  return (
    <span className={`grid place-items-center rounded-lg bg-cobalt font-bold text-sun ${small ? "size-8 text-base" : "size-9 text-lg"}`}>
      {initial}
    </span>
  );
}

/** Khung admin theo TailAdmin: thanh bên trắng, thanh trên cùng có tìm kiếm và menu tài khoản. */
export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="admin-theme flex min-h-screen bg-paper font-sans text-ink">
      <aside className="sticky top-0 hidden h-screen w-[260px] shrink-0 flex-col border-r border-gray-200 bg-white px-5 lg:flex">
        <Link href="/admin" className="flex h-[72px] items-center gap-2.5 text-lg font-semibold text-ink">
          <Logo />
          {shopName}
        </Link>
        <p className="mt-4 mb-3 text-xs leading-5 font-medium tracking-wide text-gray-400 uppercase">Menu</p>
        <SideNav />
        <div className="mt-auto mb-6 rounded-2xl bg-gray-50 p-4">
          <p className="text-sm font-medium text-ink">Trang bán hàng</p>
          <p className="mt-1 text-xs text-ink-soft">Xem landing như khách thấy.</p>
          <Link href="/" target="_blank" className="btn btn-sm mt-3 w-full">
            Mở trang
          </Link>
        </div>
      </aside>

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-30 flex h-16 items-center gap-3 border-b border-gray-200 bg-white px-4 lg:h-[72px] lg:px-6">
          <Link href="/admin" className="flex items-center gap-2 font-semibold lg:hidden">
            <Logo small />
            {shopName}
          </Link>
          <form action="/admin/don-hang" className="relative hidden w-full max-w-md lg:block">
            <SearchIcon aria-hidden className="pointer-events-none absolute top-1/2 left-4 size-5 -translate-y-1/2 text-gray-400" />
            <input
              name="q"
              type="search"
              placeholder="Tìm đơn theo mã, SĐT hoặc tên khách..."
              aria-label="Tìm đơn hàng"
              className="admin-input bg-gray-50 pl-12 focus:bg-white"
            />
          </form>
          <div className="ml-auto">
            <Dropdown
              label="Tài khoản"
              triggerClassName="group flex items-center gap-2.5 rounded-full py-1 pr-2 pl-1 text-sm font-medium text-gray-700 transition-colors hover:bg-gray-100 aria-expanded:bg-gray-100"
              trigger={
                <>
                  <span className="grid size-9 place-items-center rounded-full bg-cobalt/8 font-semibold text-cobalt lg:size-10">{initial}</span>
                  <span className="hidden sm:inline">Chủ shop</span>
                  <ChevronDownIcon aria-hidden className="size-5 text-gray-500 transition-transform group-aria-expanded:rotate-180 motion-reduce:transition-none" />
                </>
              }
            >
              <div className="px-3 pt-1.5 pb-2">
                <p className="text-sm font-medium text-ink">Chủ shop</p>
                <p className="text-xs text-ink-soft">{shopName}</p>
              </div>
              <hr className="dropdown-sep" />
              <div>
                <Link href="/" target="_blank" className="dropdown-item">
                  <GlobeIcon aria-hidden />
                  Xem trang bán hàng
                </Link>
                <form action={logout}>
                  <button className="dropdown-item">
                    <LogOutIcon aria-hidden />
                    Đăng xuất
                  </button>
                </form>
              </div>
            </Dropdown>
          </div>
        </header>
        <main className="mx-auto w-full max-w-(--breakpoint-2xl) flex-1 p-4 pb-24 md:p-6 lg:pb-10">{children}</main>
      </div>
      <BottomNav />
    </div>
  );
}
