import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { isAdminAuthenticated } from "@/lib/admin-auth";

function slugify(text: string): string {
  return (
    text
      .trim()
      .toLowerCase()
      .replace(/[\s_]+/g, "-")
      .replace(/[^\u0600-\u06FFa-z0-9-]/gi, "")
      .replace(/-+/g, "-")
      .replace(/^-|-$/g, "") || `collection-${Date.now()}`
  );
}

export async function GET() {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  try {
    const collections = await prisma.productCollection.findMany({
      orderBy: { sortOrder: "asc" },
      include: {
        _count: { select: { products: true } },
      },
    });
    return NextResponse.json({ collections });
  } catch (e) {
    console.error(e);
    return NextResponse.json({ error: "خطا" }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  try {
    const body = await req.json();
    const { name, description, image, isActive, sortOrder, productIds } = body;
    if (!name?.trim()) {
      return NextResponse.json({ error: "نام الزامی است" }, { status: 400 });
    }
    let slug = slugify(name);
    const existing = await prisma.productCollection.findUnique({ where: { slug } });
    if (existing) slug = `${slug}-${Date.now().toString().slice(-4)}`;

    const collection = await prisma.productCollection.create({
      data: {
        name: name.trim(),
        slug,
        description: description || null,
        image: image || null,
        isActive: isActive !== false,
        sortOrder: Number(sortOrder) || 0,
      },
    });

    if (Array.isArray(productIds) && productIds.length) {
      await prisma.product.updateMany({
        where: { id: { in: productIds } },
        data: { collectionId: collection.id },
      });
    }

    return NextResponse.json({ collection });
  } catch (e) {
    console.error(e);
    return NextResponse.json({ error: "خطا در ایجاد مجموعه" }, { status: 500 });
  }
}
