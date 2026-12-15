"use client";

import {
  BarChartIcon,
  BoxIcon,
  CartIcon,
  LayoutGridIcon,
  MovingBoxIcon,
} from "@/components/admin/icons";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Suspense } from "react";

export const ADMIN_NAV = [
  { href: "/admin", label: "Hôm nay", icon: LayoutGridIcon },
  { href: "/admin/don-hang", label: "Đơn hàng", icon: CartIcon },
  { href: "/admin/san-pham", label: "Sản phẩm", icon: BoxIcon },
  { href: "/admin/kho", label: "Kho", icon: MovingBoxIcon },
  { href: "/admin/bao-cao", label: "Báo cáo", icon: BarChartIcon },
] as const;

function isActive(pathname: string, href: string) {
  return href === "/admin" ? pathname === "/admin" : pathname.startsWith(href);
}

/**
 * Đọc đường dẫn hiện tại cần nằm trong Suspense (trang động); lúc chờ thì vẽ
 * menu không đánh dấu mục nào.
 */
export function SideNav() {
  return (
    <Suspense fallback={<SideNavList pathname="" />}>
      <SideNavActive />
    </Suspense>
  );
}

export function BottomNav() {
  return (
    <Suspense fallback={<BottomNavList pathname="" />}>
      <BottomNavActive />
    </Suspense>
  );
}

function SideNavActive() {
  return <SideNavList pathname={usePathname()} />;
}

function BottomNavActive() {
  return <BottomNavList pathname={usePathname()} />;
}

/** Menu dọc bên trái (máy tính) */
function SideNavList({ pathname }: { pathname: string }) {
  return (
    <nav className="flex flex-col gap-1">
      {ADMIN_NAV.map(({ href, label, icon: Icon }) => {
        const on = isActive(pathname, href);
        return (
          <Link
            key={href}
            href={href}
            aria-current={on ? "page" : undefined}
            className={`flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors ${
              on ? "bg-cobalt/8 text-cobalt" : "text-gray-700 hover:bg-gray-100"
            }`}
          >
            <Icon
              aria-hidden
              className={`size-6 ${on ? "text-cobalt" : "text-gray-500"}`}
            />
            {label}
          </Link>
        );
      })}
    </nav>
  );
}

/** Thanh điều hướng dính đáy (điện thoại) */
function BottomNavList({ pathname }: { pathname: string }) {
  return (
    <nav className="fixed inset-x-0 bottom-0 z-30 grid grid-cols-5 border-t border-gray-200 bg-white pb-[env(safe-area-inset-bottom)] lg:hidden">
      {ADMIN_NAV.map(({ href, label, icon: Icon }) => {
        const on = isActive(pathname, href);
        return (
          <Link
            key={href}
            href={href}
            aria-current={on ? "page" : undefined}
            className={`flex flex-col items-center gap-0.5 py-2 text-2xs font-medium ${on ? "text-cobalt" : "text-ink-soft"}`}
          >
            <Icon aria-hidden className="size-6" />
            {label}
          </Link>
        );
      })}
    </nav>
  );
}
