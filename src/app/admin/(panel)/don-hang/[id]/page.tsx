import { notFound } from "next/navigation";
import { Suspense } from "react";
import {
  toggleBlacklist,
  updateOrderStatus,
  updateShipping,
} from "@/app/admin/actions";
import {
  AlertIcon,
  ArrowRightIcon,
  ChatIcon,
  PencilIcon,
  PhoneIcon,
  TimeIcon,
} from "@/components/admin/icons";
import { Modal, ModalClose } from "@/components/admin/modal";
import { MoneyInput } from "@/components/admin/money-input";
import { CancelOrder } from "@/components/admin/order-card";
import { Card, PageHeader, StatusBadge } from "@/components/admin/ui";
import { requireAdmin } from "@/lib/admin-guard";
import { db } from "@/lib/db";
import { formatDateTime, formatVnd } from "@/lib/format";
import { NEXT_STATUS, STATUS_LABEL } from "@/lib/order-status";

export default function OrderDetailPage(
  props: PageProps<"/admin/don-hang/[id]">,
) {
  return (
    <Suspense fallback={<p className="text-ink-soft">Đang tải đơn...</p>}>
      <OrderDetail {...props} />
    </Suspense>
  );
}

async function OrderDetail({
  params,
  searchParams,
}: PageProps<"/admin/don-hang/[id]">) {
  await requireAdmin();
  const { id } = await params;
  const { loi } = await searchParams;

  const order = await db.order.findUnique({
    where: { id },
    include: {
      items: true,
      customer: {
        include: {
          orders: {
            select: { id: true, code: true, status: true, createdAt: true },
            orderBy: { createdAt: "desc" },
          },
        },
      },
      history: { orderBy: { createdAt: "asc" } },
    },
  });
  if (!order) notFound();

  const pastOrders = order.customer.orders.filter((o) => o.id !== order.id);
  const returnedBefore = pastOrders.filter(
    (o) => o.status === "RETURNED",
  ).length;
  const zaloPhone = order.shipPhone.replace(/^0/, "84");

  const carrierName =
    CARRIERS.find((c) => c.value === order.carrier)?.label ?? order.carrier;

  return (
    <div className="mx-auto max-w-6xl">
      <PageHeader
        title={
          <>
            <span className="tabular-nums">{order.code}</span>
            <StatusBadge status={order.status} className="text-sm" />
          </>
        }
        current={order.code}
        crumbs={[{ href: "/admin/don-hang", label: "Đơn hàng" }]}
        actions={
          <>
            <a href={`tel:${order.shipPhone}`} className="btn-outline">
              <PhoneIcon aria-hidden className="size-5" />
              Gọi khách
            </a>
            <a
              href={`https://zalo.me/${zaloPhone}`}
              target="_blank"
              rel="noreferrer"
              className="btn-outline"
            >
              <ChatIcon aria-hidden className="size-5" />
              Zalo
            </a>
          </>
        }
      />

      <div className="space-y-6">
        {typeof loi === "string" && (
          <p role="alert" className="alert-error">
            {loi}
          </p>
        )}

        {(order.customer.isBlacklist || returnedBefore > 0) && (
          <div
            role="note"
            className="flex items-start gap-3 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700"
          >
            <AlertIcon aria-hidden className="mt-0.5 size-5 shrink-0" />
            <p>
              {order.customer.isBlacklist && (
                <b className="font-semibold">
                  Khách trong danh sách bom hàng.{" "}
                </b>
              )}
              {returnedBefore > 0 &&
                `Đã hoàn ${returnedBefore} đơn trước đây. Gọi kỹ trước khi gửi.`}
            </p>
          </div>
        )}

        {NEXT_STATUS[order.status].length > 0 && (
          <Card
            title="Bước tiếp theo"
            description="Đang giao: tự trừ kho. Hoàn hàng: tự cộng lại kho. Giao xong: gửi sự kiện mua hàng lên Meta."
          >
            <div className="flex flex-wrap gap-3">
              {NEXT_STATUS[order.status].map((to) =>
                to === "CANCELLED" ? (
                  <CancelOrder
                    key={to}
                    id={order.id}
                    name={order.shipName}
                    label="Huỷ đơn"
                  />
                ) : to === "RETURNED" ? (
                  <Modal
                    key={to}
                    trigger="Hoàn hàng"
                    triggerClassName="btn-outline btn-danger"
                    title="Ghi nhận hoàn hàng?"
                    description="Hàng sẽ được cộng lại vào kho và khách bị ghi 1 lần hoàn."
                    size="sm"
                  >
                    <form action={updateOrderStatus} className="space-y-4">
                      <input type="hidden" name="id" value={order.id} />
                      <input type="hidden" name="to" value={to} />
                      <label className="field">
                        Lý do
                        <input
                          name="note"
                          placeholder="Khách không nhận, không liên lạc được"
                          className="admin-input"
                        />
                      </label>
                      <div className="flex justify-end gap-3">
                        <ModalClose />
                        <button className="btn-destructive">Hoàn hàng</button>
                      </div>
                    </form>
                  </Modal>
                ) : (
                  <form key={to} action={updateOrderStatus}>
                    <input type="hidden" name="id" value={order.id} />
                    <input type="hidden" name="to" value={to} />
                    <button className="btn">
                      {STATUS_LABEL[to]}
                      <ArrowRightIcon aria-hidden className="size-5" />
                    </button>
                  </form>
                ),
              )}
            </div>
          </Card>
        )}

        <div className="grid gap-6 lg:grid-cols-2">
          <Card
            title="Khách hàng"
            actions={
              <Modal
                trigger={
                  order.customer.isBlacklist
                    ? "Bỏ đánh dấu"
                    : "Đánh dấu bom hàng"
                }
                triggerClassName={`btn-outline btn-sm ${order.customer.isBlacklist ? "" : "btn-danger"}`}
                title={
                  order.customer.isBlacklist
                    ? "Bỏ khỏi danh sách bom hàng?"
                    : "Đánh dấu khách bom hàng?"
                }
                description={
                  order.customer.isBlacklist
                    ? "Đơn sau của khách này sẽ không còn cảnh báo."
                    : "Đơn sau của số điện thoại này sẽ hiện cảnh báo đỏ và báo về Telegram."
                }
                size="sm"
              >
                <form
                  action={toggleBlacklist}
                  className="flex justify-end gap-3"
                >
                  <input
                    type="hidden"
                    name="customerId"
                    value={order.customerId}
                  />
                  <input type="hidden" name="orderId" value={order.id} />
                  <ModalClose />
                  <button
                    className={
                      order.customer.isBlacklist ? "btn" : "btn-destructive"
                    }
                  >
                    {order.customer.isBlacklist ? "Bỏ đánh dấu" : "Đánh dấu"}
                  </button>
                </form>
              </Modal>
            }
          >
            <dl className="grid gap-5 text-sm sm:grid-cols-2">
              <Info label="Họ tên" value={order.shipName} />
              <Info
                label="Số điện thoại"
                value={<span className="tabular-nums">{order.shipPhone}</span>}
              />
              <Info label="Địa chỉ" value={order.shipAddress} wide />
              <Info
                label="Số đơn đã đặt"
                value={`${order.customer.orders.length} đơn`}
              />
              {order.note && (
                <Info label="Khách ghi chú" value={order.note} wide />
              )}
            </dl>
          </Card>

          <Card title="Hàng trong đơn">
            <ul className="divide-y divide-gray-100 text-sm">
              {order.items.map((i) => (
                <li
                  key={i.id}
                  className="flex justify-between gap-3 py-3 first:pt-0"
                >
                  <span>
                    <span className="font-medium text-ink">{i.label}</span>
                    <span className="block text-xs text-ink-soft">
                      {i.quantity} sản phẩm
                    </span>
                  </span>
                  <span className="tabular-nums">{formatVnd(i.price)}</span>
                </li>
              ))}
            </ul>
            <div className="mt-2 flex items-baseline justify-between border-t border-gray-100 pt-4">
              <span className="text-sm font-medium">Thu COD</span>
              <span className="text-2xl font-semibold text-ink tabular-nums">
                {formatVnd(order.codAmount)}
              </span>
            </div>
            <dl className="mt-4 grid gap-5 text-sm sm:grid-cols-2">
              <Info
                label="Đặt lúc"
                value={
                  <span className="tabular-nums">
                    {formatDateTime(order.createdAt)}
                  </span>
                }
              />
              <Info
                label="Nguồn"
                value={
                  [order.utmSource, order.utmCampaign, order.utmContent]
                    .filter(Boolean)
                    .join(" / ") || "Không rõ"
                }
              />
            </dl>
          </Card>
        </div>

        <Card
          title="Vận chuyển"
          actions={
            <Modal
              trigger={
                <>
                  <PencilIcon aria-hidden className="size-5" />
                  Sửa
                </>
              }
              triggerClassName="btn-outline btn-sm"
              title="Thông tin vận chuyển"
              description="Ghi lại hãng, mã vận đơn và phí ship để đối soát."
            >
              <form action={updateShipping} className="space-y-5">
                <input type="hidden" name="id" value={order.id} />
                <div className="grid gap-5 sm:grid-cols-2">
                  <label className="field">
                    Hãng vận chuyển
                    <select
                      name="carrier"
                      defaultValue={order.carrier ?? ""}
                      className="admin-input"
                    >
                      <option value="">Chưa chọn</option>
                      {CARRIERS.map((c) => (
                        <option key={c.value} value={c.value}>
                          {c.label}
                        </option>
                      ))}
                    </select>
                  </label>
                  <label className="field">
                    Mã vận đơn
                    <input
                      name="trackingNo"
                      defaultValue={order.trackingNo ?? ""}
                      placeholder="GHN123456"
                      className="admin-input"
                    />
                  </label>
                  <label className="field">
                    Phí ship shop trả
                    <MoneyInput
                      name="shippingFee"
                      defaultValue={order.shippingFee || ""}
                      placeholder="30000"
                    />
                  </label>
                  <label className="field">
                    Ghi chú
                    <input
                      name="note"
                      defaultValue={order.note ?? ""}
                      className="admin-input"
                    />
                  </label>
                </div>
                <div className="flex justify-end gap-3">
                  <ModalClose />
                  <button className="btn">Lưu thay đổi</button>
                </div>
              </form>
            </Modal>
          }
        >
          <dl className="grid gap-5 text-sm sm:grid-cols-2 lg:grid-cols-4">
            <Info label="Hãng vận chuyển" value={carrierName || "Chưa chọn"} />
            <Info label="Mã vận đơn" value={order.trackingNo || "—"} />
            <Info
              label="Phí ship shop trả"
              value={
                <span className="tabular-nums">
                  {formatVnd(order.shippingFee)}
                </span>
              }
            />
            <Info label="Ghi chú" value={order.note || "—"} />
          </dl>
        </Card>

        <Card title="Lịch sử">
          <ol className="space-y-5">
            {order.history.map((h, i) => (
              <li key={h.id} className="relative flex gap-4">
                {i < order.history.length - 1 && (
                  <span
                    aria-hidden
                    className="absolute top-8 bottom-[-20px] left-4 w-px bg-gray-200"
                  />
                )}
                <span className="grid size-8 shrink-0 place-items-center rounded-full bg-cobalt/8 text-cobalt">
                  <TimeIcon aria-hidden className="size-4" />
                </span>
                <div className="pt-1 text-sm">
                  <p>
                    {h.from ? (
                      <span className="text-ink-soft">
                        {STATUS_LABEL[h.from]} sang{" "}
                      </span>
                    ) : null}
                    <b className="font-semibold text-ink">
                      {STATUS_LABEL[h.to]}
                    </b>
                  </p>
                  <p className="mt-0.5 text-xs text-ink-soft tabular-nums">
                    {formatDateTime(h.createdAt)}
                    {h.note && ` · ${h.note}`}
                  </p>
                </div>
              </li>
            ))}
          </ol>
        </Card>
      </div>
    </div>
  );
}

const CARRIERS = [
  { value: "GHN", label: "GHN" },
  { value: "GHTK", label: "GHTK" },
  { value: "VTP", label: "Viettel Post" },
  { value: "JT", label: "J&T" },
  { value: "SPX", label: "SPX" },
];

function Info({
  label,
  value,
  wide,
}: {
  label: string;
  value: React.ReactNode;
  wide?: boolean;
}) {
  return (
    <div className={wide ? "sm:col-span-2" : ""}>
      <dt className="text-xs text-ink-soft">{label}</dt>
      <dd className="mt-1 font-medium break-words text-ink">{value}</dd>
    </div>
  );
}
