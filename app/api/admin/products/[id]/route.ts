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
    const product = await prisma.product.findUnique({
      where: { id },
      include: { category: true, collection: true },
    });
    if (!product) {
      return NextResponse.json({ error: "یافت نشد" }, { status: 404 });
    }
    return NextResponse.json({ product });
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
    const {
      name,
      description,
      price,
      compareAtPrice,
      stock,
      sku,
      features,
      isActive,
      isFeatured,
      categoryId,
      collectionId,
      images,
    } = body;

    const product = await prisma.product.update({
      where: { id },
      data: {
        ...(name !== undefined && { name }),
        ...(description !== undefined && { description }),
        ...(price !== undefined && { price: Number(price) }),
        ...(compareAtPrice !== undefined && {
          compareAtPrice: compareAtPrice ? Number(compareAtPrice) : null,
        }),
        ...(stock !== undefined && { stock: Number(stock) }),
        ...(sku !== undefined && { sku: sku || null }),
        ...(features !== undefined && {
          features: Array.isArray(features)
            ? features.filter(Boolean)
            : typeof features === "string"
              ? features.split("\n").map((s: string) => s.trim()).filter(Boolean)
              : [],
        }),
        ...(isActive !== undefined && { isActive: !!isActive }),
        ...(isFeatured !== undefined && { isFeatured: !!isFeatured }),
        ...(categoryId !== undefined && { categoryId: categoryId || null }),
        ...(collectionId !== undefined && {
          collectionId: collectionId || null,
        }),
        ...(images !== undefined && {
          images: Array.isArray(images) ? images.filter(Boolean) : [],
        }),
      },
    });

    return NextResponse.json({ product });
  } catch (e: any) {
    console.error(e);
    if (e?.code === "P2025") {
      return NextResponse.json({ error: "محصول یافت نشد" }, { status: 404 });
    }
    return NextResponse.json({ error: "خطا در به‌روزرسانی" }, { status: 500 });
  }
}

export async function DELETE(_req: NextRequest, ctx: Ctx) {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const { id } = await ctx.params;

  try {
    await prisma.product.delete({ where: { id } });
    return NextResponse.json({ success: true });
  } catch (e: any) {
    if (e?.code === "P2025") {
      return NextResponse.json({ error: "محصول یافت نشد" }, { status: 404 });
    }
    try {
      await prisma.product.update({
        where: { id },
        data: { isActive: false },
      });
      return NextResponse.json({
        success: true,
        message: "محصول غیرفعال شد (به دلیل وجود در سفارش‌ها قابل حذف کامل نیست)",
      });
    } catch {
      return NextResponse.json({ error: "خطا در حذف" }, { status: 500 });
    }
  }
}
