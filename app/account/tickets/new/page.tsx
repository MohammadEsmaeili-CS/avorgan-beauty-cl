"use client";

import { useEffect, useState, useRef } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useAuth } from "@/components/AuthProvider";
import { ArrowRight, Loader2, ImagePlus, X } from "lucide-react";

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
  const [priority, setPriority] = useState("NORMAL");
  const [orders, setOrders] = useState<OrderOption[]>([]);
  const [imageUrl, setImageUrl] = useState<string | null>(null);
  const [uploading, setUploading] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const fileRef = useRef<HTMLInputElement>(null);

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

  const onFile = async (file: File | null) => {
    if (!file) return;
    setUploading(true);
    setError("");
    try {
      const fd = new FormData();
      fd.append("file", file);
      const res = await fetch("/api/auth/tickets/upload", {
        method: "POST",
        credentials: "include",
        body: fd,
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "خطا در آپلود");
        return;
      }
      setImageUrl(data.url);
    } catch {
      setError("خطای شبکه در آپلود");
    } finally {
      setUploading(false);
      if (fileRef.current) fileRef.current.value = "";
    }
  };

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
          priority,
          imageUrl: imageUrl || undefined,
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
          <label className="mb-1.5 block text-sm text-[#8A8279]">اولویت</label>
          <select
            value={priority}
            onChange={(e) => setPriority(e.target.value)}
            className="w-full rounded-xl border border-[#D4AF7A]/20 bg-[#0F0D0C] px-4 py-3 text-[#F5F0EB] outline-none focus:border-[#D4AF7A]/50"
          >
            <option value="LOW">کم</option>
            <option value="NORMAL">عادی</option>
            <option value="HIGH">بالا</option>
          </select>
        </div>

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

        <div>
          <label className="mb-1.5 block text-sm text-[#8A8279]">
            تصویر پیوست (اختیاری)
          </label>
          <input
            ref={fileRef}
            type="file"
            accept="image/jpeg,image/png,image/webp,image/gif"
            className="hidden"
            onChange={(e) => onFile(e.target.files?.[0] || null)}
          />
          {imageUrl ? (
            <div className="relative inline-block">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={imageUrl}
                alt="پیوست"
                className="h-28 rounded-xl border border-[#D4AF7A]/20 object-cover"
              />
              <button
                type="button"
                onClick={() => setImageUrl(null)}
                className="absolute -left-2 -top-2 rounded-full bg-red-500/90 p-1 text-white"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            </div>
          ) : (
            <button
              type="button"
              onClick={() => fileRef.current?.click()}
              disabled={uploading}
              className="inline-flex items-center gap-2 rounded-xl border border-dashed border-[#D4AF7A]/25 px-4 py-3 text-sm text-[#8A8279] hover:border-[#D4AF7A]/50 hover:text-[#D4AF7A] disabled:opacity-50"
            >
              {uploading ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <ImagePlus className="h-4 w-4" />
              )}
              انتخاب تصویر
            </button>
          )}
        </div>

        {error && <p className="text-sm text-red-400">{error}</p>}

        <button
          type="submit"
          disabled={submitting || uploading}
          className="flex w-full items-center justify-center gap-2 rounded-full bg-[#D4AF7A] py-3.5 text-sm font-semibold text-[#0F0D0C] hover:opacity-90 disabled:opacity-60"
        >
          {submitting && <Loader2 className="h-4 w-4 animate-spin" />}
          ثبت تیکت
        </button>
      </form>
    </div>
  );
}
