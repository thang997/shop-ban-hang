import { createHash } from "node:crypto";

/**
 * Gửi sự kiện lên Meta Conversions API (CAPI) từ server.
 * - Lead: khi khách gửi form COD (cùng eventId với Pixel để Meta bỏ trùng)
 * - Purchase: khi đơn GIAO THÀNH CÔNG -> Meta học tìm khách thật sự nhận hàng
 *
 * Chưa cấu hình META_PIXEL_ID / META_CAPI_TOKEN thì bỏ qua, không lỗi.
 */

const sha256 = (value: string) =>
  createHash("sha256").update(value.trim().toLowerCase()).digest("hex");

/** 0912345678 -> 84912345678 (định dạng Meta yêu cầu trước khi hash) */
const toE164Digits = (phone: string) => phone.replace(/\D/g, "").replace(/^0/, "84");

export type MetaEventInput = {
  eventName: "Lead" | "Purchase";
  eventId: string;
  eventTime?: Date;
  sourceUrl?: string | null;
  phone?: string | null;
  fullName?: string | null;
  clientIp?: string | null;
  userAgent?: string | null;
  fbc?: string | null;
  fbp?: string | null;
  value?: number;
};

export async function sendMetaEvent(input: MetaEventInput) {
  const pixelId = process.env.META_PIXEL_ID;
  const token = process.env.META_CAPI_TOKEN;
  if (!pixelId || !token) return { skipped: true as const };

  const version = process.env.META_GRAPH_VERSION || "v24.0";
  const [firstName, ...rest] = (input.fullName ?? "").trim().split(/\s+/).reverse();
  const lastName = rest.reverse().join(" ");

  const userData: Record<string, unknown> = {
    country: [sha256("vn")],
  };
  if (input.phone) userData.ph = [sha256(toE164Digits(input.phone))];
  if (firstName) userData.fn = [sha256(firstName)];
  if (lastName) userData.ln = [sha256(lastName)];
  if (input.clientIp) userData.client_ip_address = input.clientIp;
  if (input.userAgent) userData.client_user_agent = input.userAgent;
  if (input.fbc) userData.fbc = input.fbc;
  if (input.fbp) userData.fbp = input.fbp;

  const event: Record<string, unknown> = {
    event_name: input.eventName,
    event_time: Math.floor((input.eventTime ?? new Date()).getTime() / 1000),
    event_id: input.eventId,
    // Purchase gửi sau khi giao hàng -> không có trình duyệt -> system_generated
    action_source: input.eventName === "Purchase" ? "system_generated" : "website",
    user_data: userData,
  };
  if (input.sourceUrl) event.event_source_url = input.sourceUrl;
  if (input.value != null) event.custom_data = { value: input.value, currency: "VND" };

  const body: Record<string, unknown> = { data: [event], access_token: token };
  if (process.env.META_TEST_EVENT_CODE) body.test_event_code = process.env.META_TEST_EVENT_CODE;

  const res = await fetch(`https://graph.facebook.com/${version}/${pixelId}/events`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
  if (!res.ok) {
    console.error("[meta-capi]", input.eventName, res.status, await res.text());
  }
  return { skipped: false as const, ok: res.ok };
}
