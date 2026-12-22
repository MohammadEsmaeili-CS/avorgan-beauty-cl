"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import Image from "next/image";
import { useCart } from "@/components/CartProvider";
import { formatPrice, cn } from "@/lib/utils";
import { ArrowRight, Loader2 } from "lucide-react";

const PROVINCES = [
  "تهران",
  "اصفهان",
  "فارس",
  "خراسان رضوی",
  "آذربایجان شرقی",
  "مازندران",
  "گیلان",
  "خوزستان",
  "کرمان",
  "البرز",
  "قم",
  "یزد",
  "همدان",
  "کرمانشاه",
  "مرکزی",
  "هرمزگان",
  "سیستان و بلوچستان",
  "کردستان",
  "لرستان",
  "بوشهر",
  "زنجان",
  "قزوین",
  "اردبیل",
  "گلستان",
  "سمنان",
  "چهارمحال و بختیاری",
  "کهگیلویه و بویراحمد",
  "ایلام",
  "خراسان شمالی",
  "خراسان جنوبی",
  "آذربایجان غربی",
];

export default function CheckoutPage() {
  const router = useRouter();
  const { items, totalPrice, clearCart } = useCart();
  const [hydrated, setHydrated] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [couponInput, setCouponInput] = useState("");
  const [couponLoading, setCouponLoading] = useState(false);
  const [couponMsg, setCouponMsg] = useState("");
  const [discount, setDiscount] = useState(0);
  const [appliedCode, setAppliedCode] = useState("");

  const [form, setForm] = useState({
    customerName: "",
    customerPhone: "",
    customerEmail: "",
    province: "",
    city: "",
    address: "",
    postalCode: "",
    notes: "",
  });

  useEffect(() => {
    setHydrated(true);
  }, []);

  const shippingCost = totalPrice >= 2000000 ? 0 : 75000;
  const finalTotal = Math.max(0, totalPrice + shippingCost - discount);

  const handleChange = (
    e: React.ChangeEvent<
      HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement
    >
  ) => {
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const applyCoupon = async () => {
    setCouponMsg("");
    setCouponLoading(true);
    try {
      const res = await fetch("/api/coupons/validate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ code: couponInput, subtotal: totalPrice }),
      });
      const data = await res.json();
      if (!res.ok) {
        setDiscount(0);
        setAppliedCode("");
        setCouponMsg(data.error || "کد نامعتبر");
      } else {
        setDiscount(data.discount);
        setAppliedCode(data.code);
        setCouponMsg(`تخفیف ${formatPrice(data.discount)} اعمال شد`);
      }
    } catch {
      setCouponMsg("خطای شبکه");
    }
    setCouponLoading(false);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      const res = await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...form,
          shippingCost,
          couponCode: appliedCode || undefined,
          items: items.map((i) => ({
            productId: i.productId,
            variantId: i.variantId || null,
            quantity: i.quantity,
          })),
        }),
      });

      const data = await res.json();

      if (!res.ok) {
        setError(data.error || "خطا در ثبت سفارش");
        setLoading(false);
        return;
      }

      clearCart();
      router.push(`/order/${data.order.orderNumber}`);
    } catch {
      setError("خطای شبکه. لطفاً دوباره تلاش کنید.");
      setLoading(false);
    }
  };

  if (!hydrated) {
    return (
      <div className="flex min-h-[50vh] items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-brand-gold" />
      </div>
    );
  }

  if (items.length === 0) {
    return (
      <div className="mx-auto max-w-lg px-4 py-20 text-center">
        <p className="mb-6 text-lg text-brand-muted">سبد خرید شما خالی است</p>
        <Link
          href="/products"
          className="inline-flex rounded-full bg-brand-gold px-8 py-3 text-sm font-semibold text-brand-bg"
        >
          مشاهده محصولات
        </Link>
      </div>
    );
  }

  const field =
    "w-full rounded-xl border border-brand-border bg-brand-bg px-4 py-3 text-brand-text outline-none focus:border-brand-gold/50";

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="mb-8 flex items-center gap-2 text-sm text-brand-muted">
        <Link href="/products" className="hover:text-brand-gold">
          فروشگاه
        </Link>
        <ArrowRight className="h-3.5 w-3.5" />
        <span className="text-brand-text">تسویه حساب</span>
      </div>

      <h1 className="mb-10 text-2xl font-bold text-brand-text sm:text-3xl">
        تکمیل سفارش
      </h1>

      <form onSubmit={handleSubmit} className="grid gap-10 lg:grid-cols-5">
        <div className="space-y-6 lg:col-span-3">
          <section className="rounded-2xl border border-brand-border bg-brand-bg-soft/50 p-6">
            <h2 className="mb-5 text-lg font-semibold text-brand-gold">
              اطلاعات گیرنده
            </h2>
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="sm:col-span-2">
                <label className="mb-1.5 block text-sm text-brand-muted">
                  نام و نام خانوادگی *
                </label>
                <input
                  name="customerName"
                  required
                  value={form.customerName}
                  onChange={handleChange}
                  className={field}
                />
              </div>
              <div>
                <label className="mb-1.5 block text-sm text-brand-muted">
                  شماره موبایل *
                </label>
                <input
                  name="customerPhone"
                  required
                  type="tel"
                  value={form.customerPhone}
                  onChange={handleChange}
                  className={field}
                  dir="ltr"
                />
              </div>
              <div>
                <label className="mb-1.5 block text-sm text-brand-muted">
                  ایمیل (اختیاری)
                </label>
                <input
                  name="customerEmail"
                  type="email"
                  value={form.customerEmail}
                  onChange={handleChange}
                  className={field}
                  dir="ltr"
                />
              </div>
            </div>
          </section>

          <section className="rounded-2xl border border-brand-border bg-brand-bg-soft/50 p-6">
            <h2 className="mb-5 text-lg font-semibold text-brand-gold">آدرس ارسال</h2>
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="mb-1.5 block text-sm text-brand-muted">استان *</label>
                <select
                  name="province"
                  required
                  value={form.province}
                  onChange={handleChange}
                  className={field}
                >
                  <option value="">انتخاب استان</option>
                  {PROVINCES.map((p) => (
                    <option key={p} value={p}>
                      {p}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="mb-1.5 block text-sm text-brand-muted">شهر *</label>
                <input
                  name="city"
                  required
                  value={form.city}
                  onChange={handleChange}
                  className={field}
                />
              </div>
              <div className="sm:col-span-2">
                <label className="mb-1.5 block text-sm text-brand-muted">
                  آدرس کامل *
                </label>
                <textarea
                  name="address"
                  required
                  rows={3}
                  value={form.address}
                  onChange={handleChange}
                  className={field}
                />
              </div>
              <div>
                <label className="mb-1.5 block text-sm text-brand-muted">کد پستی</label>
                <input
                  name="postalCode"
                  value={form.postalCode}
                  onChange={handleChange}
                  className={field}
                  dir="ltr"
                />
              </div>
              <div className="sm:col-span-2">
                <label className="mb-1.5 block text-sm text-brand-muted">
                  توضیحات سفارش
                </label>
                <textarea
                  name="notes"
                  rows={2}
                  value={form.notes}
                  onChange={handleChange}
                  className={field}
                />
              </div>
            </div>
          </section>

          {error && (
            <div className="rounded-xl border border-red-500/30 bg-red-900/20 px-4 py-3 text-sm text-red-300">
              {error}
            </div>
          )}
        </div>

        <div className="lg:col-span-2">
          <div className="sticky top-24 rounded-2xl border border-brand-border bg-brand-bg-soft/50 p-6">
            <h2 className="mb-5 text-lg font-semibold text-brand-gold">خلاصه سفارش</h2>
            <ul className="mb-5 max-h-48 space-y-3 overflow-y-auto">
              {items.map((item) => (
                <li key={item.id} className="flex gap-3">
                  <div className="relative h-14 w-14 flex-shrink-0 overflow-hidden rounded-lg bg-brand-bg">
                    <Image
                      src={item.image || "/images/placeholder-product.jpg"}
                      alt={item.name}
                      fill
                      className="object-cover"
                      sizes="56px"
                    />
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm text-brand-text">{item.name}</p>
                    <p className="text-xs text-brand-muted">
                      {item.quantity} × {formatPrice(item.price)}
                    </p>
                  </div>
                </li>
              ))}
            </ul>

            <div className="mb-4 border-t border-brand-border pt-4">
              <label className="mb-1.5 block text-sm text-brand-muted">کد تخفیف</label>
              <div className="flex gap-2">
                <input
                  value={couponInput}
                  onChange={(e) => setCouponInput(e.target.value)}
                  className="min-w-0 flex-1 rounded-xl border border-brand-border bg-brand-bg px-3 py-2.5 text-sm text-brand-text outline-none"
                  placeholder="مثلا WELCOME10"
                  dir="ltr"
                />
                <button
                  type="button"
                  onClick={applyCoupon}
                  disabled={couponLoading}
                  className="shrink-0 rounded-xl border border-brand-gold/40 px-3 py-2.5 text-sm text-brand-gold hover:bg-brand-gold/10 disabled:opacity-50"
                >
                  {couponLoading ? "..." : "اعمال"}
                </button>
              </div>
              {couponMsg && (
                <p
                  className={`mt-2 text-xs ${
                    appliedCode ? "text-emerald-400" : "text-red-300"
                  }`}
                >
                  {couponMsg}
                </p>
              )}
            </div>

            <div className="space-y-2 border-t border-brand-border pt-4 text-sm">
              <div className="flex justify-between text-brand-muted">
                <span>جمع محصولات</span>
                <span>{formatPrice(totalPrice)}</span>
              </div>
              <div className="flex justify-between text-brand-muted">
                <span>هزینه ارسال</span>
                <span>
                  {shippingCost === 0 ? (
                    <span className="text-emerald-400">رایگان</span>
                  ) : (
                    formatPrice(shippingCost)
                  )}
                </span>
              </div>
              {discount > 0 && (
                <div className="flex justify-between text-emerald-400">
                  <span>تخفیف {appliedCode && `(${appliedCode})`}</span>
                  <span>− {formatPrice(discount)}</span>
                </div>
              )}
              <div className="flex justify-between border-t border-brand-border pt-3 text-base font-semibold">
                <span className="text-brand-text">مبلغ قابل پرداخت</span>
                <span className="text-brand-gold">{formatPrice(finalTotal)}</span>
              </div>
            </div>

            <p className="mt-3 text-xs text-brand-muted">
              ارسال رایگان برای سفارش‌های بالای ۲٬۰۰۰٬۰۰۰ تومان
            </p>

            <button
              type="submit"
              disabled={loading}
              className={cn(
                "mt-6 flex w-full items-center justify-center gap-2 rounded-full bg-brand-gold py-4 text-sm font-semibold text-brand-bg transition-opacity hover:opacity-90",
                loading && "cursor-not-allowed opacity-70"
              )}
            >
              {loading ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  در حال ثبت...
                </>
              ) : (
                "ثبت سفارش"
              )}
            </button>

            <p className="mt-3 text-center text-xs text-brand-muted">
              درگاه پرداخت آنلاین به‌زودی فعال می‌شود.
            </p>
          </div>
        </div>
      </form>
    </div>
  );
}
