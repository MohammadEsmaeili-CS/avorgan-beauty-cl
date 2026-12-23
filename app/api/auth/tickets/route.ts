import { NextRequest, NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/customer-auth";
import { prisma } from "@/lib/prisma";
import { generateTicketNumber } from "@/lib/utils";
import { notifyAdmin } from "@/lib/notifications";

export async function GET() {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const tickets = await prisma.ticket.findMany({
      where: { userId: user.id },
      orderBy: { updatedAt: "desc" },
      take: 50,
      include: {
        messages: {
          orderBy: { createdAt: "desc" },
          take: 1,
        },
        order: { select: { id: true, orderNumber: true } },
        _count: { select: { messages: true } },
      },
    });
    return NextResponse.json({ tickets });
  } catch (e) {
    console.error(e);
    return NextResponse.json({ error: "خطا" }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const body = await req.json();
    const subject = String(body.subject || "").trim();
    const message = String(body.message || "").trim();
    const orderId = body.orderId ? String(body.orderId) : null;
    const imageUrl = body.imageUrl ? String(body.imageUrl) : null;
    const priority = ["LOW", "NORMAL", "HIGH"].includes(body.priority)
      ? body.priority
      : "NORMAL";

    if (subject.length < 3 || subject.length > 120) {
      return NextResponse.json(
        { error: "موضوع باید بین ۳ تا ۱۲۰ کاراکتر باشد" },
        { status: 400 }
      );
    }
    if (message.length < 5 || message.length > 5000) {
      return NextResponse.json(
        { error: "پیام باید بین ۵ تا ۵۰۰۰ کاراکتر باشد" },
        { status: 400 }
      );
    }

    if (orderId) {
      const order = await prisma.order.findFirst({
        where: { id: orderId, userId: user.id },
      });
      if (!order) {
        return NextResponse.json({ error: "سفارش یافت نشد" }, { status: 400 });
      }
    }

    let ticketNumber = generateTicketNumber();
    for (let i = 0; i < 5; i++) {
      const exists = await prisma.ticket.findUnique({
        where: { ticketNumber },
      });
      if (!exists) break;
      ticketNumber = generateTicketNumber();
    }

    const ticket = await prisma.ticket.create({
      data: {
        ticketNumber,
        userId: user.id,
        subject,
        priority,
        orderId,
        messages: {
          create: {
            isAdmin: false,
            body: message,
            authorName: user.name || "مشتری",
            imageUrl,
          },
        },
      },
      include: {
        messages: true,
        order: { select: { id: true, orderNumber: true } },
      },
    });

    await notifyAdmin({
      type: "ticket_new",
      title: "تیکت جدید",
      body: `${subject} — ${user.name || user.phone || "مشتری"}`,
      href: `/admin/tickets/${ticket.id}`,
    });

    return NextResponse.json({ ticket }, { status: 201 });
  } catch (e) {
    console.error(e);
    return NextResponse.json({ error: "خطا در ایجاد تیکت" }, { status: 500 });
  }
}
