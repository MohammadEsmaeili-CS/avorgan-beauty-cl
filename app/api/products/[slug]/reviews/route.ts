import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/customer-auth";

type Ctx = { params: Promise<{ slug: string }> };

export async function GET(_req: NextRequest, ctx: Ctx) {
  const { slug } = await ctx.params;
  try {
    const product = await prisma.product.findUnique({
      where: { slug },
      select: { id: true },
    });
    if (!product) {
      return NextResponse.json({ error: "یافت نشد" }, { status: 404 });
    }
    const reviews = await prisma.review.findMany({
      where: { productId: product.id, isApproved: true },
      orderBy: { createdAt: "desc" },
      take: 50,
      select: {
        id: true,
        authorName: true,
        rating: true,
        comment: true,
        createdAt: true,
      },
    });
    const avg =
      reviews.length > 0
        ? reviews.reduce((s, r) => s + r.rating, 0) / reviews.length
        : 0;
    return NextResponse.json({
      reviews,
      average: Math.round(avg * 10) / 10,
      count: reviews.length,
    });
  } catch (e) {
    console.error(e);
    return NextResponse.json({ error: "خطا" }, { status: 500 });
  }
}

const postSchema = z.object({
  authorName: z.string().min(2, "نام را وارد کنید"),
  rating: z.number().int().min(1).max(5),
  comment: z.string().min(5, "نظر حداقل ۵ کاراکتر باشد").max(1000),
});

export async function POST(req: NextRequest, ctx: Ctx) {
  const { slug } = await ctx.params;
  try {
    const product = await prisma.product.findUnique({
      where: { slug, isActive: true },
      select: { id: true },
    });
    if (!product) {
      return NextResponse.json({ error: "محصول یافت نشد" }, { status: 404 });
    }

    const body = await req.json();
    const parsed = postSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.errors[0]?.message || "نامعتبر" },
        { status: 400 }
      );
    }

    const user = await getCurrentUser();

    const review = await prisma.review.create({
      data: {
        productId: product.id,
        userId: user?.id || null,
        authorName: parsed.data.authorName,
        rating: parsed.data.rating,
        comment: parsed.data.comment,
        isApproved: true,
      },
      select: {
        id: true,
        authorName: true,
        rating: true,
        comment: true,
        createdAt: true,
      },
    });

    return NextResponse.json({ success: true, review });
  } catch (e) {
    console.error(e);
    return NextResponse.json({ error: "خطا در ثبت نظر" }, { status: 500 });
  }
}
