"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { formatPrice } from "@/lib/utils";
import { ArrowRight, Loader2, Phone, MapPin, Mail } from "lucide-react";

const STATUSES = [
  { value: "PENDING", label: "در انتظار بررسی" },
  { value: "PAID", label: "پرداخت‌شده" },
  { value: "PROCESSING", label: "در حال آماده‌سازی" },
  { value: "SHIPPED", label: "ارسال‌شده" },
  { value: "DELIVERED", label: "تحویل‌شده" },
  { value: "CANCELLED", label: "لغو شده" },
  { value: "REFUNDED", label: "مسترد شده" },
];

type Order = {
  id: string;
  orderNumber: string;
  status: string;
  customerName: string;
  customerPhone: string;
  customerEmail: string | null;
  shippingProvince: string;
  shippingCity: string;
  shippingAddress: string;
  shippingPostal: string | null;
  subtotal: number;
  shippingCost: number;
  discount: number;
  total: number;
  notes: string | null;
  adminNote: string | null;
  createdAt: string;
  items: {
    id: string;
    productName: string;
    price: number;
    quantity: number;
    total: number;
  }[];
  user?: { email: string | null; name: string | null; phone?: string | null } | null;
};

export default function AdminOrderDetailPage() {
  const params = useParams();
  const router = useRouter();
  const id = params.id as string;

  const [order, setOrder] = useState<Order | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [status, setStatus] = useState("");
  const [adminNote, setAdminNote] = useState("");
  const [msg, setMsg] = useState("");

  useEffect(() => {
    fetch(`/api/admin/orders/${id}`)
      .then(async (r) => {
        if (r.status === 401) {
          router.push("/admin");
          return;
        }
        if (!r.ok) {
          setOrder(null);
          return;
        }
        const data = await r.json();
        setOrder(data.order);
        setStatus(data.order.status);
        setAdminNote(data.order.adminNote || "");
      })
      .finally(() => setLoading(false));
  }, [id, router]);

  const save = async () => {
    setSaving(true);
    setMsg("");
    try {
      const res = await fetch(`/api/admin/orders/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status, adminNote }),
      });
      const data = await res.json();
      if (!res.ok) setMsg(data.error || "خطا");
      else {
        setOrder(data.order);
        setMsg("ذخیره شد ✓");
      }
    } catch {
      setMsg("خطای شبکه");
    }
    setSaving(false);
  };

  if (loading) {
    return (
      <div className="flex justify-center py-20">
        <Loader2 className="h-8 w-8 animate-spin text-[#D4AF7A]" />
      </div>
    );
  }

  if (!order) {
    return (
      <div className="py-16 text-center text-[#8A8279]">
        سفارش یافت نشد.{" "}
        <Link href="/admin/orders" className="text-[#D4AF7A] hover:underline">
          بازگشت
        </Link>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-2xl">
      <div className="mb-5 flex items-center gap-2 text-sm text-[#8A8279]">
        <Link href="/admin/orders" className="hover:text-[#D4AF7A]">
          سفارش‌ها
        </Link>
        <ArrowRight className="h-3.5 w-3.5" />
        <span className="font-mono text-[#F5F0EB]" dir="ltr">
          {order.orderNumber}
        </span>
      </div>

      <div className="mb-6 flex flex-col gap-1 sm:mb-8 sm:flex-row sm:items-end sm:justify-between">
        <h1 className="text-xl font-bold text-[#F5F0EB] sm:text-2xl">جزئیات سفارش</h1>
        <span className="text-sm text-[#8A8279]">
          {new Date(order.createdAt).toLocaleString("fa-IR")}
        </span>
      </div>

      {/* Customer — large readable */}
      <section className="mb-4 rounded-2xl border border-[#D4AF7A]/20 bg-[#1A1715]/60 p-4 sm:mb-5 sm:p-6">
        <h2 className="mb-3 text-xs font-semibold uppercase tracking-wide text-[#D4AF7A] sm:mb-4">
          مشتری / گیرنده
        </h2>
        <p className="mb-3 text-xl font-semibold text-[#F5F0EB] sm:text-2xl">
          {order.customerName}
        </p>
        <a
          href={`tel:${order.customerPhone}`}
          className="mb-2 flex items-center gap-2 text-lg text-[#D4AF7A] hover:underline sm:text-xl"
          dir="ltr"
        >
          <Phone className="h-5 w-5 shrink-0" />
          {order.customerPhone}
        </a>
        {order.customerEmail && (
          <p className="flex items-center gap-2 text-base text-[#8A8279]" dir="ltr">
            <Mail className="h-4 w-4 shrink-0 text-[#D4AF7A]" />
            {order.customerEmail}
          </p>
        )}
      </section>

      {/* Address — large */}
      <section className="mb-4 rounded-2xl border border-[#D4AF7A]/20 bg-[#1A1715]/60 p-4 sm:mb-5 sm:p-6">
        <h2 className="mb-3 flex items-center gap-2 text-xs font-semibold uppercase tracking-wide text-[#D4AF7A]">
          <MapPin className="h-4 w-4" />
          آدرس ارسال
        </h2>
        <p className="text-base leading-8 text-[#F5F0EB] sm:text-lg sm:leading-9">
          <span className="font-medium">{order.shippingProvince}</span>
          {" — "}
          <span className="font-medium">{order.shippingCity}</span>
          <br />
          {order.shippingAddress}
          {order.shippingPostal && (
            <>
              <br />
              <span className="text-[#8A8279]">کد پستی: </span>
              <span dir="ltr">{order.shippingPostal}</span>
            </>
          )}
        </p>
      </section>

      {/* Items */}
      <section className="mb-4 rounded-2xl border border-[#D4AF7A]/20 bg-[#1A1715]/60 p-4 sm:mb-5 sm:p-6">
        <h2 className="mb-3 text-xs font-semibold uppercase tracking-wide text-[#D4AF7A]">
          اقلام سفارش
        </h2>
        <ul className="space-y-3">
          {order.items.map((item) => (
            <li
              key={item.id}
              className="flex justify-between gap-3 text-base text-[#F5F0EB] sm:text-lg"
            >
              <span>
                {item.productName}{" "}
                <span className="text-[#8A8279]">× {item.quantity}</span>
              </span>
              <span className="shrink-0 text-[#D4AF7A]">{formatPrice(item.total)}</span>
            </li>
          ))}
        </ul>
        <div className="mt-4 space-y-2 border-t border-[#D4AF7A]/15 pt-4 text-base">
          <div className="flex justify-between text-[#8A8279]">
            <span>جمع محصولات</span>
            <span>{formatPrice(order.subtotal)}</span>
          </div>
          <div className="flex justify-between text-[#8A8279]">
            <span>ارسال</span>
            <span>
              {order.shippingCost === 0 ? "رایگان" : formatPrice(order.shippingCost)}
            </span>
          </div>
          <div className="flex justify-between pt-2 text-lg font-semibold sm:text-xl">
            <span className="text-[#F5F0EB]">مبلغ کل</span>
            <span className="text-[#D4AF7A]">{formatPrice(order.total)}</span>
          </div>
        </div>
      </section>

      {order.notes && (
        <section className="mb-4 rounded-2xl border border-amber-500/20 bg-amber-950/20 p-4 sm:mb-5 sm:p-6">
          <h2 className="mb-2 text-xs font-semibold uppercase tracking-wide text-amber-400/90">
            توضیح مشتری
          </h2>
          <p className="text-base leading-7 text-[#F5F0EB] sm:text-lg">{order.notes}</p>
        </section>
      )}

      {/* Actions */}
      <section className="rounded-2xl border border-[#D4AF7A]/30 bg-[#1A1715]/80 p-4 sm:p-6">
        <h2 className="mb-4 text-sm font-semibold text-[#D4AF7A]">مدیریت سفارش</h2>

        <label className="mb-2 block text-sm text-[#8A8279]">وضعیت</label>
        <select
          value={status}
          onChange={(e) => setStatus(e.target.value)}
          className="mb-4 w-full rounded-xl border border-[#D4AF7A]/25 bg-[#0F0D0C] px-4 py-3.5 text-base text-[#F5F0EB] outline-none"
        >
          {STATUSES.map((s) => (
            <option key={s.value} value={s.value}>
              {s.label}
            </option>
          ))}
        </select>

        <label className="mb-2 block text-sm text-[#8A8279]">یادداشت داخلی ادمین</label>
        <textarea
          rows={3}
          value={adminNote}
          onChange={(e) => setAdminNote(e.target.value)}
          placeholder="مثلاً: با مشتری هماهنگ شد..."
          className="mb-4 w-full rounded-xl border border-[#D4AF7A]/25 bg-[#0F0D0C] px-4 py-3 text-base text-[#F5F0EB] outline-none"
        />

        {msg && <p className="mb-3 text-sm text-emerald-400">{msg}</p>}

        <button
          type="button"
          onClick={save}
          disabled={saving}
          className="flex w-full items-center justify-center gap-2 rounded-full bg-[#D4AF7A] py-3.5 text-base font-semibold text-[#0F0D0C] hover:opacity-90 disabled:opacity-60 sm:w-auto sm:px-10"
        >
          {saving && <Loader2 className="h-4 w-4 animate-spin" />}
          ذخیره وضعیت
        </button>

        <p className="mt-4 text-xs leading-relaxed text-[#8A8279] sm:text-sm">
          مسیر پیشنهادی: در انتظار → آماده‌سازی → ارسال‌شده → تحویل‌شده
        </p>
      </section>
    </div>
  );
}
