import { NextResponse } from "next/server";
import { clearUserCookieOptions } from "@/lib/customer-auth";

export async function POST() {
  const res = NextResponse.json({ success: true });
  const opts = clearUserCookieOptions();
  res.cookies.set(opts.name, opts.value, opts);
  return res;
}
