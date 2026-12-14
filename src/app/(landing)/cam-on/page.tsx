import Link from "next/link";
import { Suspense } from "react";

export default function ThankYouPage({ searchParams }: PageProps<"/cam-on">) {
  return (
    <div className="mx-auto max-w-lg px-4 py-16 text-center">
      <p className="text-5xl">🎉</p>
      <h1 className="mt-4 text-2xl font-bold">Đặt hàng thành công!</h1>
      <Suspense>
        <OrderCode searchParams={searchParams} />
      </Suspense>
      <p className="mt-4 text-zinc-600">
        Nhân viên sẽ gọi điện xác nhận đơn trong ngày. Bạn vui lòng để ý điện thoại nhé.
      </p>
      <Link href="/" className="mt-8 inline-block text-brand underline">
        Xem thêm sản phẩm
      </Link>
    </div>
  );
}

async function OrderCode({ searchParams }: { searchParams: PageProps<"/cam-on">["searchParams"] }) {
  const { ma } = await searchParams;
  if (typeof ma !== "string" || !ma) return null;
  return (
    <p className="mt-2">
      Mã đơn hàng: <span className="font-mono font-bold">{ma}</span>
    </p>
  );
}
