import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import {
  hashPassword,
  createSessionToken,
  userCookieOptions,
} from "@/lib/customer-auth";
import { isValidIranMobile, normalizePhone } from "@/lib/phone";

const schema = z.object({
  name: z.string().min(2, "نام حداقل ۲ کاراکتر باشد"),
  phone: z.string().min(10, "شماره موبایل معتبر نیست"),
  password: z.string().min(6, "رمز عبور حداقل ۶ کاراکتر باشد"),
  email: z.string().email().optional().or(z.literal("")),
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
    if (!isValidIranMobile(phone)) {
      return NextResponse.json(
        { error: "شماره موبایل معتبر نیست (مثال: ۰۹۱۲۱۲۳۴۵۶۷)" },
        { status: 400 }
      );
    }

    const email =
      parsed.data.email?.trim()
        ? parsed.data.email.trim().toLowerCase()
        : null;

    const existing = await prisma.user.findFirst({
      where: {
        OR: [{ phone }, ...(email ? [{ email }] : [])],
      },
    });
    if (existing) {
      return NextResponse.json(
        { error: "این شماره موبایل قبلاً ثبت شده است" },
        { status: 409 }
      );
    }

    const user = await prisma.user.create({
      data: {
        name: parsed.data.name,
        phone,
        email,
        passwordHash: hashPassword(parsed.data.password),
        role: "USER",
      },
      select: { id: true, name: true, phone: true, email: true },
    });

    const token = createSessionToken(user.id);
    const res = NextResponse.json({ success: true, user });
    const opts = userCookieOptions(token);
    res.cookies.set(opts.name, opts.value, opts);
    return res;
  } catch (e) {
    console.error("Register error:", e);
    return NextResponse.json({ error: "خطا در ثبت‌نام" }, { status: 500 });
  }
}
