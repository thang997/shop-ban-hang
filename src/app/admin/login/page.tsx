import { LockIcon } from "@/components/admin/icons";
import { Suspense } from "react";
import { login } from "@/app/admin/actions";

export const metadata = { title: "Đăng nhập quản trị" };

export default function LoginPage({ searchParams }: PageProps<"/admin/login">) {
  const shopName = process.env.NEXT_PUBLIC_SHOP_NAME || "Shop";
  return (
    <div className="admin-theme flex min-h-screen items-center justify-center bg-paper px-4 font-sans">
      <form action={login} className="w-full max-w-sm space-y-5 rounded-2xl border border-gray-200 bg-white p-6 shadow-theme-sm sm:p-8">
        <div className="space-y-3">
          <span className="flex size-11 items-center justify-center rounded-2xl bg-cobalt text-white">
            <LockIcon aria-hidden className="size-5" />
          </span>
          <h1 className="text-xl font-semibold">Quản lý {shopName}</h1>
        </div>
        <Suspense>
          <LoginError searchParams={searchParams} />
        </Suspense>
        <label className="field">
          Mật khẩu
          <input name="password" type="password" required autoFocus autoComplete="current-password" className="admin-input" />
        </label>
        <button className="btn h-11 w-full">Đăng nhập</button>
      </form>
    </div>
  );
}

async function LoginError({ searchParams }: { searchParams: PageProps<"/admin/login">["searchParams"] }) {
  const { loi } = await searchParams;
  if (!loi) return null;
  return <p role="alert" className="alert-error">Sai mật khẩu, thử lại nhé.</p>;
}
