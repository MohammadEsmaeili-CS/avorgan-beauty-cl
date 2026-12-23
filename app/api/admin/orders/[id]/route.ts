import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { isAdminAuthenticated } from "@/lib/admin-auth";
import { notifyUser } from "@/lib/notifications";

const ALLOWED = [
  "PENDING",
  "PAID",
  "PROCESSING",
  "SHIPPED",
  "DELIVERED",
  "CANCELLED",
  "REFUNDED",
] as const;

const statusFa: Record<string, string> = {
  PENDING: "در انتظار",
  PAID: "پرداخت‌شده",
  PROCESSING: "آماده‌سازی",
  SHIPPED: "ارسال‌شده",
  DELIVERED: "تحویل‌شده",
  CANCELLED: "لغو شده",
  REFUNDED: "مسترد",
};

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

    const prev = await prisma.order.findUnique({ where: { id } });
    const order = await prisma.order.update({
      where: { id },
      data: data as any,
      include: { items: true },
    });

    if (
      data.status &&
      prev &&
      prev.status !== data.status &&
      order.userId
    ) {
      await notifyUser(order.userId, {
        type: "order_status",
        title: "به‌روزرسانی سفارش",
        body: `سفارش ${order.orderNumber}: ${statusFa[data.status] || data.status}`,
        href: `/order/${order.orderNumber}`,
      });
    }

    return NextResponse.json({ order });
  } catch (e: any) {
    if (e?.code === "P2025") {
      return NextResponse.json({ error: "سفارش یافت نشد" }, { status: 404 });
    }
    console.error(e);
    return NextResponse.json({ error: "خطا در به‌روزرسانی" }, { status: 500 });
  }
}
