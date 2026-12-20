import { createHmac, timingSafeEqual } from "crypto";
import { cookies } from "next/headers";

const COOKIE_NAME = "avorgan_admin";
const TOKEN_PURPOSE = "avorgan-admin-session-v1";

/**
 * رمز ادمین از متغیر محیطی خوانده می‌شود. اگر ست نشده باشد، ورود ادمین غیرفعال است
 * (رمز پیش‌فرض وجود ندارد).
 */
export function getAdminPassword(): string {
  return process.env.ADMIN_PASSWORD || "";
}

export function isAdminLoginEnabled(): boolean {
  return getAdminPassword().length > 0;
}

/** کلید امضای کوکی: AUTH_SECRET در صورت وجود، وگرنه از رمز ادمین مشتق می‌شود. */
function getSigningKey(): string {
  return process.env.AUTH_SECRET || getAdminPassword();
}

/** توکن امضاشده‌ای که به کوکی داده می‌شود؛ بدون دانستن کلید، قابل جعل نیست. */
function buildAdminToken(): string {
  return createHmac("sha256", getSigningKey()).update(TOKEN_PURPOSE).digest("hex");
}

export function safeEqual(a: string, b: string): boolean {
  const bufA = Buffer.from(a);
  const bufB = Buffer.from(b);
  if (bufA.length !== bufB.length) return false;
  return timingSafeEqual(bufA, bufB);
}

export async function isAdminAuthenticated(): Promise<boolean> {
  if (!isAdminLoginEnabled()) return false;
  const cookieStore = await cookies();
  const token = cookieStore.get(COOKIE_NAME)?.value;
  if (!token) return false;
  return safeEqual(token, buildAdminToken());
}

export function adminCookieOptions(maxAge = 60 * 60 * 24 * 7) {
  return {
    name: COOKIE_NAME,
    value: buildAdminToken(),
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax" as const,
    path: "/",
    maxAge,
  };
}

export function clearAdminCookieOptions() {
  return {
    name: COOKIE_NAME,
    value: "",
    httpOnly: true,
    path: "/",
    maxAge: 0,
  };
}
