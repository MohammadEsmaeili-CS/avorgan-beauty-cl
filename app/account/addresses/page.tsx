"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useAuth } from "@/components/AuthProvider";
import { ArrowRight, Loader2, MapPin, Plus, Star, Trash2 } from "lucide-react";

type Address = {
  id: string;
  title: string | null;
  fullName: string;
  phone: string;
  province: string;
  city: string;
  address: string;
  postalCode: string | null;
  isDefault: boolean;
};

const emptyForm = {
  title: "",
  fullName: "",
  phone: "",
  province: "",
  city: "",
  address: "",
  postalCode: "",
  isDefault: false,
};

export default function AddressesPage() {
  const router = useRouter();
  const { user, loading: authLoading } = useAuth();
  const [list, setList] = useState<Address[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState(emptyForm);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const load = () =>
    fetch("/api/auth/addresses", { credentials: "include" })
      .then((r) => (r.ok ? r.json() : { addresses: [] }))
      .then((data) => setList(data.addresses || []))
      .finally(() => setLoading(false));

  useEffect(() => {
    if (authLoading) return;
    if (!user) {
      router.replace("/login");
      return;
    }
    load();
  }, [user, authLoading, router]);

  const save = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setError("");
    try {
      const res = await fetch("/api/auth/addresses", {
        method: "POST",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "خطا");
        return;
      }
      setForm(emptyForm);
      setShowForm(false);
      await load();
    } catch {
      setError("خطای شبکه");
    } finally {
      setSaving(false);
    }
  };

  const setDefault = async (id: string) => {
    await fetch(`/api/auth/addresses/${id}`, {
      method: "PATCH",
      credentials: "include",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ isDefault: true }),
    });
    await load();
  };

  const remove = async (id: string) => {
    if (!confirm("این آدرس حذف شود؟")) return;
    await fetch(`/api/auth/addresses/${id}`, {
      method: "DELETE",
      credentials: "include",
    });
    await load();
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
        <span className="text-[#F5F0EB]">آدرس‌ها</span>
      </div>

      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <h1 className="flex items-center gap-2 text-2xl font-bold text-[#F5F0EB]">
          <MapPin className="h-6 w-6 text-[#D4AF7A]" />
          آدرس‌های من
        </h1>
        <button
          type="button"
          onClick={() => setShowForm((v) => !v)}
          className="inline-flex items-center gap-2 rounded-full bg-[#D4AF7A] px-4 py-2 text-sm font-semibold text-[#0F0D0C]"
        >
          <Plus className="h-4 w-4" />
          آدرس جدید
        </button>
      </div>

      {showForm && (
        <form
          onSubmit={save}
          className="mb-6 space-y-3 rounded-2xl border border-[#D4AF7A]/20 bg-[#1A1715]/50 p-5"
        >
          <input
            placeholder="عنوان (منزل، محل کار...)"
            value={form.title}
            onChange={(e) => setForm({ ...form, title: e.target.value })}
            className="w-full rounded-xl border border-[#D4AF7A]/20 bg-[#0F0D0C] px-4 py-2.5 text-sm text-[#F5F0EB] outline-none"
          />
          <div className="grid gap-3 sm:grid-cols-2">
            <input
              required
              placeholder="نام گیرنده"
              value={form.fullName}
              onChange={(e) => setForm({ ...form, fullName: e.target.value })}
              className="w-full rounded-xl border border-[#D4AF7A]/20 bg-[#0F0D0C] px-4 py-2.5 text-sm text-[#F5F0EB] outline-none"
            />
            <input
              required
              placeholder="موبایل"
              value={form.phone}
              onChange={(e) => setForm({ ...form, phone: e.target.value })}
              className="w-full rounded-xl border border-[#D4AF7A]/20 bg-[#0F0D0C] px-4 py-2.5 text-sm text-[#F5F0EB] outline-none"
              dir="ltr"
            />
            <input
              required
              placeholder="استان"
              value={form.province}
              onChange={(e) => setForm({ ...form, province: e.target.value })}
              className="w-full rounded-xl border border-[#D4AF7A]/20 bg-[#0F0D0C] px-4 py-2.5 text-sm text-[#F5F0EB] outline-none"
            />
            <input
              required
              placeholder="شهر"
              value={form.city}
              onChange={(e) => setForm({ ...form, city: e.target.value })}
              className="w-full rounded-xl border border-[#D4AF7A]/20 bg-[#0F0D0C] px-4 py-2.5 text-sm text-[#F5F0EB] outline-none"
            />
          </div>
          <textarea
            required
            rows={2}
            placeholder="آدرس کامل"
            value={form.address}
            onChange={(e) => setForm({ ...form, address: e.target.value })}
            className="w-full rounded-xl border border-[#D4AF7A]/20 bg-[#0F0D0C] px-4 py-2.5 text-sm text-[#F5F0EB] outline-none"
          />
          <input
            placeholder="کد پستی"
            value={form.postalCode}
            onChange={(e) => setForm({ ...form, postalCode: e.target.value })}
            className="w-full rounded-xl border border-[#D4AF7A]/20 bg-[#0F0D0C] px-4 py-2.5 text-sm text-[#F5F0EB] outline-none"
            dir="ltr"
          />
          <label className="flex items-center gap-2 text-sm text-[#8A8279]">
            <input
              type="checkbox"
              checked={form.isDefault}
              onChange={(e) => setForm({ ...form, isDefault: e.target.checked })}
            />
            آدرس پیش‌فرض
          </label>
          {error && <p className="text-sm text-red-400">{error}</p>}
          <button
            type="submit"
            disabled={saving}
            className="rounded-full bg-[#D4AF7A] px-6 py-2.5 text-sm font-semibold text-[#0F0D0C] disabled:opacity-50"
          >
            {saving ? "..." : "ذخیره آدرس"}
          </button>
        </form>
      )}

      {list.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-[#D4AF7A]/20 py-14 text-center text-[#8A8279]">
          آدرسی ثبت نشده است.
        </div>
      ) : (
        <div className="space-y-3">
          {list.map((a) => (
            <div
              key={a.id}
              className="rounded-2xl border border-[#D4AF7A]/15 bg-[#1A1715]/40 p-5"
            >
              <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <span className="font-medium text-[#F5F0EB]">
                    {a.title || a.fullName}
                  </span>
                  {a.isDefault && (
                    <span className="rounded-full bg-[#D4AF7A]/15 px-2 py-0.5 text-[10px] text-[#D4AF7A]">
                      پیش‌فرض
                    </span>
                  )}
                </div>
                <div className="flex gap-2">
                  {!a.isDefault && (
                    <button
                      type="button"
                      onClick={() => setDefault(a.id)}
                      className="rounded-full p-2 text-[#8A8279] hover:text-[#D4AF7A]"
                      title="پیش‌فرض"
                    >
                      <Star className="h-4 w-4" />
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => remove(a.id)}
                    className="rounded-full p-2 text-[#8A8279] hover:text-red-400"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>
              <p className="text-sm leading-7 text-[#8A8279]">
                {a.fullName} · <span dir="ltr">{a.phone}</span>
                <br />
                {a.province}، {a.city} — {a.address}
                {a.postalCode ? ` · ${a.postalCode}` : ""}
              </p>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
