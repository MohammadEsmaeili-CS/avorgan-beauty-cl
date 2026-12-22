"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Loader2, Ticket } from "lucide-react";

type Coupon = {
  id: string;
  code: string;
  type: string;
  value: number;
  minOrder: number;
  maxUses: number | null;
  usedCount: number;
  expiresAt: string | null;
  isActive: boolean;
};

export default function AdminCouponsPage() {
  const router = useRouter();
  const [coupons, setCoupons] = useState<Coupon[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [msg, setMsg] = useState("");
  const [form, setForm] = useState({
    code: "",
    type: "PERCENT",
    value: "10",
    minOrder: "0",
    maxUses: "",
    expiresAt: "",
  });

  const load = () => {
    fetch("/api/admin/coupons")
      .then(async (r) => {
        if (r.status === 401) {
          router.push("/admin");
          return;
        }
        const d = await r.json();
        setCoupons(d.coupons || []);
      })
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    load();
  }, [router]);

  const create = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setMsg("");
    try {
      const res = await fetch("/api/admin/coupons", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      const data = await res.json();
      if (!res.ok) setMsg(data.error || "خطا");
      else {
        setMsg("کد ساخته شد");
        setForm({ code: "", type: "PERCENT", value: "10", minOrder: "0", maxUses: "", expiresAt: "" });
        load();
      }
    } catch {
      setMsg("خطای شبکه");
    }
    setSaving(false);
  };

  const toggle = async (id: string, isActive: boolean) => {
    await fetch(`/api/admin/coupons/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ isActive: !isActive }),
    });
    load();
  };

  const remove = async (id: string) => {
    if (!confirm("حذف این کد؟")) return;
    await fetch(`/api/admin/coupons/${id}`, { method: "DELETE" });
    load();
  };

  const input =
    "w-full rounded-xl border border-[#D4AF7A]/20 bg-[#0F0D0C] px-3 py-2.5 text-sm text-[#F5F0EB] outline-none";

  if (loading) {
    return (
      <div className="flex justify-center py-20">
        <Loader2 className="h-8 w-8 animate-spin text-[#D4AF7A]" />
      </div>
    );
  }

  return (
    <div className="max-w-3xl">
      <div className="mb-6 flex items-center gap-2">
        <Ticket className="h-6 w-6 text-[#D4AF7A]" />
        <h1 className="text-xl font-bold text-[#F5F0EB] sm:text-2xl">کدهای تخفیف</h1>
      </div>

      <form
        onSubmit={create}
        className="mb-10 space-y-3 rounded-2xl border border-[#D4AF7A]/15 bg-[#1A1715]/50 p-5"
      >
        <p className="text-sm text-[#8A8279]">ساخت کد جدید</p>
        <div className="grid gap-3 sm:grid-cols-2">
          <input
            className={input}
            placeholder="کد (مثلا WELCOME10)"
            value={form.code}
            onChange={(e) => setForm((p) => ({ ...p, code: e.target.value }))}
            required
            dir="ltr"
          />
          <select
            className={input}
            value={form.type}
            onChange={(e) => setForm((p) => ({ ...p, type: e.target.value }))}
          >
            <option value="PERCENT">درصدی</option>
            <option value="FIXED">مبلغ ثابت (تومان)</option>
          </select>
          <input
            className={input}
            type="number"
            placeholder="مقدار"
            value={form.value}
            onChange={(e) => setForm((p) => ({ ...p, value: e.target.value }))}
            required
            dir="ltr"
          />
          <input
            className={input}
            type="number"
            placeholder="حداقل مبلغ سفارش"
            value={form.minOrder}
            onChange={(e) => setForm((p) => ({ ...p, minOrder: e.target.value }))}
            dir="ltr"
          />
          <input
            className={input}
            type="number"
            placeholder="حداکثر تعداد استفاده (خالی = نامحدود)"
            value={form.maxUses}
            onChange={(e) => setForm((p) => ({ ...p, maxUses: e.target.value }))}
            dir="ltr"
          />
          <input
            className={input}
            type="date"
            value={form.expiresAt}
            onChange={(e) => setForm((p) => ({ ...p, expiresAt: e.target.value }))}
            dir="ltr"
          />
        </div>
        {msg && <p className="text-sm text-emerald-400">{msg}</p>}
        <button
          type="submit"
          disabled={saving}
          className="rounded-full bg-[#D4AF7A] px-6 py-2.5 text-sm font-semibold text-[#0F0D0C] disabled:opacity-60"
        >
          {saving ? "..." : "ایجاد کد"}
        </button>
      </form>

      <div className="space-y-3">
        {coupons.map((c) => (
          <div
            key={c.id}
            className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#D4AF7A]/12 bg-[#1A1715]/40 px-4 py-3"
          >
            <div>
              <p className="font-mono text-[#D4AF7A]" dir="ltr">
                {c.code}
              </p>
              <p className="text-xs text-[#8A8279]">
                {c.type === "PERCENT" ? `${c.value}٪` : `${c.value.toLocaleString("fa-IR")} تومان`}
                {" · "}
                استفاده: {c.usedCount}
                {c.maxUses != null ? `/${c.maxUses}` : ""}
                {" · "}
                {c.isActive ? "فعال" : "غیرفعال"}
              </p>
            </div>
            <div className="flex gap-2 text-sm">
              <button
                type="button"
                onClick={() => toggle(c.id, c.isActive)}
                className="text-[#8A8279] hover:text-[#D4AF7A]"
              >
                {c.isActive ? "غیرفعال" : "فعال"}
              </button>
              <button
                type="button"
                onClick={() => remove(c.id)}
                className="text-red-400/80 hover:text-red-400"
              >
                حذف
              </button>
            </div>
          </div>
        ))}
        {coupons.length === 0 && (
          <p className="text-center text-[#8A8279]">هنوز کدی نساخته‌اید.</p>
        )}
      </div>
    </div>
  );
}
