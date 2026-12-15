import { OrderStatus } from "@/generated/prisma/enums";
import { db } from "@/lib/db";
import { formatVnd } from "@/lib/format";

/**
 * Báo đơn mới về điện thoại chủ shop qua Zalo Bot và/hoặc Telegram.
 * Kênh nào chưa khai đủ token + chat id thì bỏ qua, không lỗi.
 *
 *   ZALO_BOT_TOKEN, ZALO_CHAT_ID         (bot tạo trong Zalo: OA "Zalo Bot Manager")
 *   TELEGRAM_BOT_TOKEN, TELEGRAM_CHAT_ID (bot tạo qua @BotFather)
 *
 * Lấy chat id: npx tsx scripts/thong-bao.ts chat-id
 */

type Channel = { name: string; url: string; chatId: string; parseMode: string };

function channels(): Channel[] {
  const list: Channel[] = [];
  const { ZALO_BOT_TOKEN, ZALO_CHAT_ID, TELEGRAM_BOT_TOKEN, TELEGRAM_CHAT_ID } = process.env;
  if (ZALO_BOT_TOKEN && ZALO_CHAT_ID) {
    list.push({
      name: "zalo",
      url: `https://bot-api.zaloplatforms.com/bot${ZALO_BOT_TOKEN}/sendMessage`,
      chatId: ZALO_CHAT_ID,
      parseMode: "html",
    });
  }
  if (TELEGRAM_BOT_TOKEN && TELEGRAM_CHAT_ID) {
    list.push({
      name: "telegram",
      url: `https://api.telegram.org/bot${TELEGRAM_BOT_TOKEN}/sendMessage`,
      chatId: TELEGRAM_CHAT_ID,
      parseMode: "HTML",
    });
  }
  return list;
}

/** Thoát ký tự đặc biệt khi chèn chữ của khách vào tin HTML */
const esc = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

/** Gửi tin (HTML đơn giản: <b>, <i>) tới mọi kênh đã cấu hình. */
export async function sendNotification(html: string) {
  const list = channels();
  const results = await Promise.all(
    list.map(async (ch) => {
      try {
        const res = await fetch(ch.url, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ chat_id: ch.chatId, text: html.slice(0, 2000), parse_mode: ch.parseMode }),
          signal: AbortSignal.timeout(8000),
        });
        const body = (await res.json().catch(() => ({}))) as { ok?: boolean; description?: string };
        if (!res.ok || body.ok === false) {
          return { channel: ch.name, ok: false, error: body.description || `HTTP ${res.status}` };
        }
        return { channel: ch.name, ok: true };
      } catch (err) {
        return { channel: ch.name, ok: false, error: String(err) };
      }
    }),
  );
  for (const r of results) if (!r.ok) console.error(`[notify] ${r.channel}:`, r.error);
  return results;
}

const time = (d: Date) =>
  d.toLocaleString("vi-VN", { timeZone: "Asia/Ho_Chi_Minh", hour: "2-digit", minute: "2-digit", day: "2-digit", month: "2-digit" });

/** 0912000103 -> 0912 000 103 */
const prettyPhone = (p: string) => p.replace(/^(\d{4})(\d{3})(\d+)$/, "$1 $2 $3");

/** Lịch sử khách: cảnh báo bom hàng hoặc báo khách quen */
async function customerFlag(customerId: string, orderId: string) {
  const [customer, past] = await Promise.all([
    db.customer.findUnique({ where: { id: customerId }, select: { isBlacklist: true } }),
    db.order.groupBy({ by: ["status"], where: { customerId, id: { not: orderId } }, _count: true }),
  ]);
  const count = (s: OrderStatus) => past.find((p) => p.status === s)?._count ?? 0;
  const returned = count(OrderStatus.RETURNED);
  const received = count(OrderStatus.DELIVERED) + count(OrderStatus.PAID);
  if (customer?.isBlacklist) return "⛔ <b>KHÁCH TRONG DANH SÁCH ĐEN</b>";
  if (returned > 0) return `⚠️ <b>Từng hoàn ${returned} đơn</b> – gọi kỹ trước khi gửi`;
  if (received > 0) return `⭐ Khách quen – đã nhận ${received} đơn`;
  return "";
}

/** Soạn tin báo đơn mới. siteUrl dùng để kèm link mở đơn trong admin. */
export async function notifyNewOrder(orderId: string, siteUrl?: string) {
  if (channels().length === 0) return;
  const order = await db.order.findUnique({ where: { id: orderId }, include: { items: true } });
  if (!order) return;

  const flag = await customerFlag(order.customerId, order.id);
  const source = [order.utmSource, order.utmCampaign].filter(Boolean).join(" / ");
  const line = "━━━━━━━━━━━━";

  const parts = [
    `🛒 <b>ĐƠN MỚI · ${formatVnd(order.codAmount)}</b>`,
    line,
    `👤 <b>${esc(order.shipName)}</b>`,
    `📞 <b>${prettyPhone(order.shipPhone)}</b>`,
    ...order.items.map((i) => `📦 ${esc(i.label.replace(/ – /g, " · "))}`),
    `📍 ${esc(order.shipAddress)}`,
    order.note ? `📝 <i>${esc(order.note)}</i>` : "",
    flag,
    line,
    `<i>${order.code} · ${time(order.createdAt)}${source ? ` · ${esc(source)}` : ""}</i>`,
    siteUrl ? `👉 Mở đơn: ${siteUrl}/admin/don-hang/${order.id}` : "",
  ];
  await sendNotification(parts.filter(Boolean).join("\n"));
}

/** Báo khách để lại SĐT/email nhờ tư vấn. */
export async function notifyNewLead(leadId: string, siteUrl?: string) {
  if (channels().length === 0) return;
  const lead = await db.lead.findUnique({ where: { id: leadId }, include: { product: { select: { name: true } } } });
  if (!lead) return;

  const source = [lead.utmSource, lead.utmCampaign].filter(Boolean).join(" / ");
  const line = "━━━━━━━━━━━━";
  const parts = [
    `💬 <b>KHÁCH NHỜ TƯ VẤN</b>`,
    line,
    lead.name ? `👤 <b>${esc(lead.name)}</b>` : "",
    lead.isEmail ? `✉️ <b>${esc(lead.contact)}</b>` : `📞 <b>${prettyPhone(lead.contact)}</b>`,
    lead.product ? `👀 Đang xem: ${esc(lead.product.name)}` : "",
    lead.message ? `📝 <i>${esc(lead.message)}</i>` : "",
    line,
    `<i>${time(lead.createdAt)}${source ? ` · ${esc(source)}` : ""}</i>`,
    siteUrl ? `👉 Danh sách gọi lại: ${siteUrl}/admin` : "",
  ];
  await sendNotification(parts.filter(Boolean).join("\n"));
}
