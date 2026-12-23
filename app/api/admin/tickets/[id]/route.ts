import { NextRequest, NextResponse } from "next/server";
import { isAdminAuthenticated } from "@/lib/admin-auth";
import { prisma } from "@/lib/prisma";

type Ctx = { params: Promise<{ id: string }> };

export async function GET(_req: NextRequest, ctx: Ctx) {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id } = await ctx.params;

  try {
    const ticket = await prisma.ticket.findUnique({
      where: { id },
      include: {
        user: { select: { id: true, name: true, phone: true, email: true } },
        order: { select: { id: true, orderNumber: true, status: true } },
        messages: { orderBy: { createdAt: "asc" } },
      },
    });
    if (!ticket) {
      return NextResponse.json({ error: "یافت نشد" }, { status: 404 });
    }
    return NextResponse.json({ ticket });
  } catch (e) {
    console.error(e);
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
    const data: {
      status?: string;
      priority?: string;
      closedAt?: Date | null;
    } = {};

    if (body.status !== undefined) {
      if (!["OPEN", "ANSWERED", "WAITING", "CLOSED"].includes(body.status)) {
        return NextResponse.json({ error: "وضعیت نامعتبر" }, { status: 400 });
      }
      data.status = body.status;
      data.closedAt = body.status === "CLOSED" ? new Date() : null;
    }

    if (body.priority !== undefined) {
      if (!["LOW", "NORMAL", "HIGH"].includes(body.priority)) {
        return NextResponse.json({ error: "اولویت نامعتبر" }, { status: 400 });
      }
      data.priority = body.priority;
    }

    const ticket = await prisma.ticket.update({
      where: { id },
      data: data as any,
      include: {
        user: { select: { id: true, name: true, phone: true, email: true } },
        order: { select: { id: true, orderNumber: true, status: true } },
        messages: { orderBy: { createdAt: "asc" } },
      },
    });

    return NextResponse.json({ ticket });
  } catch (e: any) {
    if (e?.code === "P2025") {
      return NextResponse.json({ error: "یافت نشد" }, { status: 404 });
    }
    console.error(e);
    return NextResponse.json({ error: "خطا" }, { status: 500 });
  }
}
