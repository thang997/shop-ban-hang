import { after, type NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { db } from "@/lib/db";
import { normalizePhone } from "@/lib/format";
import { notifyNewLead } from "@/lib/notify";

const optionalText = (max: number) => z.string().trim().max(max).optional().or(z.literal("").transform(() => undefined));

const LeadSchema = z.object({
  contact: z.string().trim().min(5, "Nhập số điện thoại hoặc email").max(120),
  name: optionalText(100),
  message: optionalText(500),
  productId: optionalText(40),
  sourceUrl: optionalText(1000),
  utm_source: optionalText(200),
  utm_campaign: optionalText(200),
  website: z.string().optional(), // ô bẫy bot
});

/** Khách để lại SĐT hoặc email nhờ shop tư vấn. */
export async function POST(request: NextRequest) {
  const parsed = LeadSchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) {
    return NextResponse.json({ ok: false, error: parsed.error.issues[0]?.message ?? "Dữ liệu không hợp lệ" }, { status: 400 });
  }
  const data = parsed.data;
  if (data.website) return NextResponse.json({ ok: true });

  const isEmail = data.contact.includes("@");
  const contact = isEmail
    ? z.email().safeParse(data.contact.toLowerCase()).data
    : normalizePhone(data.contact);
  if (!contact) {
    return NextResponse.json(
      { ok: false, error: isEmail ? "Email chưa đúng" : "Số điện thoại chưa đúng" },
      { status: 400 },
    );
  }

  const product = data.productId
    ? await db.product.findUnique({ where: { id: data.productId }, select: { id: true } })
    : null;

  // gửi lại trong 30 phút -> không tạo trùng, không báo lại
  const recent = await db.lead.findFirst({
    where: { contact, createdAt: { gte: new Date(Date.now() - 30 * 60 * 1000) } },
  });
  if (recent) return NextResponse.json({ ok: true });

  const lead = await db.lead.create({
    data: {
      contact,
      isEmail,
      name: data.name,
      message: data.message,
      productId: product?.id,
      sourceUrl: data.sourceUrl,
      utmSource: data.utm_source,
      utmCampaign: data.utm_campaign,
    },
  });

  const siteUrl = request.nextUrl.origin;
  after(() => notifyNewLead(lead.id, siteUrl).catch((err) => console.error("[notify] lead", err)));
  return NextResponse.json({ ok: true });
}
