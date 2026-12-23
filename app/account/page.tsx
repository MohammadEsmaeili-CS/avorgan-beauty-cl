"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { formatPrice } from "@/lib/utils";
import { useAuth } from "@/components/AuthProvider";
import {
  Loader2,
  LogOut,
  Package,
  LifeBuoy,
  Heart,
  MapPin,
  Bell,
} from "lucide-react";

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
  const { user, loading: authLoading, logout } = useAuth();
  const [orders, setOrders] = useState<Order[]>([]);
  const [ordersLoading, setOrdersLoading] = useState(true);
  const [unread, setUnread] = useState(0);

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

    fetch("/api/auth/notifications", { credentials: "include" })
      .then((r) => (r.ok ? r.json() : { unreadCount: 0 }))
      .then((data) => setUnread(data.unreadCount || 0));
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

  const links = [
    {
      href: "/account/tickets",
      label: "پشتیبانی",
      desc: "تیکت‌های من",
      icon: LifeBuoy,
    },
    {
      href: "/account/wishlist",
      label: "علاقه‌مندی",
      desc: "محصولات ذخیره‌شده",
      icon: Heart,
    },
    {
      href: "/account/addresses",
      label: "آدرس‌ها",
      desc: "آدرس‌های ارسال",
      icon: MapPin,
    },
    {
      href: "/account/notifications",
      label: "اعلان‌ها",
      desc: unread ? `${unread} خوانده‌نشده` : "بدون پیام جدید",
      icon: Bell,
      badge: unread,
    },
  ];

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

      <div className="mb-8 grid grid-cols-2 gap-3 sm:grid-cols-4">
        {links.map((l) => {
          const Icon = l.icon;
          return (
            <Link
              key={l.href}
              href={l.href}
              className="relative flex flex-col gap-2 rounded-2xl border border-[#D4AF7A]/20 bg-[#1A1715]/50 p-4 transition hover:border-[#D4AF7A]/45"
            >
              {l.badge ? (
                <span className="absolute left-2 top-2 flex h-5 min-w-5 items-center justify-center rounded-full bg-[#D4AF7A] px-1.5 text-[10px] font-bold text-[#0F0D0C]">
                  {l.badge > 9 ? "۹+" : l.badge}
                </span>
              ) : null}
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#D4AF7A]/12">
                <Icon className="h-4.5 w-4.5 text-[#D4AF7A]" />
              </div>
              <div>
                <p className="text-sm font-medium text-[#F5F0EB]">{l.label}</p>
                <p className="text-xs text-[#8A8279]">{l.desc}</p>
              </div>
            </Link>
          );
        })}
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
