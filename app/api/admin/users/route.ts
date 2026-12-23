import { NextRequest, NextResponse } from "next/server";
import { isAdminAuthenticated, requireFullAdmin } from "@/lib/admin-auth";
import { prisma } from "@/lib/prisma";

export async function GET() {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const [users, totalUsers, totalOrders, staff] = await Promise.all([
      prisma.user.findMany({
        where: { role: "USER" },
        orderBy: { createdAt: "desc" },
        select: {
          id: true,
          name: true,
          phone: true,
          email: true,
          role: true,
          createdAt: true,
          _count: { select: { orders: true } },
        },
        take: 200,
      }),
      prisma.user.count({ where: { role: "USER" } }),
      prisma.order.count(),
      prisma.user.findMany({
        where: { role: { in: ["ADMIN", "SUPPORT"] } },
        orderBy: { createdAt: "desc" },
        select: {
          id: true,
          name: true,
          phone: true,
          email: true,
          role: true,
          createdAt: true,
        },
      }),
    ]);

    return NextResponse.json({
      totalUsers,
      totalOrders,
      staff,
      users: users.map((u) => ({
        id: u.id,
        name: u.name,
        phone: u.phone,
        email: u.email,
        role: u.role,
        createdAt: u.createdAt,
        ordersCount: u._count.orders,
      })),
    });
  } catch (e) {
    console.error(e);
    return NextResponse.json({ error: "خطا" }, { status: 500 });
  }
}

export async function PATCH(req: NextRequest) {
  if (!(await requireFullAdmin())) {
    return NextResponse.json(
      { error: "فقط مدیر کامل می‌تواند نقش را تغییر دهد" },
      { status: 403 }
    );
  }

  try {
    const body = await req.json();
    const userId = String(body.userId || "");
    const role = String(body.role || "");

    if (!userId || !["USER", "ADMIN", "SUPPORT"].includes(role)) {
      return NextResponse.json({ error: "داده نامعتبر" }, { status: 400 });
    }

    const user = await prisma.user.update({
      where: { id: userId },
      data: { role: role as any },
      select: {
        id: true,
        name: true,
        phone: true,
        email: true,
        role: true,
      },
    });

    return NextResponse.json({ user });
  } catch (e: any) {
    if (e?.code === "P2025") {
      return NextResponse.json({ error: "کاربر یافت نشد" }, { status: 404 });
    }
    console.error(e);
    return NextResponse.json({ error: "خطا" }, { status: 500 });
  }
}
