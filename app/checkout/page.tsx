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
            productId: i.id,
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
        <Loader2 className="h-8 w-8 animate-spin text-[#D4AF7A]" />
      </div>
    );
  }

  if (items.length === 0) {
    return (
      <div className="mx-auto max-w-lg px-4 py-20 text-center">
        <p className="mb-6 text-lg text-[#8A8279]">سبد خرید شما خالی است</p>
        <Link
          href="/products"
          className="inline-flex rounded-full bg-[#D4AF7A] px-8 py-3 text-sm font-semibold text-[#0F0D0C]"
        >
          مشاهده محصولات
        </Link>
      </div>
    );
  }

  const field =
    "w-full rounded-xl border border-[#D4AF7A]/20 bg-[#0F0D0C] px-4 py-3 text-[#F5F0EB] outline-none focus:border-[#D4AF7A]/50";

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="mb-8 flex items-center gap-2 text-sm text-[#8A8279]">
        <Link href="/products" className="hover:text-[#D4AF7A]">
          فروشگاه
        </Link>
        <ArrowRight className="h-3.5 w-3.5" />
        <span className="text-[#F5F0EB]">تسویه حساب</span>
      </div>

      <h1 className="mb-10 text-2xl font-bold text-[#F5F0EB] sm:text-3xl">
        تکمیل سفارش
      </h1>

      <form onSubmit={handleSubmit} className="grid gap-10 lg:grid-cols-5">
        <div className="space-y-6 lg:col-span-3">
          <section className="rounded-2xl border border-[#D4AF7A]/15 bg-[#1A1715]/50 p-6">
            <h2 className="mb-5 text-lg font-semibold text-[#D4AF7A]">
              اطلاعات گیرنده
            </h2>
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="sm:col-span-2">
                <label className="mb-1.5 block text-sm text-[#8A8279]">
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
                <label className="mb-1.5 block text-sm text-[#8A8279]">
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
                <label className="mb-1.5 block text-sm text-[#8A8279]">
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

          <section className="rounded-2xl border border-[#D4AF7A]/15 bg-[#1A1715]/50 p-6">
            <h2 className="mb-5 text-lg font-semibold text-[#D4AF7A]">آدرس ارسال</h2>
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="mb-1.5 block text-sm text-[#8A8279]">استان *</label>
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
                <label className="mb-1.5 block text-sm text-[#8A8279]">شهر *</label>
                <input
                  name="city"
                  required
                  value={form.city}
                  onChange={handleChange}
                  className={field}
                />
              </div>
              <div className="sm:col-span-2">
                <label className="mb-1.5 block text-sm text-[#8A8279]">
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
                <label className="mb-1.5 block text-sm text-[#8A8279]">کد پستی</label>
                <input
                  name="postalCode"
                  value={form.postalCode}
                  onChange={handleChange}
                  className={field}
                  dir="ltr"
                />
              </div>
              <div className="sm:col-span-2">
                <label className="mb-1.5 block text-sm text-[#8A8279]">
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
          <div className="sticky top-24 rounded-2xl border border-[#D4AF7A]/15 bg-[#1A1715]/50 p-6">
            <h2 className="mb-5 text-lg font-semibold text-[#D4AF7A]">خلاصه سفارش</h2>
            <ul className="mb-5 max-h-48 space-y-3 overflow-y-auto">
              {items.map((item) => (
                <li key={item.id} className="flex gap-3">
                  <div className="relative h-14 w-14 flex-shrink-0 overflow-hidden rounded-lg bg-[#0F0D0C]">
                    <Image
                      src={item.image || "/images/placeholder-product.jpg"}
                      alt={item.name}
                      fill
                      className="object-cover"
                      sizes="56px"
                    />
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm text-[#F5F0EB]">{item.name}</p>
                    <p className="text-xs text-[#8A8279]">
                      {item.quantity} × {formatPrice(item.price)}
                    </p>
                  </div>
                </li>
              ))}
            </ul>

            {/* Coupon */}
            <div className="mb-4 border-t border-[#D4AF7A]/15 pt-4">
              <label className="mb-1.5 block text-sm text-[#8A8279]">کد تخفیف</label>
              <div className="flex gap-2">
                <input
                  value={couponInput}
                  onChange={(e) => setCouponInput(e.target.value)}
                  className="min-w-0 flex-1 rounded-xl border border-[#D4AF7A]/20 bg-[#0F0D0C] px-3 py-2.5 text-sm text-[#F5F0EB] outline-none"
                  placeholder="مثلا WELCOME10"
                  dir="ltr"
                />
                <button
                  type="button"
                  onClick={applyCoupon}
                  disabled={couponLoading}
                  className="shrink-0 rounded-xl border border-[#D4AF7A]/40 px-3 py-2.5 text-sm text-[#D4AF7A] hover:bg-[#D4AF7A]/10 disabled:opacity-50"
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

            <div className="space-y-2 border-t border-[#D4AF7A]/15 pt-4 text-sm">
              <div className="flex justify-between text-[#8A8279]">
                <span>جمع محصولات</span>
                <span>{formatPrice(totalPrice)}</span>
              </div>
              <div className="flex justify-between text-[#8A8279]">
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
              <div className="flex justify-between border-t border-[#D4AF7A]/15 pt-3 text-base font-semibold">
                <span className="text-[#F5F0EB]">مبلغ قابل پرداخت</span>
                <span className="text-[#D4AF7A]">{formatPrice(finalTotal)}</span>
              </div>
            </div>

            <p className="mt-3 text-xs text-[#8A8279]">
              ارسال رایگان برای سفارش‌های بالای ۲٬۰۰۰٬۰۰۰ تومان
            </p>

            <button
              type="submit"
              disabled={loading}
              className={cn(
                "mt-6 flex w-full items-center justify-center gap-2 rounded-full bg-[#D4AF7A] py-4 text-sm font-semibold text-[#0F0D0C] transition-opacity hover:opacity-90",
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

            <p className="mt-3 text-center text-xs text-[#8A8279]">
              درگاه پرداخت آنلاین به‌زودی فعال می‌شود.
            </p>
          </div>
        </div>
      </form>
    </div>
  );
}
