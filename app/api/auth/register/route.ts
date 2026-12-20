import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import {
  hashPassword,
  createSessionToken,
  userCookieOptions,
} from "@/lib/customer-auth";

const schema = z.object({
  name: z.string().min(2, "نام حداقل ۲ کاراکتر باشد"),
  email: z.string().email("ایمیل معتبر نیست"),
  phone: z.string().min(10, "شماره موبایل معتبر نیست").optional().or(z.literal("")),
  password: z.string().min(6, "رمز عبور حداقل ۶ کاراکتر باشد"),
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

    const { name, email, password } = parsed.data;
    const phone = parsed.data.phone?.trim() || null;
    const emailNorm = email.trim().toLowerCase();

    const existing = await prisma.user.findFirst({
      where: {
        OR: [
          { email: emailNorm },
          ...(phone ? [{ phone }] : []),
        ],
      },
    });
    if (existing) {
      return NextResponse.json(
        { error: "این ایمیل یا موبایل قبلاً ثبت شده است" },
        { status: 409 }
      );
    }

    const user = await prisma.user.create({
      data: {
        name,
        email: emailNorm,
        phone,
        passwordHash: hashPassword(password),
        role: "USER",
      },
      select: { id: true, name: true, email: true, phone: true },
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
