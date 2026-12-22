import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { generateOrderNumber } from "@/lib/utils";
import { getCurrentUser } from "@/lib/customer-auth";
import { incrementCouponUse, validateCoupon } from "@/lib/coupons";
import { z } from "zod";

const orderSchema = z.object({
  customerName: z.string().min(2, "نام الزامی است"),
  customerPhone: z.string().min(10, "شماره موبایل معتبر وارد کنید"),
  customerEmail: z.string().email().optional().or(z.literal("")),
  province: z.string().min(1, "استان الزامی است"),
  city: z.string().min(1, "شهر الزامی است"),
  address: z.string().min(5, "آدرس کامل وارد کنید"),
  postalCode: z.string().optional(),
  notes: z.string().optional(),
  shippingCost: z.number().int().min(0).default(0),
  couponCode: z.string().optional(),
  items: z
    .array(
      z.object({
        productId: z.string(),
        quantity: z.number().int().min(1),
      })
    )
    .min(1, "سبد خرید خالی است"),
});

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const parsed = orderSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        { error: "اطلاعات نامعتبر", details: parsed.error.flatten() },
        { status: 400 }
      );
    }

    const data = parsed.data;
    const currentUser = await getCurrentUser();

    const productIds = data.items.map((i) => i.productId);
    const products = await prisma.product.findMany({
      where: { id: { in: productIds }, isActive: true },
    });

    if (products.length !== new Set(productIds).size) {
      return NextResponse.json(
        { error: "یک یا چند محصول یافت نشد یا غیرفعال است" },
        { status: 400 }
      );
    }

    const productMap = new Map(products.map((p) => [p.id, p]));
    let subtotal = 0;
    const orderItemsData: {
      productId: string;
      productName: string;
      price: number;
      quantity: number;
      total: number;
    }[] = [];

    for (const item of data.items) {
      const product = productMap.get(item.productId)!;
      if (product.stock < item.quantity) {
        return NextResponse.json(
          {
            error: `موجودی «${product.name}» کافی نیست (موجود: ${product.stock})`,
          },
          { status: 400 }
        );
      }
      const lineTotal = product.price * item.quantity;
      subtotal += lineTotal;
      orderItemsData.push({
        productId: product.id,
        productName: product.name,
        price: product.price,
        quantity: item.quantity,
        total: lineTotal,
      });
    }

    let discount = 0;
    let couponCode: string | null = null;
    if (data.couponCode?.trim()) {
      const couponResult = await validateCoupon(data.couponCode, subtotal);
      if (!couponResult.ok) {
        return NextResponse.json({ error: couponResult.error }, { status: 400 });
      }
      discount = couponResult.discount;
      couponCode = couponResult.code;
    }

    const shippingCost = data.shippingCost;
    const total = Math.max(0, subtotal + shippingCost - discount);
    const orderNumber = generateOrderNumber();

    const order = await prisma.$transaction(async (tx) => {
      for (const item of data.items) {
        const updated = await tx.product.updateMany({
          where: {
            id: item.productId,
            stock: { gte: item.quantity },
          },
          data: {
            stock: { decrement: item.quantity },
          },
        });
        if (updated.count === 0) {
          throw new Error("STOCK_ERROR");
        }
      }

      return tx.order.create({
        data: {
          orderNumber,
          status: "PENDING",
          userId: currentUser?.id || null,
          customerName: data.customerName,
          customerPhone: data.customerPhone,
          customerEmail: data.customerEmail || currentUser?.email || null,
          shippingProvince: data.province,
          shippingCity: data.city,
          shippingAddress: data.address,
          shippingPostal: data.postalCode || null,
          subtotal,
          shippingCost,
          discount,
          total,
          couponCode,
          notes: data.notes || null,
          items: {
            create: orderItemsData,
          },
        },
        include: {
          items: true,
        },
      });
    });

    if (couponCode) {
      await incrementCouponUse(couponCode);
    }

    return NextResponse.json({
      success: true,
      order: {
        id: order.id,
        orderNumber: order.orderNumber,
        total: order.total,
        status: order.status,
      },
    });
  } catch (error: any) {
    console.error("Create order error:", error);
    if (error?.message === "STOCK_ERROR") {
      return NextResponse.json(
        {
          error:
            "موجودی یکی از محصولات در لحظه ثبت کافی نبود. لطفاً دوباره تلاش کنید.",
        },
        { status: 409 }
      );
    }
    return NextResponse.json(
      { error: "خطا در ثبت سفارش. لطفاً دوباره تلاش کنید." },
      { status: 500 }
    );
  }
}
