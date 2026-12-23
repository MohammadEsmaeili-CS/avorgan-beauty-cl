"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useAuth } from "@/components/AuthProvider";
import { Loader2, Plus, ArrowRight, LifeBuoy } from "lucide-react";
import {
  ticketStatusLabel,
  ticketStatusColor,
} from "@/lib/ticket-labels";

type Ticket = {
  id: string;
  ticketNumber: string;
  subject: string;
  status: string;
  priority: string;
  updatedAt: string;
  createdAt: string;
  order?: { id: string; orderNumber: string } | null;
  messages: { body: string; createdAt: string }[];
  _count: { messages: number };
};

export default function AccountTicketsPage() {
  const router = useRouter();
  const { user, loading: authLoading } = useAuth();
  const [tickets, setTickets] = useState<Ticket[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (authLoading) return;
    if (!user) {
      router.replace("/login");
      return;
    }
    fetch("/api/auth/tickets", { credentials: "include" })
      .then((r) => (r.ok ? r.json() : { tickets: [] }))
      .then((data) => setTickets(data.tickets || []))
      .finally(() => setLoading(false));
  }, [user, authLoading, router]);

  if (authLoading || loading) {
    return (
      <div className="flex min-h-[50vh] items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-[#D4AF7A]" />
      </div>
    );
  }

  if (!user) return null;

  return (
    <div className="mx-auto max-w-3xl px-4 py-12 sm:px-6">
      <div className="mb-2 flex items-center gap-2 text-sm text-[#8A8279]">
        <Link href="/account" className="hover:text-[#D4AF7A]">
          حساب کاربری
        </Link>
        <ArrowRight className="h-3.5 w-3.5" />
        <span className="text-[#F5F0EB]">تیکت‌ها</span>
      </div>

      <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="flex items-center gap-2 text-2xl font-bold text-[#F5F0EB]">
            <LifeBuoy className="h-6 w-6 text-[#D4AF7A]" />
            پشتیبانی
          </h1>
          <p className="mt-1 text-sm text-[#8A8279]">
            سوال یا مشکلی دارید؟ از اینجا تیکت بزنید.
          </p>
        </div>
        <Link
          href="/account/tickets/new"
          className="inline-flex items-center gap-2 rounded-full bg-[#D4AF7A] px-5 py-2.5 text-sm font-semibold text-[#0F0D0C] hover:opacity-90"
        >
          <Plus className="h-4 w-4" />
          تیکت جدید
        </Link>
      </div>

      {tickets.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-[#D4AF7A]/20 py-16 text-center text-[#8A8279]">
          هنوز تیکتی ثبت نکرده‌اید.
          <div className="mt-4">
            <Link
              href="/account/tickets/new"
              className="text-[#D4AF7A] hover:underline"
            >
              اولین تیکت را بسازید
            </Link>
          </div>
        </div>
      ) : (
        <div className="space-y-3">
          {tickets.map((t) => (
            <Link
              key={t.id}
              href={`/account/tickets/${t.id}`}
              className="block rounded-2xl border border-[#D4AF7A]/15 bg-[#1A1715]/40 p-5 transition hover:border-[#D4AF7A]/40"
            >
              <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
                <span className="font-mono text-sm text-[#D4AF7A]" dir="ltr">
                  {t.ticketNumber}
                </span>
                <span
                  className={`rounded-full px-2.5 py-0.5 text-xs ${
                    ticketStatusColor[t.status] || ""
                  }`}
                >
                  {ticketStatusLabel[t.status] || t.status}
                </span>
              </div>
              <p className="font-medium text-[#F5F0EB]">{t.subject}</p>
              {t.messages[0] && (
                <p className="mt-1 line-clamp-1 text-sm text-[#8A8279]">
                  {t.messages[0].body}
                </p>
              )}
              <p className="mt-2 text-xs text-[#6B645C]">
                {new Date(t.updatedAt).toLocaleDateString("fa-IR", {
                  year: "numeric",
                  month: "short",
                  day: "numeric",
                  hour: "2-digit",
                  minute: "2-digit",
                })}
                {t.order ? ` · سفارش ${t.order.orderNumber}` : ""}
                {` · ${t._count.messages} پیام`}
              </p>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
