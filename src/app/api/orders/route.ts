import { after, type NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { normalizePhone } from "@/lib/format";
import { sendMetaEvent } from "@/lib/meta-capi";
import { notifyNewOrder } from "@/lib/notify";
import { createCodOrder, OrderError } from "@/lib/orders";

const optionalText = (max: number) => z.string().trim().max(max).optional().or(z.literal("").transform(() => undefined));

const OrderSchema = z.object({
  packageId: z.string().min(1),
  quantity: z.coerce.number().int().min(1).max(20).default(1),
  size: optionalText(40),
  name: z.string().trim().min(2, "Vui lòng nhập họ tên").max(100),
  phone: z.string().trim().min(9, "Vui lòng nhập số điện thoại"),
  address: z.string().trim().min(8, "Vui lòng nhập địa chỉ đầy đủ").max(300),
  note: optionalText(500),
  // chống bot: ô ẩn, người thật không điền
  website: z.string().optional(),
  // đo lường quảng cáo
  eventId: optionalText(100),
  sourceUrl: optionalText(1000),
  utm_source: optionalText(200),
  utm_medium: optionalText(200),
  utm_campaign: optionalText(200),
  utm_content: optionalText(200),
  utm_term: optionalText(200),
  fbclid: optionalText(500),
  fbc: optionalText(500),
  fbp: optionalText(200),
});

export async function POST(request: NextRequest) {
  const json = await request.json().catch(() => null);
  const parsed = OrderSchema.safeParse(json);
  if (!parsed.success) {
    return NextResponse.json(
      { ok: false, error: parsed.error.issues[0]?.message ?? "Dữ liệu không hợp lệ" },
      { status: 400 },
    );
  }
  const data = parsed.data;

  if (data.website) {
    // bot điền ô ẩn -> giả vờ thành công, không lưu
    return NextResponse.json({ ok: true, code: "OK" });
  }

  const phone = normalizePhone(data.phone);
  if (!phone) {
    return NextResponse.json({ ok: false, error: "Số điện thoại không hợp lệ" }, { status: 400 });
  }

  const clientIp = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || undefined;
  const userAgent = request.headers.get("user-agent") ?? undefined;

  try {
    const { order, duplicate } = await createCodOrder({
      packageId: data.packageId,
      quantity: data.quantity,
      size: data.size,
      name: data.name,
      phone,
      address: data.address,
      note: data.note,
      utm: {
        source: data.utm_source,
        medium: data.utm_medium,
        campaign: data.utm_campaign,
        content: data.utm_content,
        term: data.utm_term,
      },
      fbclid: data.fbclid,
      fbc: data.fbc,
      fbp: data.fbp,
      clientIp,
      userAgent,
    });

    if (!duplicate) {
      // báo chủ shop qua Zalo/Telegram, chạy sau khi đã trả lời khách
      const siteUrl = request.nextUrl.origin;
      after(() => notifyNewOrder(order.id, siteUrl).catch((err) => console.error("[notify]", err)));
    }

    if (!duplicate && data.eventId) {
      // gửi sau khi đã trả lời khách -> form không bị chậm
      after(() =>
        sendMetaEvent({
          eventName: "Lead",
          eventId: data.eventId!,
          sourceUrl: data.sourceUrl,
          phone,
          fullName: data.name,
          clientIp,
          userAgent,
          fbc: data.fbc,
          fbp: data.fbp,
          value: order.codAmount,
        }).catch((err) => console.error("[meta-capi] Lead", err)),
      );
    }

    return NextResponse.json({ ok: true, code: order.code });
  } catch (err) {
    if (err instanceof OrderError) {
      return NextResponse.json({ ok: false, error: err.message }, { status: 400 });
    }
    console.error("[api/orders]", err);
    return NextResponse.json(
      { ok: false, error: "Có lỗi xảy ra, vui lòng thử lại hoặc gọi hotline" },
      { status: 500 },
    );
  }
}
