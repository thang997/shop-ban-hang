import { LockKeyhole } from "lucide-react";
import { Suspense } from "react";
import { login } from "@/app/admin/actions";

export const metadata = { title: "Đăng nhập quản trị" };

export default function LoginPage({ searchParams }: PageProps<"/admin/login">) {
  const shopName = process.env.NEXT_PUBLIC_SHOP_NAME || "Shop";
  return (
    <div className="flex min-h-screen items-center justify-center bg-paper px-4">
      <form action={login} className="w-full max-w-sm space-y-5 rounded-3xl bg-white p-6 ring-1 ring-ink/6 sm:p-8">
        <div className="space-y-3">
          <span className="flex size-11 items-center justify-center rounded-2xl bg-cobalt text-white">
            <LockKeyhole aria-hidden className="size-5" />
          </span>
          <h1 className="font-display text-2xl leading-tight font-bold">Quản lý {shopName}</h1>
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
  return <p className="rounded-xl bg-tomato/10 px-3 py-2 text-sm font-medium text-tomato">Sai mật khẩu, thử lại nhé.</p>;
}
