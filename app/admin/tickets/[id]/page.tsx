"use client";

import { useEffect, useState, useRef } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { ArrowRight, Loader2, Phone, Send, ImagePlus, X } from "lucide-react";
import {
  ticketStatusLabelAdmin,
  ticketStatusColor,
} from "@/lib/ticket-labels";

type Message = {
  id: string;
  isAdmin: boolean;
  body: string;
  authorName: string | null;
  imageUrl: string | null;
  createdAt: string;
};

type Ticket = {
  id: string;
  ticketNumber: string;
  subject: string;
  status: string;
  priority: string;
  createdAt: string;
  user: {
    id: string;
    name: string | null;
    phone: string | null;
    email: string | null;
  };
  order?: { id: string; orderNumber: string; status: string } | null;
  messages: Message[];
};

const CANNED = [
  "سلام، تیکت شما دریافت شد. به زودی بررسی می‌کنیم.",
  "سلام، سفارش شما در حال آماده‌سازی است و به‌زودی ارسال می‌شود.",
  "سلام، لطفاً شماره پیگیری مرسوله را از بخش سفارش‌ها بررسی کنید.",
  "سلام، مشکل شما برطرف شد. در صورت نیاز دوباره پیام بدهید.",
  "با تشکر از شکیبایی شما. اگر سوال دیگری دارید در خدمتم.",
];

export default function AdminTicketDetailPage() {
  const params = useParams();
  const router = useRouter();
  const id = params.id as string;

  const [ticket, setTicket] = useState<Ticket | null>(null);
  const [loading, setLoading] = useState(true);
  const [reply, setReply] = useState("");
  const [imageUrl, setImageUrl] = useState<string | null>(null);
  const [uploading, setUploading] = useState(false);
  const [status, setStatus] = useState("");
  const [priority, setPriority] = useState("");
  const [sending, setSending] = useState(false);
  const [saving, setSaving] = useState(false);
  const [msg, setMsg] = useState("");
  const bottomRef = useRef<HTMLDivElement>(null);
  const fileRef = useRef<HTMLInputElement>(null);

  const load = () =>
    fetch(`/api/admin/tickets/${id}`)
      .then(async (r) => {
        if (r.status === 401) {
          router.push("/admin");
          return;
        }
        if (!r.ok) {
          setTicket(null);
          return;
        }
        const data = await r.json();
        setTicket(data.ticket);
        setStatus(data.ticket.status);
        setPriority(data.ticket.priority);
      })
      .finally(() => setLoading(false));

  useEffect(() => {
    load();
  }, [id]);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [ticket?.messages.length]);

  const onFile = async (file: File | null) => {
    if (!file) return;
    setUploading(true);
    setMsg("");
    try {
      const fd = new FormData();
      fd.append("file", file);
      const res = await fetch("/api/admin/upload", {
        method: "POST",
        body: fd,
      });
      const data = await res.json();
      if (!res.ok) {
        setMsg(data.error || "خطا در آپلود");
        return;
      }
      setImageUrl(data.url);
    } catch {
      setMsg("خطای شبکه در آپلود");
    } finally {
      setUploading(false);
      if (fileRef.current) fileRef.current.value = "";
    }
  };

  const sendReply = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!reply.trim() && !imageUrl) return;
    setSending(true);
    setMsg("");
    try {
      const res = await fetch(`/api/admin/tickets/${id}/messages`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          message: reply.trim() || "(تصویر پیوست)",
          imageUrl: imageUrl || undefined,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setMsg(data.error || "خطا");
        return;
      }
      setReply("");
      setImageUrl(null);
      await load();
      setMsg("پاسخ ارسال شد ✓");
    } catch {
      setMsg("خطای شبکه");
    } finally {
      setSending(false);
    }
  };

  const saveMeta = async () => {
    setSaving(true);
    setMsg("");
    try {
      const res = await fetch(`/api/admin/tickets/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status, priority }),
      });
      const data = await res.json();
      if (!res.ok) {
        setMsg(data.error || "خطا");
        return;
      }
      setTicket(data.ticket);
      setMsg("ذخیره شد ✓");
    } catch {
      setMsg("خطای شبکه");
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="flex justify-center py-20">
        <Loader2 className="h-8 w-8 animate-spin text-[#D4AF7A]" />
      </div>
    );
  }

  if (!ticket) {
    return (
      <div className="py-16 text-center text-[#8A8279]">
        تیکت یافت نشد.{" "}
        <Link href="/admin/tickets" className="text-[#D4AF7A] hover:underline">
          بازگشت
        </Link>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-2xl">
      <div className="mb-5 flex items-center gap-2 text-sm text-[#8A8279]">
        <Link href="/admin/tickets" className="hover:text-[#D4AF7A]">
          تیکت‌ها
        </Link>
        <ArrowRight className="h-3.5 w-3.5" />
        <span className="font-mono text-[#F5F0EB]" dir="ltr">
          {ticket.ticketNumber}
        </span>
      </div>

      <div className="mb-6">
        <h1 className="text-xl font-bold text-[#F5F0EB] sm:text-2xl">
          {ticket.subject}
        </h1>
        <span
          className={`mt-2 inline-block rounded-full px-2.5 py-0.5 text-xs ${
            ticketStatusColor[ticket.status] || ""
          }`}
        >
          {ticketStatusLabelAdmin[ticket.status] || ticket.status}
        </span>
      </div>

      <section className="mb-5 rounded-2xl border border-[#D4AF7A]/20 bg-[#1A1715]/60 p-4 sm:p-5">
        <h2 className="mb-3 text-xs font-semibold uppercase tracking-wide text-[#D4AF7A]">
          مشتری
        </h2>
        <p className="text-lg font-medium text-[#F5F0EB]">
          {ticket.user.name || "بدون نام"}
        </p>
        {ticket.user.phone && (
          <a
            href={`tel:${ticket.user.phone}`}
            className="mt-1 flex items-center gap-2 text-[#D4AF7A] hover:underline"
            dir="ltr"
          >
            <Phone className="h-4 w-4" />
            {ticket.user.phone}
          </a>
        )}
        {ticket.user.email && (
          <p className="mt-1 text-sm text-[#8A8279]" dir="ltr">
            {ticket.user.email}
          </p>
        )}
        {ticket.order && (
          <p className="mt-2 text-sm text-[#8A8279]">
            سفارش مرتبط:{" "}
            <Link
              href={`/admin/orders/${ticket.order.id}`}
              className="font-mono text-[#D4AF7A] hover:underline"
              dir="ltr"
            >
              {ticket.order.orderNumber}
            </Link>
          </p>
        )}
      </section>

      <section className="mb-5 rounded-2xl border border-[#D4AF7A]/20 bg-[#1A1715]/60 p-4 sm:p-5">
        <h2 className="mb-3 text-xs font-semibold uppercase tracking-wide text-[#D4AF7A]">
          مدیریت
        </h2>
        <div className="grid gap-3 sm:grid-cols-2">
          <div>
            <label className="mb-1 block text-xs text-[#8A8279]">وضعیت</label>
            <select
              value={status}
              onChange={(e) => setStatus(e.target.value)}
              className="w-full rounded-xl border border-[#D4AF7A]/20 bg-[#0F0D0C] px-3 py-2.5 text-sm text-[#F5F0EB] outline-none"
            >
              <option value="OPEN">باز</option>
              <option value="ANSWERED">پاسخ‌داده‌شده</option>
              <option value="WAITING">منتظر مشتری</option>
              <option value="CLOSED">بسته</option>
            </select>
          </div>
          <div>
            <label className="mb-1 block text-xs text-[#8A8279]">اولویت</label>
            <select
              value={priority}
              onChange={(e) => setPriority(e.target.value)}
              className="w-full rounded-xl border border-[#D4AF7A]/20 bg-[#0F0D0C] px-3 py-2.5 text-sm text-[#F5F0EB] outline-none"
            >
              <option value="LOW">کم</option>
              <option value="NORMAL">عادی</option>
              <option value="HIGH">بالا</option>
            </select>
          </div>
        </div>
        <button
          type="button"
          onClick={saveMeta}
          disabled={saving}
          className="mt-3 rounded-full border border-[#D4AF7A]/30 px-5 py-2 text-sm text-[#D4AF7A] hover:bg-[#D4AF7A]/10 disabled:opacity-50"
        >
          {saving ? "..." : "ذخیره وضعیت / اولویت"}
        </button>
      </section>

      <div className="mb-5 space-y-3">
        {ticket.messages.map((m) => (
          <div
            key={m.id}
            className={`rounded-2xl border p-4 ${
              m.isAdmin
                ? "border-[#D4AF7A]/25 bg-[#D4AF7A]/8"
                : "border-white/10 bg-[#1A1715]/60"
            }`}
          >
            <div className="mb-2 flex items-center justify-between gap-2 text-xs">
              <span className={m.isAdmin ? "text-[#D4AF7A]" : "text-[#A89F94]"}>
                {m.isAdmin ? "پشتیبانی" : m.authorName || "مشتری"}
              </span>
              <span className="text-[#6B645C]">
                {new Date(m.createdAt).toLocaleString("fa-IR")}
              </span>
            </div>
            <p className="whitespace-pre-wrap text-sm leading-7 text-[#F5F0EB]">
              {m.body}
            </p>
            {m.imageUrl && (
              <a href={m.imageUrl} target="_blank" rel="noreferrer" className="mt-3 block">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={m.imageUrl}
                  alt="پیوست"
                  className="max-h-48 rounded-xl border border-white/10"
                />
              </a>
            )}
          </div>
        ))}
        <div ref={bottomRef} />
      </div>

      <form
        onSubmit={sendReply}
        className="space-y-3 rounded-2xl border border-[#D4AF7A]/25 bg-[#1A1715]/70 p-4 sm:p-5"
      >
        <div className="flex flex-wrap gap-2">
          {CANNED.map((c) => (
            <button
              key={c}
              type="button"
              onClick={() => setReply(c)}
              className="rounded-full border border-white/10 px-3 py-1 text-[11px] text-[#8A8279] hover:border-[#D4AF7A]/30 hover:text-[#D4AF7A]"
            >
              {c.slice(0, 28)}…
            </button>
          ))}
        </div>

        <textarea
          value={reply}
          onChange={(e) => setReply(e.target.value)}
          rows={4}
          placeholder="پاسخ پشتیبانی..."
          className="w-full rounded-xl border border-[#D4AF7A]/20 bg-[#0F0D0C] px-4 py-3 text-[#F5F0EB] outline-none focus:border-[#D4AF7A]/50"
        />

        <input
          ref={fileRef}
          type="file"
          accept="image/jpeg,image/png,image/webp,image/gif"
          className="hidden"
          onChange={(e) => onFile(e.target.files?.[0] || null)}
        />

        <div className="flex flex-wrap items-center gap-3">
          {imageUrl ? (
            <div className="relative">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={imageUrl}
                alt="پیوست"
                className="h-16 rounded-lg border border-[#D4AF7A]/20 object-cover"
              />
              <button
                type="button"
                onClick={() => setImageUrl(null)}
                className="absolute -left-2 -top-2 rounded-full bg-red-500/90 p-0.5 text-white"
              >
                <X className="h-3 w-3" />
              </button>
            </div>
          ) : (
            <button
              type="button"
              onClick={() => fileRef.current?.click()}
              disabled={uploading}
              className="inline-flex items-center gap-1.5 rounded-full border border-white/10 px-3 py-1.5 text-xs text-[#8A8279] hover:border-[#D4AF7A]/30 hover:text-[#D4AF7A] disabled:opacity-50"
            >
              {uploading ? (
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
              ) : (
                <ImagePlus className="h-3.5 w-3.5" />
              )}
              تصویر
            </button>
          )}

          <button
            type="submit"
            disabled={sending || uploading || (!reply.trim() && !imageUrl)}
            className="ms-auto inline-flex items-center gap-2 rounded-full bg-[#D4AF7A] px-6 py-2.5 text-sm font-semibold text-[#0F0D0C] hover:opacity-90 disabled:opacity-50"
          >
            {sending ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <Send className="h-4 w-4" />
            )}
            ارسال پاسخ
          </button>
        </div>

        {msg && <p className="text-sm text-emerald-400">{msg}</p>}
      </form>
    </div>
  );
}
