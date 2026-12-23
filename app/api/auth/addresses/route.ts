import { NextRequest, NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/customer-auth";
import { prisma } from "@/lib/prisma";

export async function GET() {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  try {
    const addresses = await prisma.address.findMany({
      where: { userId: user.id },
      orderBy: [{ isDefault: "desc" }, { createdAt: "desc" }],
    });
    return NextResponse.json({ addresses });
  } catch (e) {
    console.error(e);
    return NextResponse.json({ error: "خطا" }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  try {
    const body = await req.json();
    const fullName = String(body.fullName || "").trim();
    const phone = String(body.phone || "").trim();
    const province = String(body.province || "").trim();
    const city = String(body.city || "").trim();
    const address = String(body.address || "").trim();
    const postalCode = body.postalCode ? String(body.postalCode).trim() : null;
    const title = body.title ? String(body.title).trim() : null;
    const isDefault = Boolean(body.isDefault);

    if (fullName.length < 2 || phone.length < 10 || !province || !city || address.length < 5) {
      return NextResponse.json({ error: "اطلاعات آدرس ناقص است" }, { status: 400 });
    }

    if (isDefault) {
      await prisma.address.updateMany({
        where: { userId: user.id },
        data: { isDefault: false },
      });
    }

    const count = await prisma.address.count({ where: { userId: user.id } });

    const created = await prisma.address.create({
      data: {
        userId: user.id,
        fullName,
        phone,
        province,
        city,
        address,
        postalCode,
        title,
        isDefault: isDefault || count === 0,
      },
    });

    return NextResponse.json({ address: created }, { status: 201 });
  } catch (e) {
    console.error(e);
    return NextResponse.json({ error: "خطا" }, { status: 500 });
  }
}
