import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET(req: NextRequest) {
  const q = (req.nextUrl.searchParams.get("q") || "").trim();
  if (q.length < 1) {
    return NextResponse.json({ products: [] });
  }

  try {
    // نرمال‌سازی ساده برای فارسی/انگلیسی
    const term = q.slice(0, 80);

    const products = await prisma.product.findMany({
      where: {
        isActive: true,
        OR: [
          { name: { contains: term, mode: "insensitive" } },
          { nameEn: { contains: term, mode: "insensitive" } },
          { shortDesc: { contains: term, mode: "insensitive" } },
          { description: { contains: term, mode: "insensitive" } },
          { sku: { contains: term, mode: "insensitive" } },
        ],
      },
      orderBy: [{ isFeatured: "desc" }, { name: "asc" }],
      take: 8,
      select: {
        id: true,
        name: true,
        slug: true,
        price: true,
        images: true,
        stock: true,
        category: { select: { name: true } },
      },
    });

    return NextResponse.json(
      { products },
      {
        headers: {
          "Cache-Control": "public, s-maxage=30, stale-while-revalidate=60",
        },
      }
    );
  } catch (e) {
    console.error("search error", e);
    return NextResponse.json({ products: [] }, { status: 500 });
  }
}
