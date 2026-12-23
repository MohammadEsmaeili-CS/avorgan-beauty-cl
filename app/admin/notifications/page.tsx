"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Bell, Loader2 } from "lucide-react";

type Notif = {
  id: string;
  title: string;
  body: string | null;
  href: string | null;
  readAt: string | null;
  createdAt: string;
};

export default function AdminNotificationsPage() {
  const router = useRouter();
  const [items, setItems] = useState<Notif[]>([]);
  const [loading, setLoading] = useState(true);

  const load = () =>
    fetch("/api/admin/notifications")
      .then(async (r) => {
        if (r.status === 401) {
          router.push("/admin");
          return;
        }
        const data = await r.json();
        setItems(data.notifications || []);
      })
      .finally(() => setLoading(false));

  useEffect(() => {
    load();
  }, []);

  const markAll = async () => {
    await fetch("/api/admin/notifications", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "read_all" }),
    });
    await load();
  };

  const openOne = async (n: Notif) => {
    if (!n.readAt) {
      await fetch("/api/admin/notifications", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id: n.id }),
      });
    }
    if (n.href) router.push(n.href);
    else await load();
  };

  if (loading) {
    return (
      <div className="flex justify-center py-20">
        <Loader2 className="h-8 w-8 animate-spin text-[#D4AF7A]" />
      </div>
    );
  }

  return (
    <div>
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
        <div className="rounded-2xl border border-dashed border-[#D4AF7A]/20 py-16 text-center text-[#8A8279]">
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
              {n.body && <p className="mt-1 text-sm text-[#8A8279]">{n.body}</p>}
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
