"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Loader2, Package, ShoppingBag, LogOut, Settings, Users } from "lucide-react";

export default function AdminPage() {
  const router = useRouter();
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [checking, setChecking] = useState(true);
  const [authed, setAuthed] = useState(false);

  useEffect(() => {
    fetch("/api/admin/products")
      .then((r) => {
        if (r.ok) setAuthed(true);
      })
      .finally(() => setChecking(false));
  }, []);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const res = await fetch("/api/admin/auth", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ password }),
      });
      if (res.ok) {
        setAuthed(true);
        router.refresh();
      } else {
        const data = await res.json();
        setError(data.error || "رمز اشتباه است");
      }
    } catch {
      setError("خطای شبکه");
    }
    setLoading(false);
  };

  const handleLogout = async () => {
    await fetch("/api/admin/auth", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "logout" }),
    });
    setAuthed(false);
    router.refresh();
  };

  if (checking) {
    return (
      <div className="flex justify-center py-20">
        <Loader2 className="h-8 w-8 animate-spin text-[#D4AF7A]" />
      </div>
    );
  }

  if (!authed) {
    return (
      <div className="mx-auto max-w-sm py-12 sm:py-16">
        <h1 className="mb-6 text-center text-2xl font-bold text-[#D4AF7A]">
          ورود به پنل مدیریت
        </h1>
        <form onSubmit={handleLogin} className="space-y-4">
          <div>
            <label className="mb-1.5 block text-sm text-[#8A8279]">رمز عبور ادمین</label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full rounded-xl border border-[#D4AF7A]/20 bg-[#1A1715] px-4 py-3.5 text-base text-[#F5F0EB] outline-none focus:border-[#D4AF7A]/50"
              placeholder="رمز عبور"
              autoFocus
            />
          </div>
          {error && <p className="text-sm text-red-400">{error}</p>}
          <button
            type="submit"
            disabled={loading}
            className="flex w-full items-center justify-center gap-2 rounded-full bg-[#D4AF7A] py-3.5 text-sm font-semibold text-[#0F0D0C] hover:opacity-90 disabled:opacity-60"
          >
            {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : "ورود"}
          </button>
        </form>
        <p className="mt-4 text-center text-xs text-[#8A8279]">
          رمز از متغیر ADMIN_PASSWORD در فایل .env خوانده می‌شود
        </p>
      </div>
    );
  }

  const cards = [
    {
      href: "/admin/products",
      title: "محصولات",
      desc: "افزودن، ویرایش، موجودی و تصاویر",
      icon: Package,
    },
    {
      href: "/admin/orders",
      title: "سفارش‌ها",
      desc: "جزئیات، آدرس و تغییر وضعیت",
      icon: ShoppingBag,
    },
    {
      href: "/admin/users",
      title: "مشتریان",
      desc: "اعضا، موبایل و تعداد خرید",
      icon: Users,
    },
    {
      href: "/admin/settings",
      title: "تنظیمات تماس",
      desc: "تلفن، واتساپ، ایمیل و آدرس سایت",
      icon: Settings,
    },
  ];

  return (
    <div>
      <div className="mb-8 flex items-center justify-between gap-3">
        <h1 className="text-xl font-bold text-[#F5F0EB] sm:text-2xl">داشبورد</h1>
        <button
          onClick={handleLogout}
          className="flex items-center gap-2 text-sm text-[#8A8279] hover:text-red-400"
        >
          <LogOut className="h-4 w-4" />
          خروج
        </button>
      </div>

      <div className="grid gap-3 sm:grid-cols-2 sm:gap-4">
        {cards.map((c) => (
          <Link
            key={c.href}
            href={c.href}
            className="flex items-center gap-4 rounded-2xl border border-[#D4AF7A]/15 bg-[#1A1715]/50 p-5 transition hover:border-[#D4AF7A]/40 sm:p-6"
          >
            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-[#D4AF7A]/15">
              <c.icon className="h-6 w-6 text-[#D4AF7A]" />
            </div>
            <div className="min-w-0">
              <p className="font-semibold text-[#F5F0EB]">{c.title}</p>
              <p className="text-sm text-[#8A8279]">{c.desc}</p>
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
}
