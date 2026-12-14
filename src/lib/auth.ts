import { jwtVerify, SignJWT } from "jose";

/**
 * Đăng nhập admin đơn giản cho MVP: 1 mật khẩu (ADMIN_PASSWORD), phiên lưu
 * trong cookie ký bằng AUTH_SECRET. Khi có nhiều nhân viên thì thay bằng
 * bảng User + phân quyền.
 */
export const SESSION_COOKIE = "admin_session";
export const SESSION_MAX_AGE = 60 * 60 * 24 * 7; // 7 ngày

function secretKey() {
  const secret = process.env.AUTH_SECRET;
  if (!secret || secret.length < 32) {
    throw new Error("AUTH_SECRET chưa đặt hoặc ngắn hơn 32 ký tự (xem .env.example)");
  }
  return new TextEncoder().encode(secret);
}

export async function createSessionToken() {
  return new SignJWT({ role: "admin" })
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime(`${SESSION_MAX_AGE}s`)
    .sign(secretKey());
}

export async function isValidSession(token: string | undefined) {
  if (!token) return false;
  try {
    await jwtVerify(token, secretKey());
    return true;
  } catch {
    return false;
  }
}
