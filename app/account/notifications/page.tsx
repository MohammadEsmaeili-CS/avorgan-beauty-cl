"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useAuth } from "@/components/AuthProvider";
import { ArrowRight, Bell, Loader2 } from "lucide-react";

type Notif = {
  id: string;
  title: string;
  body: string | null;
  href: string | null;
  readAt: string | null;
  createdAt: string;
};

export default function AccountNotificationsPage() {
  const router = useRouter();
  const { user, loading: authLoading } = useAuth();
  const [items, setItems] = useState<Notif[]>([]);
  const [loading, setLoading] = useState(true);

  const load = () =>
    fetch("/api/auth/notifications", { credentials: "include" })
      .then((r) => (r.ok ? r.json() : { notifications: [] }))
      .then((data) => setItems(data.notifications || []))
      .finally(() => setLoading(false));

  useEffect(() => {
    if (authLoading) return;
    if (!user) {
      router.replace("/login");
      return;
    }
    load();
  }, [user, authLoading, router]);

  const markAll = async () => {
    await fetch("/api/auth/notifications", {
      method: "PATCH",
      credentials: "include",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "read_all" }),
    });
    await load();
  };

  const openOne = async (n: Notif) => {
    if (!n.readAt) {
      await fetch("/api/auth/notifications", {
        method: "PATCH",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id: n.id }),
      });
    }
    if (n.href) router.push(n.href);
    else await load();
  };

  if (authLoading || loading) {
    return (
      <div className="flex min-h-[50vh] items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-[#D4AF7A]" />
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-3xl px-4 py-12 sm:px-6">
      <div className="mb-2 flex items-center gap-2 text-sm text-[#8A8279]">
        <Link href="/account" className="hover:text-[#D4AF7A]">
          حساب کاربری
        </Link>
        <ArrowRight className="h-3.5 w-3.5" />
        <span className="text-[#F5F0EB]">اعلان‌ها</span>
      </div>

      <div className="mb-6 flex items-center justify-between gap-3">
        <h1 className="flex items-center gap-2 text-2xl font-bold text-[#F5F0EB]">
          <Bell className="h-6 w-6 text-[#D4AF7A]" />
          اعلان‌ها
        </h1>
        <button
          type="button"
          onClick={markAll}
          className="text-xs text-[#8A8279] hover:text-[#D4AF7A]"
        >
          همه خوانده شد
        </button>
      </div>

      {items.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-[#D4AF7A]/20 py-14 text-center text-[#8A8279]">
          اعلانی نیست.
        </div>
      ) : (
        <div className="space-y-2">
          {items.map((n) => (
            <button
              key={n.id}
              type="button"
              onClick={() => openOne(n)}
              className={`block w-full rounded-2xl border p-4 text-right transition ${
                n.readAt
                  ? "border-[#D4AF7A]/10 bg-[#1A1715]/30"
                  : "border-[#D4AF7A]/25 bg-[#D4AF7A]/8"
              }`}
            >
              <p className="font-medium text-[#F5F0EB]">{n.title}</p>
              {n.body && (
                <p className="mt-1 text-sm text-[#8A8279]">{n.body}</p>
              )}
              <p className="mt-2 text-[11px] text-[#6B645C]">
                {new Date(n.createdAt).toLocaleString("fa-IR")}
              </p>
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
