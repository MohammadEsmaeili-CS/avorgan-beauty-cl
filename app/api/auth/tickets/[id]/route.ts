import { NextRequest, NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/customer-auth";
import { prisma } from "@/lib/prisma";

type Ctx = { params: Promise<{ id: string }> };

export async function GET(_req: NextRequest, ctx: Ctx) {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id } = await ctx.params;

  try {
    const ticket = await prisma.ticket.findFirst({
      where: { id, userId: user.id },
      include: {
        messages: { orderBy: { createdAt: "asc" } },
        order: { select: { id: true, orderNumber: true } },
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
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id } = await ctx.params;

  try {
    const body = await req.json();
    const ticket = await prisma.ticket.findFirst({
      where: { id, userId: user.id },
    });
    if (!ticket) {
      return NextResponse.json({ error: "یافت نشد" }, { status: 404 });
    }

    if (body.action === "close") {
      if (ticket.status === "CLOSED") {
        return NextResponse.json({ ticket });
      }
      const updated = await prisma.ticket.update({
        where: { id },
        data: { status: "CLOSED", closedAt: new Date() },
        include: {
          messages: { orderBy: { createdAt: "asc" } },
          order: { select: { id: true, orderNumber: true } },
        },
      });
      return NextResponse.json({ ticket: updated });
    }

    if (body.action === "reopen") {
      if (ticket.status !== "CLOSED") {
        return NextResponse.json({ ticket });
      }
      const updated = await prisma.ticket.update({
        where: { id },
        data: { status: "WAITING", closedAt: null },
        include: {
          messages: { orderBy: { createdAt: "asc" } },
          order: { select: { id: true, orderNumber: true } },
        },
      });
      return NextResponse.json({ ticket: updated });
    }

    return NextResponse.json({ error: "عملیات نامعتبر" }, { status: 400 });
  } catch (e) {
    console.error(e);
    return NextResponse.json({ error: "خطا" }, { status: 500 });
  }
}
