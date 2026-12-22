import type { Metadata } from "next";
import Link from "next/link";
import {
  Mail,
  MapPin,
  Phone,
  MessageCircle,
  Sparkles,
  ArrowUpLeft,
} from "lucide-react";
import { getSiteContact } from "@/lib/settings";
import { GalaxySky } from "@/components/GalaxySky";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "تماس با ما",
  description: "راه‌های ارتباط با آوُرگان بیوتی — پشتیبانی، واتساپ و آدرس",
};

export default async function ContactPage() {
  const contact = await getSiteContact();
  const phone = contact.phone || contact.whatsapp;
  const waRaw = (contact.whatsapp || contact.phone || "").replace(/\D/g, "");
  const wa = waRaw.startsWith("0") ? `98${waRaw.slice(1)}` : waRaw;

  const cards = [
    {
      key: "phone",
      icon: Phone,
      title: "تلفن پشتیبانی",
      subtitle: "پاسخ‌گویی در ساعات کاری",
      body: phone ? (
        <a
          href={`tel:${phone}`}
          className="mt-3 inline-block text-xl font-medium tracking-wide text-[#D4AF7A] transition hover:text-[#F5F0EB]"
          dir="ltr"
        >
          {phone}
        </a>
      ) : (
        <p className="mt-3 text-sm text-[#8A8279]">از پنل ادمین → تنظیمات پر شود</p>
      ),
      href: phone ? `tel:${phone}` : undefined,
      accent: "from-[#D4AF7A]/20 to-transparent",
    },
    {
      key: "wa",
      icon: MessageCircle,
      title: "واتساپ",
      subtitle: "پیام سریع و مستقیم",
      body: wa ? (
        <a
          href={`https://wa.me/${wa}`}
          target="_blank"
          rel="noopener noreferrer"
          className="mt-3 inline-flex items-center gap-2 text-xl font-medium text-[#D4AF7A] transition hover:text-[#F5F0EB]"
          dir="ltr"
        >
          {contact.whatsapp || contact.phone}
          <ArrowUpLeft className="h-4 w-4 opacity-60" />
        </a>
      ) : (
        <p className="mt-3 text-sm text-[#8A8279]">هنوز تنظیم نشده</p>
      ),
      href: wa ? `https://wa.me/${wa}` : undefined,
      accent: "from-emerald-500/15 to-transparent",
    },
    {
      key: "email",
      icon: Mail,
      title: "ایمیل",
      subtitle: "برای همکاری و پشتیبانی",
      body: contact.email ? (
        <a
          href={`mailto:${contact.email}`}
          className="mt-3 break-all text-base text-[#D4AF7A] transition hover:text-[#F5F0EB]"
          dir="ltr"
        >
          {contact.email}
        </a>
      ) : (
        <p className="mt-3 text-sm text-[#8A8279]">هنوز تنظیم نشده</p>
      ),
      href: contact.email ? `mailto:${contact.email}` : undefined,
      accent: "from-sky-500/10 to-transparent",
    },
    {
      key: "address",
      icon: MapPin,
      title: "آدرس",
      subtitle: "موقعیت فروشگاه / دفتر",
      body: (
        <p className="mt-3 leading-relaxed text-[#F5F0EB]/90">
          {contact.address || "از پنل ادمین → تنظیمات وارد کنید"}
        </p>
      ),
      accent: "from-[#D4AF7A]/10 to-transparent",
      wide: true,
    },
  ];

  return (
    <div className="relative min-h-[calc(100vh-4rem)] overflow-hidden">
      {/* آسمان کهکشانی */}
      <div className="pointer-events-none absolute inset-0 bg-[#0A0908]">
        <GalaxySky />
        {/* هاله طلایی نرم پایین */}
        <div
          className="absolute inset-x-0 bottom-0 h-48 bg-gradient-to-t from-[#0F0D0C] via-[#0F0D0C]/80 to-transparent"
          aria-hidden
        />
        <div
          className="absolute left-1/2 top-24 h-64 w-64 -translate-x-1/2 rounded-full bg-[#D4AF7A]/[0.07] blur-3xl"
          aria-hidden
        />
      </div>

      <div className="relative z-10 mx-auto max-w-5xl px-4 py-14 sm:px-6 sm:py-20">
        {/* Hero */}
        <div className="mb-14 text-center sm:mb-16">
          <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-[#D4AF7A]/25 bg-[#D4AF7A]/10 px-4 py-1.5 text-[11px] tracking-[0.25em] text-[#D4AF7A] uppercase backdrop-blur-sm">
            <Sparkles className="h-3.5 w-3.5" />
            Contact
          </div>
          <h1 className="text-3xl font-light tracking-wide text-[#F5F0EB] sm:text-4xl md:text-5xl">
            در تماس باشید
          </h1>
          <div className="mx-auto mt-5 h-px w-24 bg-gradient-to-l from-transparent via-[#D4AF7A] to-transparent" />
          <p className="mx-auto mt-6 max-w-lg text-sm leading-relaxed text-[#A89F94] sm:text-base">
            برای پشتیبانی محصول، سفارش عمده یا هر سؤالی — ما اینجاییم.
            آسمان را نگاه کنید؛ ارتباط ساده و لوکس است.
          </p>
        </div>

        {/* Cards */}
        <div className="grid gap-4 sm:grid-cols-2 sm:gap-5">
          {cards.map((c) => {
            const Icon = c.icon;
            const inner = (
              <div
                className={`group relative h-full overflow-hidden rounded-3xl border border-[#D4AF7A]/15 bg-[#1A1715]/55 p-6 backdrop-blur-md transition duration-500 hover:border-[#D4AF7A]/40 hover:bg-[#1A1715]/75 sm:p-7 ${
                  c.wide ? "sm:col-span-2" : ""
                }`}
              >
                <div
                  className={`pointer-events-none absolute -left-8 -top-8 h-32 w-32 rounded-full bg-gradient-to-br ${c.accent} blur-2xl transition duration-700 group-hover:opacity-100`}
                  aria-hidden
                />
                <div className="relative">
                  <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-2xl border border-[#D4AF7A]/20 bg-[#0F0D0C]/60 shadow-[0_0_24px_-6px_rgba(212,175,122,0.35)]">
                    <Icon className="h-5 w-5 text-[#D4AF7A]" strokeWidth={1.5} />
                  </div>
                  <h2 className="text-lg font-medium text-[#F5F0EB]">{c.title}</h2>
                  <p className="mt-1 text-xs text-[#8A8279]">{c.subtitle}</p>
                  {c.body}
                </div>
              </div>
            );

            return c.wide ? (
              <div key={c.key} className="sm:col-span-2">
                {inner}
              </div>
            ) : (
              <div key={c.key}>{inner}</div>
            );
          })}
        </div>

        {/* CTA */}
        <div className="mt-14 text-center">
          <Link
            href="/products"
            className="inline-flex items-center gap-2 rounded-full border border-[#D4AF7A]/40 bg-[#D4AF7A]/10 px-8 py-3.5 text-sm font-medium text-[#D4AF7A] backdrop-blur-sm transition hover:bg-[#D4AF7A] hover:text-[#0F0D0C]"
          >
            مشاهده محصولات
            <Sparkles className="h-4 w-4" />
          </Link>
        </div>
      </div>
    </div>
  );
}
