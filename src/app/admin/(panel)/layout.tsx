import { LogOut, Shirt } from "lucide-react";
import { logout } from "@/app/admin/actions";
import { BottomNav, SideNav } from "@/components/admin/admin-nav";

const shopName = process.env.NEXT_PUBLIC_SHOP_NAME || "Cửa hàng";

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex min-h-screen bg-paper text-ink">
      <aside className="sticky top-0 hidden h-screen w-56 shrink-0 flex-col bg-cobalt-deep py-5 md:flex">
        <p className="mb-6 flex items-center gap-2 px-6 font-display text-xl leading-none font-bold text-white">
          <Shirt aria-hidden className="size-5 fill-sun text-sun" strokeWidth={1.75} />
          {shopName}
        </p>
        <SideNav />
        <form action={logout} className="mt-auto px-3">
          <button className="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm text-white/60 hover:bg-white/10 hover:text-white">
            <LogOut aria-hidden className="size-[18px]" strokeWidth={1.75} />
            Đăng xuất
          </button>
        </form>
      </aside>

      <div className="flex min-w-0 flex-1 flex-col">
        {/* đầu trang trên điện thoại */}
        <header className="sticky top-0 z-20 flex h-12 items-center justify-between border-b border-ink/10 bg-paper/95 px-4 backdrop-blur-sm md:hidden">
          <span className="flex items-center gap-2 font-display text-lg font-bold text-cobalt">
            <Shirt aria-hidden className="size-5 fill-sun" strokeWidth={1.75} />
            {shopName}
          </span>
          <form action={logout}>
            <button aria-label="Đăng xuất" className="grid size-9 place-items-center rounded-full text-ink-soft hover:bg-white">
              <LogOut aria-hidden className="size-[18px]" strokeWidth={1.75} />
            </button>
          </form>
        </header>
        <main className="flex-1 px-4 pt-5 pb-24 md:px-8 md:pt-8 md:pb-10">{children}</main>
      </div>
      <BottomNav />
    </div>
  );
}
