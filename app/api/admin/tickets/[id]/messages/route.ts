import { NextRequest, NextResponse } from "next/server";
import { isAdminAuthenticated } from "@/lib/admin-auth";
import { prisma } from "@/lib/prisma";
import { notifyUser } from "@/lib/notifications";

type Ctx = { params: Promise<{ id: string }> };

export async function POST(req: NextRequest, ctx: Ctx) {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id } = await ctx.params;

  try {
    const body = await req.json();
    const message = String(body.message || "").trim();
    const imageUrl = body.imageUrl ? String(body.imageUrl) : null;

    if (message.length < 1 || message.length > 5000) {
      return NextResponse.json(
        { error: "پیام نامعتبر است" },
        { status: 400 }
      );
    }

    const ticket = await prisma.ticket.findUnique({ where: { id } });
    if (!ticket) {
      return NextResponse.json({ error: "یافت نشد" }, { status: 404 });
    }

    const [msg] = await prisma.$transaction([
      prisma.ticketMessage.create({
        data: {
          ticketId: id,
          isAdmin: true,
          body: message,
          authorName: "پشتیبانی آوورگان",
          imageUrl,
        },
      }),
      prisma.ticket.update({
        where: { id },
        data: {
          status: "ANSWERED",
          closedAt: null,
          updatedAt: new Date(),
        },
      }),
    ]);

    await notifyUser(ticket.userId, {
      type: "ticket_reply",
      title: "پاسخ پشتیبانی",
      body: `تیکت «${ticket.subject}» پاسخ داده شد`,
      href: `/account/tickets/${ticket.id}`,
    });

    return NextResponse.json({ message: msg }, { status: 201 });
  } catch (e) {
    console.error(e);
    return NextResponse.json({ error: "خطا" }, { status: 500 });
  }
}
