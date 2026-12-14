import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { isValidSession, SESSION_COOKIE } from "@/lib/auth";

/** Gọi đầu mỗi trang / server action của admin. proxy.ts đã chặn trước, đây là lớp thứ hai. */
export async function requireAdmin() {
  const store = await cookies();
  if (!(await isValidSession(store.get(SESSION_COOKIE)?.value))) {
    redirect("/admin/login");
  }
}
