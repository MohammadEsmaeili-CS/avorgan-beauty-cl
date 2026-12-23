import { createHmac, timingSafeEqual } from "crypto";
import { cookies } from "next/headers";
import { getCurrentUser } from "@/lib/customer-auth";

const COOKIE_NAME = "avorgan_admin";
const TOKEN_PURPOSE = "avorgan-admin-session-v1";

export type AdminLevel = "owner" | "admin" | "support";

export function getAdminPassword(): string {
  return process.env.ADMIN_PASSWORD || "";
}

export function isAdminLoginEnabled(): boolean {
  return getAdminPassword().length > 0;
}

function getSigningKey(): string {
  return process.env.AUTH_SECRET || getAdminPassword();
}

function cookieSecure(): boolean {
  if (process.env.COOKIE_SECURE === "true") return true;
  if (process.env.COOKIE_SECURE === "false") return false;
  return false;
}

function buildAdminToken(): string {
  return createHmac("sha256", getSigningKey()).update(TOKEN_PURPOSE).digest("hex");
}

export function safeEqual(a: string, b: string): boolean {
  const bufA = Buffer.from(a);
  const bufB = Buffer.from(b);
  if (bufA.length !== bufB.length) return false;
  return timingSafeEqual(bufA, bufB);
}

/** رمز اصلی سایت (صاحب فروشگاه) */
export async function isOwnerAuthenticated(): Promise<boolean> {
  if (!isAdminLoginEnabled()) return false;
  const cookieStore = await cookies();
  const token = cookieStore.get(COOKIE_NAME)?.value;
  if (!token) return false;
  return safeEqual(token, buildAdminToken());
}

/**
 * سطح دسترسی پنل:
 * - owner: ورود با ADMIN_PASSWORD
 * - admin: کاربر با نقش ADMIN
 * - support: کاربر با نقش SUPPORT (سفارش و تیکت)
 */
export async function getAdminAccess(): Promise<{
  ok: boolean;
  level: AdminLevel | null;
  userId?: string;
}> {
  if (await isOwnerAuthenticated()) {
    return { ok: true, level: "owner" };
  }

  const user = await getCurrentUser();
  if (!user) return { ok: false, level: null };

  if (user.role === "ADMIN") {
    return { ok: true, level: "admin", userId: user.id };
  }
  if (user.role === "SUPPORT") {
    return { ok: true, level: "support", userId: user.id };
  }

  return { ok: false, level: null };
}

/** هر کسی که به پنل دسترسی دارد (owner/admin/support) */
export async function isAdminAuthenticated(): Promise<boolean> {
  const access = await getAdminAccess();
  return access.ok;
}

/** فقط owner یا ADMIN — برای محصولات، تنظیمات، نقش‌ها */
export async function requireFullAdmin(): Promise<boolean> {
  const access = await getAdminAccess();
  return access.ok && (access.level === "owner" || access.level === "admin");
}

export function adminCookieOptions(maxAge = 60 * 60 * 24 * 7) {
  return {
    name: COOKIE_NAME,
    value: buildAdminToken(),
    httpOnly: true,
    secure: cookieSecure(),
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
    secure: cookieSecure(),
    sameSite: "lax" as const,
    path: "/",
    maxAge: 0,
  };
}

/** مسیرهایی که SUPPORT اجازه دارد */
export const SUPPORT_ALLOWED_PREFIXES = [
  "/admin",
  "/admin/orders",
  "/admin/tickets",
  "/admin/notifications",
];

export function isSupportAllowedPath(pathname: string): boolean {
  if (pathname === "/admin") return true;
  return SUPPORT_ALLOWED_PREFIXES.some(
    (p) => p !== "/admin" && (pathname === p || pathname.startsWith(p + "/"))
  );
}
