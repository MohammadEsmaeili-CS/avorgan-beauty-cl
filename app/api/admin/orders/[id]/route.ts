import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { isAdminAuthenticated } from "@/lib/admin-auth";

const ALLOWED = [
  "PENDING",
  "PAID",
  "PROCESSING",
  "SHIPPED",
  "DELIVERED",
  "CANCELLED",
  "REFUNDED",
] as const;

type Ctx = { params: Promise<{ id: string }> };

export async function GET(_req: NextRequest, ctx: Ctx) {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const { id } = await ctx.params;
  try {
    const order = await prisma.order.findUnique({
      where: { id },
      include: { items: true, user: { select: { id: true, email: true, name: true } } },
    });
    if (!order) {
      return NextResponse.json({ error: "یافت نشد" }, { status: 404 });
    }
    return NextResponse.json({ order });
  } catch {
    return NextResponse.json({ error: "خطا" }, { status: 500 });
  }
}

export async function PATCH(req: NextRequest, ctx: Ctx) {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const { id } = await ctx.params;

  try {
    const body = await req.json();
    const data: { status?: string; adminNote?: string | null } = {};

    if (body.status !== undefined) {
      if (!ALLOWED.includes(body.status)) {
        return NextResponse.json({ error: "وضعیت نامعتبر" }, { status: 400 });
      }
      data.status = body.status;
    }
    if (body.adminNote !== undefined) {
      data.adminNote = body.adminNote || null;
    }

    const order = await prisma.order.update({
      where: { id },
      data: data as any,
      include: { items: true },
    });

    return NextResponse.json({ order });
  } catch (e: any) {
    if (e?.code === "P2025") {
      return NextResponse.json({ error: "سفارش یافت نشد" }, { status: 404 });
    }
    console.error(e);
    return NextResponse.json({ error: "خطا در به‌روزرسانی" }, { status: 500 });
  }
}
