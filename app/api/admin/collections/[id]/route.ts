import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { isAdminAuthenticated } from "@/lib/admin-auth";

type Ctx = { params: Promise<{ id: string }> };

export async function GET(_req: NextRequest, ctx: Ctx) {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const { id } = await ctx.params;
  try {
    const collection = await prisma.productCollection.findUnique({
      where: { id },
      include: {
        products: {
          select: { id: true, name: true, slug: true, isActive: true },
          orderBy: { sortOrder: "asc" },
        },
      },
    });
    if (!collection) {
      return NextResponse.json({ error: "یافت نشد" }, { status: 404 });
    }
    return NextResponse.json({ collection });
  } catch {
    return NextResponse.json({ error: "خطا" }, { status: 500 });
  }
}

export async function PUT(req: NextRequest, ctx: Ctx) {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const { id } = await ctx.params;
  try {
    const body = await req.json();
    const { name, description, image, isActive, sortOrder, productIds } = body;

    const collection = await prisma.productCollection.update({
      where: { id },
      data: {
        ...(name !== undefined && { name: String(name).trim() }),
        ...(description !== undefined && { description: description || null }),
        ...(image !== undefined && { image: image || null }),
        ...(isActive !== undefined && { isActive: !!isActive }),
        ...(sortOrder !== undefined && { sortOrder: Number(sortOrder) || 0 }),
      },
    });

    if (Array.isArray(productIds)) {
      await prisma.product.updateMany({
        where: { collectionId: id },
        data: { collectionId: null },
      });
      if (productIds.length) {
        await prisma.product.updateMany({
          where: { id: { in: productIds } },
          data: { collectionId: id },
        });
      }
    }

    return NextResponse.json({ collection });
  } catch (e: any) {
    console.error(e);
    if (e?.code === "P2025") {
      return NextResponse.json({ error: "یافت نشد" }, { status: 404 });
    }
    return NextResponse.json({ error: "خطا در ذخیره" }, { status: 500 });
  }
}

export async function DELETE(_req: NextRequest, ctx: Ctx) {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const { id } = await ctx.params;
  try {
    await prisma.product.updateMany({
      where: { collectionId: id },
      data: { collectionId: null },
    });
    await prisma.productCollection.delete({ where: { id } });
    return NextResponse.json({ success: true });
  } catch (e: any) {
    if (e?.code === "P2025") {
      return NextResponse.json({ error: "یافت نشد" }, { status: 404 });
    }
    return NextResponse.json({ error: "خطا در حذف" }, { status: 500 });
  }
}
