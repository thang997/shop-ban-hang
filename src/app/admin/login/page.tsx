import { Suspense } from "react";
import { login } from "@/app/admin/actions";

export const metadata = { title: "Đăng nhập quản trị" };

export default function LoginPage({ searchParams }: PageProps<"/admin/login">) {
  return (
    <div className="flex min-h-screen items-center justify-center bg-zinc-100 px-4">
      <form action={login} className="w-full max-w-sm space-y-4 rounded-xl bg-white p-6 shadow">
        <h1 className="text-xl font-bold">Đăng nhập quản trị</h1>
        <Suspense>
          <LoginError searchParams={searchParams} />
        </Suspense>
        <input
          name="password"
          type="password"
          required
          autoFocus
          placeholder="Mật khẩu"
          className="admin-input"
        />
        <button className="btn w-full">Đăng nhập</button>
      </form>
    </div>
  );
}

async function LoginError({ searchParams }: { searchParams: PageProps<"/admin/login">["searchParams"] }) {
  const { loi } = await searchParams;
  if (!loi) return null;
  return <p className="rounded bg-rose-50 p-2 text-sm text-rose-700">Sai mật khẩu</p>;
}
