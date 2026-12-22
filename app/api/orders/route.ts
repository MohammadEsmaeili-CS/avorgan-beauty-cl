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
        variantId: z.string().optional().nullable(),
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

    const productIds = [...new Set(data.items.map((i) => i.productId))];
    const products = await prisma.product.findMany({
      where: { id: { in: productIds }, isActive: true },
      include: {
        variants: { where: { isActive: true } },
      },
    });

    if (products.length !== productIds.length) {
      return NextResponse.json(
        { error: "یک یا چند محصول یافت نشد یا غیرفعال است" },
        { status: 400 }
      );
    }

    const productMap = new Map(products.map((p) => [p.id, p]));
    let subtotal = 0;
    const orderItemsData: {
      productId: string;
      variantId: string | null;
      productName: string;
      variantName: string | null;
      price: number;
      quantity: number;
      total: number;
    }[] = [];

    // برای کم کردن موجودی
    const stockOps: { type: "product" | "variant"; id: string; qty: number; label: string }[] = [];

    for (const item of data.items) {
      const product = productMap.get(item.productId)!;
      const variant = item.variantId
        ? product.variants.find((v) => v.id === item.variantId)
        : null;

      if (item.variantId && !variant) {
        return NextResponse.json(
          { error: `واریانت انتخاب‌شده برای «${product.name}» معتبر نیست` },
          { status: 400 }
        );
      }

      // اگر محصول واریانت دارد، باید واریانت انتخاب شده باشد
      if (product.variants.length > 0 && !variant) {
        return NextResponse.json(
          { error: `برای «${product.name}» باید رنگ/نوع انتخاب شود` },
          { status: 400 }
        );
      }

      const price = variant?.price ?? product.price;
      const stock = variant ? variant.stock : product.stock;
      const label = variant ? `${product.name} — ${variant.name}` : product.name;

      if (stock < item.quantity) {
        return NextResponse.json(
          { error: `موجودی «${label}» کافی نیست (موجود: ${stock})` },
          { status: 400 }
        );
      }

      const lineTotal = price * item.quantity;
      subtotal += lineTotal;
      orderItemsData.push({
        productId: product.id,
        variantId: variant?.id ?? null,
        productName: product.name,
        variantName: variant?.name ?? null,
        price,
        quantity: item.quantity,
        total: lineTotal,
      });

      stockOps.push({
        type: variant ? "variant" : "product",
        id: variant ? variant.id : product.id,
        qty: item.quantity,
        label,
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
      for (const op of stockOps) {
        if (op.type === "variant") {
          const updated = await tx.productVariant.updateMany({
            where: { id: op.id, stock: { gte: op.qty } },
            data: { stock: { decrement: op.qty } },
          });
          if (updated.count === 0) throw new Error("STOCK_ERROR");
        } else {
          const updated = await tx.product.updateMany({
            where: { id: op.id, stock: { gte: op.qty } },
            data: { stock: { decrement: op.qty } },
          });
          if (updated.count === 0) throw new Error("STOCK_ERROR");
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
