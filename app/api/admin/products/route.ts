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
      .replace(/^-|-$/g, "") || `product-${Date.now()}`
  );
}

export async function GET() {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const products = await prisma.product.findMany({
      orderBy: { createdAt: "desc" },
      include: {
        category: { select: { name: true, slug: true } },
        collection: { select: { name: true, slug: true } },
      },
    });
    return NextResponse.json({ products });
  } catch (e) {
    console.error(e);
    return NextResponse.json({ error: "خطا در دریافت محصولات" }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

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

    if (!name || price === undefined) {
      return NextResponse.json(
        { error: "نام و قیمت الزامی است" },
        { status: 400 }
      );
    }

    let slug = slugify(name);
    const existing = await prisma.product.findUnique({ where: { slug } });
    if (existing) slug = `${slug}-${Date.now().toString().slice(-4)}`;

    const product = await prisma.product.create({
      data: {
        name,
        slug,
        description: description || null,
        price: Number(price),
        compareAtPrice: compareAtPrice ? Number(compareAtPrice) : null,
        stock: Number(stock) || 0,
        sku: sku || null,
        features: Array.isArray(features)
          ? features.filter(Boolean)
          : typeof features === "string"
            ? features.split("\n").map((s: string) => s.trim()).filter(Boolean)
            : [],
        isActive: isActive !== false,
        isFeatured: !!isFeatured,
        categoryId: categoryId || null,
        collectionId: collectionId || null,
        images: Array.isArray(images) ? images.filter(Boolean) : [],
      },
    });

    return NextResponse.json({ product });
  } catch (e: any) {
    console.error(e);
    if (e?.code === "P2002") {
      return NextResponse.json({ error: "SKU یا اسلاگ تکراری است" }, { status: 400 });
    }
    return NextResponse.json({ error: "خطا در ایجاد محصول" }, { status: 500 });
  }
}
