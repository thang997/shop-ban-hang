import { PackageCheck } from "lucide-react";
import Link from "next/link";
import { Suspense } from "react";

export default function ThankYouPage({ searchParams }: PageProps<"/cam-on">) {
  return (
    <div className="mx-auto max-w-lg px-4 py-16 text-center">
      <span className="mx-auto grid size-20 place-items-center rounded-full bg-sun text-cobalt">
        <PackageCheck aria-hidden className="size-10" strokeWidth={1.75} />
      </span>
      <h1 className="mt-5 font-display text-4xl leading-none font-bold">Shop đã nhận đơn của bạn</h1>
      <Suspense>
        <OrderCode searchParams={searchParams} />
      </Suspense>
      <p className="mt-4 text-ink-soft">
        Nhân viên sẽ gọi điện xác nhận đơn trong ngày. Bạn vui lòng để ý điện thoại nhé.
      </p>
      <Link href="/" className="mt-8 inline-block rounded-2xl bg-cobalt px-6 py-3 font-display text-lg font-bold text-white hover:bg-cobalt-deep">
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
      Mã đơn hàng: <span className="font-bold tracking-wide text-cobalt">{ma}</span>
    </p>
  );
}
