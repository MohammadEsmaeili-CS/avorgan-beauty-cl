"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { formatPrice } from "@/lib/utils";
import { useAuth } from "@/components/AuthProvider";
import { Loader2, LogOut, Package } from "lucide-react";

type Order = {
  id: string;
  orderNumber: string;
  status: string;
  total: number;
  createdAt: string;
  items: { productName: string; quantity: number; price: number }[];
};

const statusLabel: Record<string, string> = {
  PENDING: "در انتظار",
  PAID: "پرداخت‌شده",
  PROCESSING: "آماده‌سازی",
  SHIPPED: "ارسال‌شده",
  DELIVERED: "تحویل‌شده",
  CANCELLED: "لغو شده",
  REFUNDED: "مسترد",
};

export default function AccountPage() {
  const router = useRouter();
  const { user, loading: authLoading, logout, refresh } = useAuth();
  const [orders, setOrders] = useState<Order[]>([]);
  const [ordersLoading, setOrdersLoading] = useState(true);

  useEffect(() => {
    if (authLoading) return;
    if (!user) {
      router.replace("/login");
      return;
    }
    fetch("/api/auth/orders", { credentials: "include" })
      .then((r) => (r.ok ? r.json() : { orders: [] }))
      .then((data) => setOrders(data.orders || []))
      .finally(() => setOrdersLoading(false));
  }, [user, authLoading, router]);

  const handleLogout = async () => {
    await logout();
    router.push("/");
    router.refresh();
  };

  if (authLoading || (!user && ordersLoading)) {
    return (
      <div className="flex min-h-[50vh] items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-[#D4AF7A]" />
      </div>
    );
  }

  if (!user) return null;

  return (
    <div className="mx-auto max-w-3xl px-4 py-12 sm:px-6">
      <div className="mb-10 flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-[#F5F0EB]">حساب کاربری</h1>
          <p className="mt-1 text-[#8A8279]">{user.name || "کاربر"}</p>
          <p className="text-sm text-[#8A8279]" dir="ltr">
            {user.phone}
            {user.email ? ` · ${user.email}` : ""}
          </p>
        </div>
        <button
          onClick={handleLogout}
          className="flex items-center gap-2 text-sm text-[#8A8279] hover:text-red-400"
        >
          <LogOut className="h-4 w-4" />
          خروج
        </button>
      </div>

      <h2 className="mb-4 flex items-center gap-2 text-lg font-semibold text-[#D4AF7A]">
        <Package className="h-5 w-5" />
        سفارش‌های من
      </h2>

      {ordersLoading ? (
        <div className="flex justify-center py-10">
          <Loader2 className="h-6 w-6 animate-spin text-[#D4AF7A]" />
        </div>
      ) : orders.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-[#D4AF7A]/20 py-14 text-center text-[#8A8279]">
          هنوز سفارشی ندارید.
          <div className="mt-4">
            <Link href="/products" className="text-[#D4AF7A] hover:underline">
              مشاهده محصولات
            </Link>
          </div>
        </div>
      ) : (
        <div className="space-y-4">
          {orders.map((o) => (
            <Link
              key={o.id}
              href={`/order/${o.orderNumber}`}
              className="block rounded-2xl border border-[#D4AF7A]/15 bg-[#1A1715]/40 p-5 transition hover:border-[#D4AF7A]/40"
            >
              <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
                <span className="font-mono text-[#D4AF7A]" dir="ltr">
                  {o.orderNumber}
                </span>
                <span className="rounded-full bg-[#D4AF7A]/15 px-2.5 py-0.5 text-xs text-[#D4AF7A]">
                  {statusLabel[o.status] || o.status}
                </span>
              </div>
              <p className="text-sm text-[#8A8279]">
                {new Date(o.createdAt).toLocaleDateString("fa-IR")}
                {" · "}
                <span className="text-[#F5F0EB]">{formatPrice(o.total)}</span>
              </p>
              <p className="mt-1 text-xs text-[#8A8279]">
                {o.items.map((i) => `${i.productName} ×${i.quantity}`).join("، ")}
              </p>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
