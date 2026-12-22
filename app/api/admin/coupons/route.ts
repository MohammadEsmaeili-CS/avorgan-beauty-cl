import { NextRequest, NextResponse } from "next/server";
import { isAdminAuthenticated } from "@/lib/admin-auth";
import { prisma } from "@/lib/prisma";

export async function GET() {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const coupons = await prisma.coupon.findMany({ orderBy: { createdAt: "desc" } });
  return NextResponse.json({ coupons });
}

export async function POST(req: NextRequest) {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  try {
    const body = await req.json();
    const code = String(body.code || "").trim().toUpperCase();
    if (!code) {
      return NextResponse.json({ error: "کد الزامی است" }, { status: 400 });
    }
    const type = body.type === "FIXED" ? "FIXED" : "PERCENT";
    const value = parseInt(body.value, 10) || 0;
    if (value <= 0) {
      return NextResponse.json({ error: "مقدار نامعتبر" }, { status: 400 });
    }

    const coupon = await prisma.coupon.create({
      data: {
        code,
        type,
        value,
        minOrder: parseInt(body.minOrder, 10) || 0,
        maxUses: body.maxUses ? parseInt(body.maxUses, 10) : null,
        expiresAt: body.expiresAt ? new Date(body.expiresAt) : null,
        isActive: body.isActive !== false,
      },
    });
    return NextResponse.json({ coupon });
  } catch (e: any) {
    if (e?.code === "P2002") {
      return NextResponse.json({ error: "این کد قبلاً وجود دارد" }, { status: 409 });
    }
    console.error(e);
    return NextResponse.json({ error: "خطا" }, { status: 500 });
  }
}
