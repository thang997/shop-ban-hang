import Link from "next/link";
import { updateOrderStatus } from "@/app/admin/actions";
import { Dropdown } from "@/components/admin/dropdown";
import {
  ArrowRightIcon,
  ChatIcon,
  PhoneIcon,
  VerticalDotsIcon,
  XIcon,
} from "@/components/admin/icons";
import { Modal, ModalClose } from "@/components/admin/modal";
import { StatusBadge } from "@/components/admin/ui";
import { OrderStatus } from "@/generated/prisma/enums";
import { customerRisk, PRIMARY_NEXT, waitedFor } from "@/lib/admin-orders";
import { formatVnd } from "@/lib/format";

export type CardOrder = {
  id: string;
  code: string;
  status: OrderStatus;
  shipName: string;
  shipPhone: string;
  shipAddress: string;
  codAmount: number;
  createdAt: Date;
  items: { id: string; label: string }[];
  customer: {
    isBlacklist: boolean;
    orders: { id: string; status: OrderStatus }[];
  };
};

/**
 * Thẻ đơn hàng: đủ thông tin để gọi khách và xử lý ngay, không cần mở chi tiết.
 * `back` là trang quay về sau khi bấm nút.
 */
export function OrderCard({
  order: o,
  back,
  now,
  showStatus = false,
}: {
  order: CardOrder;
  back: string;
  now: number;
  showStatus?: boolean;
}) {
  const next = PRIMARY_NEXT[o.status];
  return (
    <article className="panel p-4 sm:p-5">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <Link
            href={`/admin/don-hang/${o.id}`}
            className="font-semibold text-ink hover:text-cobalt"
          >
            {o.shipName}
          </Link>
          <div className="mt-1.5 flex flex-wrap gap-1.5">
            {showStatus && <StatusBadge status={o.status} />}
            <RiskTags orderId={o.id} customer={o.customer} />
          </div>
        </div>
        <span className="badge badge-light shrink-0 tabular-nums">
          {waitedFor(o.createdAt, now)}
        </span>
      </div>

      <p className="mt-3 text-sm text-ink">
        {o.items.map((i) => i.label).join(", ")}
      </p>
      <p className="mt-0.5 line-clamp-2 text-xs text-ink-soft">
        {o.shipAddress}
      </p>

      <div className="mt-4 flex items-center justify-between gap-2 border-t border-gray-100 pt-4">
        <span className="text-lg font-semibold text-ink tabular-nums">
          {formatVnd(o.codAmount)}
        </span>
        <div className="flex items-center gap-2">
          <a
            href={`tel:${o.shipPhone}`}
            aria-label={`Gọi ${o.shipName} ${o.shipPhone}`}
            className="btn-outline btn-icon text-cobalt"
          >
            <PhoneIcon aria-hidden className="size-5" />
          </a>
          {o.status === OrderStatus.NEW && (
            <CancelOrder id={o.id} name={o.shipName} back={back} />
          )}
          {next && (
            <form action={updateOrderStatus}>
              <input type="hidden" name="id" value={o.id} />
              <input type="hidden" name="to" value={next.to} />
              <input type="hidden" name="back" value={back} />
              <button className="btn">{next.label}</button>
            </form>
          )}
        </div>
      </div>
    </article>
  );
}

/** Huỷ đơn có hộp thoại xác nhận */
export function CancelOrder({
  id,
  name,
  back,
  triggerClassName = "btn-outline btn-danger",
  label = "Huỷ",
}: {
  id: string;
  name: string;
  back?: string;
  triggerClassName?: string;
  label?: React.ReactNode;
}) {
  return (
    <Modal
      trigger={label}
      triggerClassName={triggerClassName}
      title="Huỷ đơn này?"
      description={`Đơn của ${name} sẽ chuyển sang Đã huỷ. Có thể khôi phục lại trong trang chi tiết đơn.`}
      size="sm"
    >
      <form action={updateOrderStatus} className="space-y-4">
        <input type="hidden" name="id" value={id} />
        <input type="hidden" name="to" value={OrderStatus.CANCELLED} />
        {back && <input type="hidden" name="back" value={back} />}
        <label className="field">
          Lý do huỷ
          <select
            name="note"
            className="admin-input"
            defaultValue="Khách không nghe máy"
          >
            <option>Khách không nghe máy</option>
            <option>Khách đổi ý, không lấy nữa</option>
            <option>Đơn trùng</option>
            <option>Đơn ảo / số điện thoại sai</option>
            <option>Hết hàng</option>
          </select>
        </label>
        <div className="flex justify-end gap-3">
          <ModalClose />
          <button className="btn-destructive">Huỷ đơn</button>
        </div>
      </form>
    </Modal>
  );
}

/** Nút bước tiếp theo + menu thao tác, dùng trong bảng đơn (máy tính) */
export function OrderRowActions({
  id,
  status,
  name,
  phone,
  back,
}: {
  id: string;
  status: OrderStatus;
  name: string;
  phone: string;
  back: string;
}) {
  const next = PRIMARY_NEXT[status];
  return (
    <div className="flex items-center justify-end gap-1">
      {next && (
        <form action={updateOrderStatus}>
          <input type="hidden" name="id" value={id} />
          <input type="hidden" name="to" value={next.to} />
          <input type="hidden" name="back" value={back} />
          <button className="btn btn-xs">{next.label}</button>
        </form>
      )}
      <Dropdown
        label={`Thao tác đơn của ${name}`}
        trigger={<VerticalDotsIcon aria-hidden className="size-5" />}
        triggerClassName="btn-ghost btn-icon size-8 text-gray-500"
      >
        <Link href={`/admin/don-hang/${id}`} className="dropdown-item">
          <ArrowRightIcon aria-hidden />
          Xem chi tiết
        </Link>
        <a href={`tel:${phone}`} className="dropdown-item">
          <PhoneIcon aria-hidden />
          Gọi {phone}
        </a>
        <a
          href={`https://zalo.me/${phone.replace(/^0/, "84")}`}
          target="_blank"
          rel="noreferrer"
          className="dropdown-item"
        >
          <ChatIcon aria-hidden />
          Nhắn Zalo
        </a>
        {status === OrderStatus.NEW && <hr className="dropdown-sep" />}
        {status === OrderStatus.NEW && (
          <CancelOrder
            id={id}
            name={name}
            back={back}
            triggerClassName="dropdown-item dropdown-item-danger"
            label={
              <>
                <XIcon aria-hidden />
                Huỷ đơn
              </>
            }
          />
        )}
      </Dropdown>
    </div>
  );
}

export function RiskTags({
  orderId,
  customer,
}: {
  orderId: string;
  customer: CardOrder["customer"];
}) {
  const risk = customerRisk(orderId, customer);
  if (risk.blacklisted)
    return <span className="badge badge-error">Bom hàng</span>;
  if (risk.returned > 0)
    return (
      <span className="badge badge-error">Từng hoàn {risk.returned} đơn</span>
    );
  if (risk.previous > 0)
    return (
      <span className="badge badge-primary">
        Khách quen · {risk.previous} đơn
      </span>
    );
  return null;
}
