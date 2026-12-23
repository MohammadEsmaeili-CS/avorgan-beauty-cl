import { NextRequest, NextResponse } from "next/server";
import { isAdminAuthenticated } from "@/lib/admin-auth";
import { prisma } from "@/lib/prisma";

export async function GET(req: NextRequest) {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const { searchParams } = new URL(req.url);
    const status = searchParams.get("status");
    const priority = searchParams.get("priority");
    const q = searchParams.get("q")?.trim();

    const where: any = {};
    if (status && ["OPEN", "ANSWERED", "WAITING", "CLOSED"].includes(status)) {
      where.status = status;
    }
    if (priority && ["LOW", "NORMAL", "HIGH"].includes(priority)) {
      where.priority = priority;
    }
    if (q) {
      where.OR = [
        { ticketNumber: { contains: q, mode: "insensitive" } },
        { subject: { contains: q, mode: "insensitive" } },
        { user: { name: { contains: q, mode: "insensitive" } } },
        { user: { phone: { contains: q } } },
      ];
    }

    const tickets = await prisma.ticket.findMany({
      where,
      orderBy: [{ priority: "desc" }, { updatedAt: "desc" }],
      take: 100,
      include: {
        user: { select: { id: true, name: true, phone: true, email: true } },
        order: { select: { id: true, orderNumber: true } },
        messages: {
          orderBy: { createdAt: "desc" },
          take: 1,
        },
        _count: { select: { messages: true } },
      },
    });

    const openCount = await prisma.ticket.count({
      where: { status: { in: ["OPEN", "WAITING"] } },
    });

    return NextResponse.json({ tickets, openCount });
  } catch (e) {
    console.error(e);
    return NextResponse.json({ error: "خطا" }, { status: 500 });
  }
}
