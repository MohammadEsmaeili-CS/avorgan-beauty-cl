import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import {
  verifyPassword,
  createSessionToken,
  userCookieOptions,
} from "@/lib/customer-auth";
import { normalizePhone } from "@/lib/phone";

const schema = z.object({
  phone: z.string().min(10, "شماره موبایل را وارد کنید"),
  password: z.string().min(1, "رمز عبور را وارد کنید"),
});

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const parsed = schema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.errors[0]?.message || "اطلاعات نامعتبر" },
        { status: 400 }
      );
    }

    const phone = normalizePhone(parsed.data.phone);
    const user = await prisma.user.findUnique({ where: { phone } });
    if (!user || !verifyPassword(parsed.data.password, user.passwordHash)) {
      return NextResponse.json(
        { error: "شماره موبایل یا رمز عبور اشتباه است" },
        { status: 401 }
      );
    }

    const token = createSessionToken(user.id);
    const res = NextResponse.json({
      success: true,
      user: {
        id: user.id,
        name: user.name,
        phone: user.phone,
        email: user.email,
      },
    });
    const opts = userCookieOptions(token);
    res.cookies.set(opts.name, opts.value, opts);
    return res;
  } catch (e) {
    console.error("Login error:", e);
    return NextResponse.json({ error: "خطا در ورود" }, { status: 500 });
  }
}
