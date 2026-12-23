"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useAuth } from "@/components/AuthProvider";
import { ArrowRight, Loader2 } from "lucide-react";

type OrderOption = {
  id: string;
  orderNumber: string;
  status: string;
  createdAt: string;
};

export default function NewTicketPage() {
  const router = useRouter();
  const { user, loading: authLoading } = useAuth();
  const [subject, setSubject] = useState("");
  const [message, setMessage] = useState("");
  const [orderId, setOrderId] = useState("");
  const [orders, setOrders] = useState<OrderOption[]>([]);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (authLoading) return;
    if (!user) {
      router.replace("/login");
      return;
    }
    fetch("/api/auth/orders", { credentials: "include" })
      .then((r) => (r.ok ? r.json() : { orders: [] }))
      .then((data) => setOrders(data.orders || []));
  }, [user, authLoading, router]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setSubmitting(true);
    try {
      const res = await fetch("/api/auth/tickets", {
        method: "POST",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          subject,
          message,
          orderId: orderId || undefined,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "خطا در ثبت تیکت");
        return;
      }
      router.push(`/account/tickets/${data.ticket.id}`);
    } catch {
      setError("خطای شبکه");
    } finally {
      setSubmitting(false);
    }
  };

  if (authLoading || !user) {
    return (
      <div className="flex min-h-[50vh] items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-[#D4AF7A]" />
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-xl px-4 py-12 sm:px-6">
      <div className="mb-6 flex items-center gap-2 text-sm text-[#8A8279]">
        <Link href="/account/tickets" className="hover:text-[#D4AF7A]">
          تیکت‌ها
        </Link>
        <ArrowRight className="h-3.5 w-3.5" />
        <span className="text-[#F5F0EB]">تیکت جدید</span>
      </div>

      <h1 className="mb-6 text-2xl font-bold text-[#F5F0EB]">ثبت تیکت پشتیبانی</h1>

      <form
        onSubmit={handleSubmit}
        className="space-y-5 rounded-2xl border border-[#D4AF7A]/15 bg-[#1A1715]/50 p-5 sm:p-6"
      >
        <div>
          <label className="mb-1.5 block text-sm text-[#8A8279]">موضوع</label>
          <input
            type="text"
            value={subject}
            onChange={(e) => setSubject(e.target.value)}
            required
            maxLength={120}
            placeholder="مثلاً: مشکل در پیگیری سفارش"
            className="w-full rounded-xl border border-[#D4AF7A]/20 bg-[#0F0D0C] px-4 py-3 text-[#F5F0EB] outline-none focus:border-[#D4AF7A]/50"
          />
        </div>

        {orders.length > 0 && (
          <div>
            <label className="mb-1.5 block text-sm text-[#8A8279]">
              مرتبط با سفارش (اختیاری)
            </label>
            <select
              value={orderId}
              onChange={(e) => setOrderId(e.target.value)}
              className="w-full rounded-xl border border-[#D4AF7A]/20 bg-[#0F0D0C] px-4 py-3 text-[#F5F0EB] outline-none focus:border-[#D4AF7A]/50"
            >
              <option value="">بدون سفارش</option>
              {orders.map((o) => (
                <option key={o.id} value={o.id}>
                  {o.orderNumber} —{" "}
                  {new Date(o.createdAt).toLocaleDateString("fa-IR")}
                </option>
              ))}
            </select>
          </div>
        )}

        <div>
          <label className="mb-1.5 block text-sm text-[#8A8279]">پیام شما</label>
          <textarea
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            required
            rows={6}
            maxLength={5000}
            placeholder="مشکل یا سوال خود را با جزئیات بنویسید..."
            className="w-full rounded-xl border border-[#D4AF7A]/20 bg-[#0F0D0C] px-4 py-3 text-[#F5F0EB] outline-none focus:border-[#D4AF7A]/50"
          />
        </div>

        {error && <p className="text-sm text-red-400">{error}</p>}

        <button
          type="submit"
          disabled={submitting}
          className="flex w-full items-center justify-center gap-2 rounded-full bg-[#D4AF7A] py-3.5 text-sm font-semibold text-[#0F0D0C] hover:opacity-90 disabled:opacity-60"
        >
          {submitting && <Loader2 className="h-4 w-4 animate-spin" />}
          ثبت تیکت
        </button>
      </form>
    </div>
  );
}
