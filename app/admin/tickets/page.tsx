"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Loader2, Search } from "lucide-react";
import {
  ticketStatusLabelAdmin,
  ticketStatusColor,
  ticketPriorityLabel,
  ticketPriorityColor,
} from "@/lib/ticket-labels";

type Ticket = {
  id: string;
  ticketNumber: string;
  subject: string;
  status: string;
  priority: string;
  updatedAt: string;
  createdAt: string;
  user: { id: string; name: string | null; phone: string | null; email: string | null };
  order?: { id: string; orderNumber: string } | null;
  messages: { body: string }[];
  _count: { messages: number };
};

const STATUS_FILTERS = [
  { value: "", label: "همه" },
  { value: "OPEN", label: "باز" },
  { value: "WAITING", label: "منتظر مشتری" },
  { value: "ANSWERED", label: "پاسخ‌داده‌شده" },
  { value: "CLOSED", label: "بسته" },
];

export default function AdminTicketsPage() {
  const router = useRouter();
  const [tickets, setTickets] = useState<Ticket[]>([]);
  const [openCount, setOpenCount] = useState(0);
  const [loading, setLoading] = useState(true);
  const [status, setStatus] = useState("");
  const [q, setQ] = useState("");
  const [qInput, setQInput] = useState("");

  const load = (s = status, query = q) => {
    setLoading(true);
    const params = new URLSearchParams();
    if (s) params.set("status", s);
    if (query) params.set("q", query);
    fetch(`/api/admin/tickets?${params}`)
      .then(async (r) => {
        if (r.status === 401) {
          router.push("/admin");
          return;
        }
        const data = await r.json();
        setTickets(data.tickets || []);
        setOpenCount(data.openCount || 0);
      })
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [status, q]);

  return (
    <div>
      <div className="mb-6 flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-[#F5F0EB]">تیکت‌های پشتیبانی</h1>
          <p className="mt-1 text-sm text-[#8A8279]">
            {openCount > 0
              ? `${openCount} تیکت نیازمند رسیدگی`
              : "تیکت بازی برای رسیدگی نیست"}
          </p>
        </div>
      </div>

      <div className="mb-5 flex flex-col gap-3 sm:flex-row sm:items-center">
        <div className="flex flex-wrap gap-2">
          {STATUS_FILTERS.map((f) => (
            <button
              key={f.value || "all"}
              type="button"
              onClick={() => setStatus(f.value)}
              className={`rounded-full px-3.5 py-1.5 text-xs transition ${
                status === f.value
                  ? "bg-[#D4AF7A] font-medium text-[#0F0D0C]"
                  : "border border-white/10 text-[#8A8279] hover:border-[#D4AF7A]/30 hover:text-[#D4AF7A]"
              }`}
            >
              {f.label}
            </button>
          ))}
        </div>
        <form
          onSubmit={(e) => {
            e.preventDefault();
            setQ(qInput.trim());
          }}
          className="flex flex-1 gap-2 sm:max-w-xs sm:ms-auto"
        >
          <input
            value={qInput}
            onChange={(e) => setQInput(e.target.value)}
            placeholder="جستجو شماره، موضوع، نام..."
            className="w-full rounded-xl border border-[#D4AF7A]/20 bg-[#0F0D0C] px-3 py-2 text-sm text-[#F5F0EB] outline-none focus:border-[#D4AF7A]/50"
          />
          <button
            type="submit"
            className="rounded-xl border border-[#D4AF7A]/25 px-3 text-[#D4AF7A] hover:bg-[#D4AF7A]/10"
          >
            <Search className="h-4 w-4" />
          </button>
        </form>
      </div>

      {loading ? (
        <div className="flex justify-center py-16">
          <Loader2 className="h-8 w-8 animate-spin text-[#D4AF7A]" />
        </div>
      ) : tickets.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-[#D4AF7A]/20 py-16 text-center text-[#8A8279]">
          تیکتی یافت نشد.
        </div>
      ) : (
        <div className="space-y-3">
          {tickets.map((t) => (
            <Link
              key={t.id}
              href={`/admin/tickets/${t.id}`}
              className="block rounded-2xl border border-[#D4AF7A]/15 bg-[#1A1715]/40 p-5 transition hover:border-[#D4AF7A]/45"
            >
              <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="font-mono text-[#D4AF7A]" dir="ltr">
                    {t.ticketNumber}
                  </span>
                  <span
                    className={`rounded-full px-2.5 py-0.5 text-xs ${
                      ticketStatusColor[t.status] || ""
                    }`}
                  >
                    {ticketStatusLabelAdmin[t.status] || t.status}
                  </span>
                  <span
                    className={`text-xs ${ticketPriorityColor[t.priority] || ""}`}
                  >
                    اولویت: {ticketPriorityLabel[t.priority] || t.priority}
                  </span>
                </div>
                <span className="text-xs text-[#6B645C]">
                  {new Date(t.updatedAt).toLocaleDateString("fa-IR", {
                    month: "short",
                    day: "numeric",
                    hour: "2-digit",
                    minute: "2-digit",
                  })}
                </span>
              </div>
              <p className="font-medium text-[#F5F0EB]">{t.subject}</p>
              <p className="mt-1 text-sm text-[#8A8279]">
                {t.user.name || "مشتری"}
                {t.user.phone ? ` · ${t.user.phone}` : ""}
                {t.order ? ` · سفارش ${t.order.orderNumber}` : ""}
                {` · ${t._count.messages} پیام`}
              </p>
              {t.messages[0] && (
                <p className="mt-1 line-clamp-1 text-xs text-[#6B645C]">
                  {t.messages[0].body}
                </p>
              )}
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
