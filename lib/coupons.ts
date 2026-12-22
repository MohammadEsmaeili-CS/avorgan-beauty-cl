import { prisma } from "@/lib/prisma";

export type CouponResult =
  | { ok: true; discount: number; code: string; type: string; value: number }
  | { ok: false; error: string };

export async function validateCoupon(
  rawCode: string,
  subtotal: number
): Promise<CouponResult> {
  const code = rawCode.trim().toUpperCase();
  if (!code) return { ok: false, error: "کد تخفیف را وارد کنید" };

  const coupon = await prisma.coupon.findUnique({ where: { code } });
  if (!coupon || !coupon.isActive) {
    return { ok: false, error: "کد تخفیف معتبر نیست" };
  }
  if (coupon.expiresAt && coupon.expiresAt < new Date()) {
    return { ok: false, error: "مهلت این کد تمام شده است" };
  }
  if (coupon.maxUses != null && coupon.usedCount >= coupon.maxUses) {
    return { ok: false, error: "ظرفیت استفاده از این کد تکمیل شده" };
  }
  if (subtotal < coupon.minOrder) {
    return {
      ok: false,
      error: `حداقل مبلغ سفارش برای این کد ${coupon.minOrder.toLocaleString("fa-IR")} تومان است`,
    };
  }

  let discount = 0;
  if (coupon.type === "PERCENT") {
    discount = Math.floor((subtotal * coupon.value) / 100);
  } else {
    discount = coupon.value;
  }
  discount = Math.min(discount, subtotal);

  return {
    ok: true,
    discount,
    code: coupon.code,
    type: coupon.type,
    value: coupon.value,
  };
}

export async function incrementCouponUse(code: string) {
  await prisma.coupon.updateMany({
    where: { code: code.toUpperCase() },
    data: { usedCount: { increment: 1 } },
  });
}
