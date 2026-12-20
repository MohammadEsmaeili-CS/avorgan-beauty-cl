import { createHmac, timingSafeEqual } from "crypto";
import { cookies } from "next/headers";

const COOKIE_NAME = "avorgan_admin";
const TOKEN_PURPOSE = "avorgan-admin-session-v1";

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
