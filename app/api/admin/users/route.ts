import { NextResponse } from "next/server";
import { isAdminAuthenticated } from "@/lib/admin-auth";
import { prisma } from "@/lib/prisma";

export async function GET() {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const [users, totalUsers, totalOrders] = await Promise.all([
      prisma.user.findMany({
        where: { role: "USER" },
        orderBy: { createdAt: "desc" },
        select: {
          id: true,
          name: true,
          phone: true,
          email: true,
          createdAt: true,
          _count: { select: { orders: true } },
        },
        take: 200,
      }),
      prisma.user.count({ where: { role: "USER" } }),
      prisma.order.count(),
    ]);

    return NextResponse.json({
      totalUsers,
      totalOrders,
      users: users.map((u) => ({
        id: u.id,
        name: u.name,
        phone: u.phone,
        email: u.email,
        createdAt: u.createdAt,
        ordersCount: u._count.orders,
      })),
    });
  } catch (e) {
    console.error(e);
    return NextResponse.json({ error: "خطا" }, { status: 500 });
  }
}
