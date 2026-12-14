import Link from "next/link";
import { logout } from "@/app/admin/actions";

const NAV = [
  { href: "/admin", label: "Tổng quan" },
  { href: "/admin/don-hang", label: "Đơn hàng" },
  { href: "/admin/san-pham", label: "Sản phẩm" },
  { href: "/admin/kho", label: "Kho" },
];

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex min-h-screen flex-col bg-zinc-50 md:flex-row">
      <aside className="border-b bg-white md:w-56 md:border-b-0 md:border-r">
        <div className="px-4 py-4 text-lg font-bold">Quản trị</div>
        <nav className="flex gap-1 overflow-x-auto px-2 pb-2 md:flex-col">
          {NAV.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className="whitespace-nowrap rounded-md px-3 py-2 text-sm hover:bg-zinc-100"
            >
              {item.label}
            </Link>
          ))}
          <form action={logout} className="md:mt-4">
            <button className="w-full rounded-md px-3 py-2 text-left text-sm text-zinc-500 hover:bg-zinc-100">
              Đăng xuất
            </button>
          </form>
        </nav>
      </aside>
      <main className="flex-1 p-4 md:p-8">{children}</main>
    </div>
  );
}
