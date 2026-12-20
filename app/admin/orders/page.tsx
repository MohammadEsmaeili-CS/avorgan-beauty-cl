import { prisma } from "@/lib/prisma";
import { isAdminAuthenticated } from "@/lib/admin-auth";
import { redirect } from "next/navigation";
import { formatPrice } from "@/lib/utils";

export const dynamic = "force-dynamic";

const statusLabel: Record<string, string> = {
  PENDING: "در انتظار",
  PAID: "پرداخت‌شده",
  PROCESSING: "در حال آماده‌سازی",
  SHIPPED: "ارسال‌شده",
  DELIVERED: "تحویل‌شده",
  CANCELLED: "لغو شده",
  REFUNDED: "مسترد شده",
};

export default async function AdminOrdersPage() {
  if (!(await isAdminAuthenticated())) {
    redirect("/admin");
  }

  let orders: any[] = [];
  try {
    orders = await prisma.order.findMany({
      orderBy: { createdAt: "desc" },
      include: { items: true },
      take: 100,
    });
  } catch {
    // ignore
  }

  return (
    <div>
      <h1 className="mb-8 text-2xl font-bold text-[#F5F0EB]">سفارش‌ها</h1>

      {orders.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-[#D4AF7A]/20 py-16 text-center text-[#8A8279]">
          هنوز سفارشی ثبت نشده است.
        </div>
      ) : (
        <div className="space-y-4">
          {orders.map((order) => {
            return (
              <div
                key={order.id}
                className="rounded-2xl border border-[#D4AF7A]/15 bg-[#1A1715]/40 p-5"
              >
                <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <span className="font-mono text-[#D4AF7A]" dir="ltr">
                      {order.orderNumber}
                    </span>
                    <span className="mr-3 text-xs text-[#8A8279]">
                      {new Date(order.createdAt).toLocaleDateString("fa-IR", {
                        year: "numeric",
                        month: "short",
                        day: "numeric",
                        hour: "2-digit",
                        minute: "2-digit",
                      })}
                    </span>
                  </div>
                  <span className="rounded-full bg-[#D4AF7A]/15 px-3 py-1 text-xs text-[#D4AF7A]">
                    {statusLabel[order.status] || order.status}
                  </span>
                </div>

                <div className="mb-3 grid gap-1 text-sm text-[#8A8279] sm:grid-cols-2">
                  <p>
                    گیرنده:{" "}
                    <span className="text-[#F5F0EB]">{order.customerName}</span>
                  </p>
                  <p>
                    موبایل:{" "}
                    <span className="text-[#F5F0EB]" dir="ltr">
                      {order.customerPhone}
                    </span>
                  </p>
                  <p>
                    شهر:{" "}
                    <span className="text-[#F5F0EB]">
                      {order.shippingProvince}، {order.shippingCity}
                    </span>
                  </p>
                  <p>
                    مبلغ:{" "}
                    <span className="font-medium text-[#D4AF7A]">
                      {formatPrice(order.total)}
                    </span>
                  </p>
                </div>

                <ul className="border-t border-[#D4AF7A]/10 pt-3 text-sm text-[#F5F0EB]/90">
                  {order.items.map((item: any) => (
                    <li key={item.id} className="flex justify-between py-0.5">
                      <span>
                        {item.productName} × {item.quantity}
                      </span>
                      <span className="text-[#8A8279]">
                        {formatPrice(item.price * item.quantity)}
                      </span>
                    </li>
                  ))}
                </ul>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
