// Công cụ cài đặt thông báo đơn mới qua Zalo Bot / Telegram.
//   npx tsx scripts/thong-bao.ts chat-id   -> in chat id của người vừa nhắn cho bot
//   npx tsx scripts/thong-bao.ts thu       -> gửi một tin thử tới các kênh đã khai
// Đọc token từ .env (ZALO_BOT_TOKEN / TELEGRAM_BOT_TOKEN, ZALO_CHAT_ID / TELEGRAM_CHAT_ID).
import "dotenv/config";

const { ZALO_BOT_TOKEN, ZALO_CHAT_ID, TELEGRAM_BOT_TOKEN, TELEGRAM_CHAT_ID } = process.env;

const zalo = (method: string) => `https://bot-api.zaloplatforms.com/bot${ZALO_BOT_TOKEN}/${method}`;
const tele = (method: string) => `https://api.telegram.org/bot${TELEGRAM_BOT_TOKEN}/${method}`;

async function post(url: string, body: unknown) {
  const res = await fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
    signal: AbortSignal.timeout(40_000),
  });
  return (await res.json().catch(() => ({ ok: false, description: `HTTP ${res.status}` }))) as Record<string, unknown>;
}

type Chat = { id?: string | number; chat_type?: string; type?: string; title?: string };
type Msg = { chat?: Chat; from?: { display_name?: string; first_name?: string }; text?: string };

async function chatId() {
  if (!ZALO_BOT_TOKEN && !TELEGRAM_BOT_TOKEN) {
    console.log("Chưa có ZALO_BOT_TOKEN hoặc TELEGRAM_BOT_TOKEN trong .env");
    return;
  }
  if (ZALO_BOT_TOKEN) {
    console.log("Zalo: đang chờ tin nhắn (nhắn một câu bất kỳ cho bot trong 30 giây)...");
    const r = await post(zalo("getUpdates"), { timeout: 30 });
    const items = (Array.isArray(r.result) ? r.result : r.result ? [r.result] : []) as { message?: Msg }[];
    if (!r.ok && !items.length) console.log("  Lỗi:", r.description ?? r.error_code ?? JSON.stringify(r));
    for (const u of items) {
      const m = u.message;
      if (m?.chat?.id) console.log(`  ZALO_CHAT_ID=${m.chat.id}   (${m.chat.chat_type ?? ""} – ${m.from?.display_name ?? ""}: "${m.text ?? ""}")`);
    }
    if (r.ok && !items.length) console.log("  Chưa thấy tin nào. Nhắn cho bot rồi chạy lại.");
  }
  if (TELEGRAM_BOT_TOKEN) {
    const r = await post(tele("getUpdates"), {});
    const items = (Array.isArray(r.result) ? r.result : []) as { message?: Msg }[];
    if (!r.ok) console.log("Telegram lỗi:", r.description);
    const seen = new Set<string>();
    for (const u of items) {
      const c = u.message?.chat;
      if (!c?.id || seen.has(String(c.id))) continue;
      seen.add(String(c.id));
      console.log(`Telegram: TELEGRAM_CHAT_ID=${c.id}   (${c.type ?? ""} – ${c.title ?? u.message?.from?.first_name ?? ""})`);
    }
    if (r.ok && !items.length) console.log("Telegram: chưa thấy tin nào. Nhắn /start cho bot (hoặc thêm bot vào nhóm và nhắn) rồi chạy lại.");
  }
}

async function test() {
  const text = "Thử thông báo đơn mới từ web shop. Nếu bạn đọc được tin này là đã cài xong.";
  let any = false;
  if (ZALO_BOT_TOKEN && ZALO_CHAT_ID) {
    any = true;
    const r = await post(zalo("sendMessage"), { chat_id: ZALO_CHAT_ID, text });
    console.log("Zalo:", r.ok ? "đã gửi" : `lỗi ${r.error_code ?? ""} ${r.description ?? ""}`);
  }
  if (TELEGRAM_BOT_TOKEN && TELEGRAM_CHAT_ID) {
    any = true;
    const r = await post(tele("sendMessage"), { chat_id: TELEGRAM_CHAT_ID, text });
    console.log("Telegram:", r.ok ? "đã gửi" : `lỗi ${r.description ?? ""}`);
  }
  if (!any) console.log("Chưa khai đủ token + chat id cho kênh nào trong .env");
}

const cmd = process.argv[2];
(cmd === "chat-id" ? chatId() : cmd === "thu" ? test() : Promise.resolve(console.log("Dùng: chat-id | thu"))).catch((err) => {
  console.error(err);
  process.exit(1);
});
