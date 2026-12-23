"use client";

import { useEffect, useState, useRef } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { useAuth } from "@/components/AuthProvider";
import { ArrowRight, Loader2, Send, ImagePlus, X } from "lucide-react";
import {
  ticketStatusLabel,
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
  updatedAt: string;
  order?: { id: string; orderNumber: string } | null;
  messages: Message[];
};

export default function AccountTicketDetailPage() {
  const params = useParams();
  const router = useRouter();
  const id = params.id as string;
  const { user, loading: authLoading } = useAuth();
  const [ticket, setTicket] = useState<Ticket | null>(null);
  const [loading, setLoading] = useState(true);
  const [reply, setReply] = useState("");
  const [imageUrl, setImageUrl] = useState<string | null>(null);
  const [uploading, setUploading] = useState(false);
  const [sending, setSending] = useState(false);
  const [actionLoading, setActionLoading] = useState(false);
  const [error, setError] = useState("");
  const bottomRef = useRef<HTMLDivElement>(null);
  const fileRef = useRef<HTMLInputElement>(null);

  const load = () => {
    return fetch(`/api/auth/tickets/${id}`, { credentials: "include" })
      .then(async (r) => {
        if (r.status === 401) {
          router.replace("/login");
          return;
        }
        if (!r.ok) {
          setTicket(null);
          return;
        }
        const data = await r.json();
        setTicket(data.ticket);
      })
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    if (authLoading) return;
    if (!user) {
      router.replace("/login");
      return;
    }
    load();
  }, [user, authLoading, id, router]);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [ticket?.messages.length]);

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

  const sendReply = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!reply.trim() && !imageUrl) return;
    setSending(true);
    setError("");
    try {
      const res = await fetch(`/api/auth/tickets/${id}/messages`, {
        method: "POST",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          message: reply.trim() || "(تصویر پیوست)",
          imageUrl: imageUrl || undefined,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "خطا");
        return;
      }
      setReply("");
      setImageUrl(null);
      await load();
    } catch {
      setError("خطای شبکه");
    } finally {
      setSending(false);
    }
  };

  const toggleClose = async () => {
    if (!ticket) return;
    setActionLoading(true);
    try {
      const action = ticket.status === "CLOSED" ? "reopen" : "close";
      const res = await fetch(`/api/auth/tickets/${id}`, {
        method: "PATCH",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action }),
      });
      if (res.ok) {
        const data = await res.json();
        setTicket(data.ticket);
      }
    } finally {
      setActionLoading(false);
    }
  };

  if (authLoading || loading) {
    return (
      <div className="flex min-h-[50vh] items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-[#D4AF7A]" />
      </div>
    );
  }

  if (!ticket) {
    return (
      <div className="py-16 text-center text-[#8A8279]">
        تیکت یافت نشد.{" "}
        <Link href="/account/tickets" className="text-[#D4AF7A] hover:underline">
          بازگشت
        </Link>
      </div>
    );
  }

  const isClosed = ticket.status === "CLOSED";

  return (
    <div className="mx-auto max-w-2xl px-4 py-10 sm:px-6">
      <div className="mb-4 flex items-center gap-2 text-sm text-[#8A8279]">
        <Link href="/account/tickets" className="hover:text-[#D4AF7A]">
          تیکت‌ها
        </Link>
        <ArrowRight className="h-3.5 w-3.5" />
        <span className="font-mono text-[#F5F0EB]" dir="ltr">
          {ticket.ticketNumber}
        </span>
      </div>

      <div className="mb-6 flex flex-wrap items-start justify-between gap-3">
        <div>
          <h1 className="text-xl font-bold text-[#F5F0EB] sm:text-2xl">
            {ticket.subject}
          </h1>
          <div className="mt-2 flex flex-wrap items-center gap-2">
            <span
              className={`rounded-full px-2.5 py-0.5 text-xs ${
                ticketStatusColor[ticket.status] || ""
              }`}
            >
              {ticketStatusLabel[ticket.status] || ticket.status}
            </span>
            {ticket.order && (
              <span className="text-xs text-[#8A8279]">
                سفارش:{" "}
                <span className="font-mono text-[#D4AF7A]" dir="ltr">
                  {ticket.order.orderNumber}
                </span>
              </span>
            )}
          </div>
        </div>
        <button
          type="button"
          onClick={toggleClose}
          disabled={actionLoading}
          className="rounded-full border border-white/10 px-4 py-2 text-xs text-[#8A8279] transition hover:border-[#D4AF7A]/30 hover:text-[#D4AF7A] disabled:opacity-50"
        >
          {isClosed ? "باز کردن مجدد" : "بستن تیکت"}
        </button>
      </div>

      <div className="mb-6 space-y-3">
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
                {m.isAdmin ? "پشتیبانی" : m.authorName || "شما"}
              </span>
              <span className="text-[#6B645C]">
                {new Date(m.createdAt).toLocaleString("fa-IR")}
              </span>
            </div>
            <p className="whitespace-pre-wrap text-sm leading-7 text-[#F5F0EB]">
              {m.body}
            </p>
            {m.imageUrl && (
              <a
                href={m.imageUrl}
                target="_blank"
                rel="noreferrer"
                className="mt-3 block"
              >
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

      {!isClosed ? (
        <form onSubmit={sendReply} className="space-y-3">
          <textarea
            value={reply}
            onChange={(e) => setReply(e.target.value)}
            rows={3}
            placeholder="پاسخ خود را بنویسید..."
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
              ارسال
            </button>
          </div>

          {error && <p className="text-sm text-red-400">{error}</p>}
        </form>
      ) : (
        <p className="rounded-xl border border-dashed border-white/10 py-6 text-center text-sm text-[#8A8279]">
          این تیکت بسته‌شده است. برای ادامه گفتگو آن را باز کنید.
        </p>
      )}
    </div>
  );
}
