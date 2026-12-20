import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { formatPrice } from "@/lib/utils";
import { CheckCircle2, Package } from "lucide-react";
import { notFound } from "next/navigation";

export const dynamic = "force-dynamic";

type Props = {
  params: Promise<{ orderNumber: string }>;
};

export default async function OrderSuccessPage({ params }: Props) {
  const { orderNumber } = await params;

  let order = null;
  try {
    order = await prisma.order.findUnique({
      where: { orderNumber },
      include: { items: true },
    });
  } catch {
    // DB not ready
  }

  if (!order) {
    notFound();
  }

  return (
    <div className="mx-auto max-w-2xl px-4 py-16 text-center sm:px-6">
      <div className="mb-6 flex justify-center">
        <div className="flex h-20 w-20 items-center justify-center rounded-full bg-emerald-500/15">
          <CheckCircle2 className="h-10 w-10 text-emerald-400" />
        </div>
      </div>

      <h1 className="mb-2 text-2xl font-bold text-[#F5F0EB] sm:text-3xl">
        سفارش شما ثبت شد
      </h1>
      <p className="mb-8 text-[#8A8279]">
        به‌زودی برای هماهنگی ارسال با شما تماس می‌گیریم.
      </p>

      <div className="mb-8 rounded-2xl border border-[#D4AF7A]/15 bg-[#1A1715]/50 p-6 text-right">
        <div className="mb-4 flex items-center justify-between border-b border-[#D4AF7A]/10 pb-4">
          <span className="text-sm text-[#8A8279]">شماره سفارش</span>
          <span className="font-mono text-lg font-semibold text-[#D4AF7A]" dir="ltr">
            {order.orderNumber}
          </span>
        </div>

        <div className="mb-4 space-y-2 text-sm">
          <div className="flex justify-between">
            <span className="text-[#8A8279]">گیرنده</span>
            <span className="text-[#F5F0EB]">{order.customerName}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-[#8A8279]">موبایل</span>
            <span className="text-[#F5F0EB]" dir="ltr">
              {order.customerPhone}
            </span>
          </div>
          <div className="flex justify-between">
            <span className="text-[#8A8279]">آدرس</span>
            <span className="max-w-[60%] text-left text-[#F5F0EB]">
              {order.shippingProvince}، {order.shippingCity}، {order.shippingAddress}
            </span>
          </div>
          <div className="flex justify-between border-t border-[#D4AF7A]/10 pt-3">
            <span className="text-[#8A8279]">مبلغ کل</span>
            <span className="font-semibold text-[#D4AF7A]">
              {formatPrice(order.total)}
            </span>
          </div>
        </div>

        <div className="border-t border-[#D4AF7A]/10 pt-4">
          <p className="mb-2 flex items-center gap-2 text-sm text-[#8A8279]">
            <Package className="h-4 w-4" />
            اقلام سفارش
          </p>
          <ul className="space-y-1.5 text-sm">
            {order.items.map((item) => (
              <li key={item.id} className="flex justify-between text-[#F5F0EB]/90">
                <span>
                  {item.productName} × {item.quantity}
                </span>
                <span>{formatPrice(item.price * item.quantity)}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>

      <div className="flex flex-col gap-3 sm:flex-row sm:justify-center">
        <Link
          href="/products"
          className="rounded-full bg-[#D4AF7A] px-8 py-3 text-sm font-semibold text-[#0F0D0C] hover:opacity-90"
        >
          ادامه خرید
        </Link>
        <Link
          href="/"
          className="rounded-full border border-[#D4AF7A]/40 px-8 py-3 text-sm text-[#D4AF7A] hover:bg-[#D4AF7A]/10"
        >
          صفحه اصلی
        </Link>
      </div>
    </div>
  );
}
