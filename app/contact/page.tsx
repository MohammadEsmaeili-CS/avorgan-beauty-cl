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

  return (
    <div className="relative min-h-[calc(100vh-4rem)] overflow-hidden bg-[#0A0908]">
      <GalaxySky />

      <div className="relative z-10 mx-auto max-w-4xl px-4 py-16 sm:px-6 sm:py-20">
        <div className="mb-12 text-center sm:mb-14">
          <p className="mb-4 text-[11px] tracking-[0.3em] text-[#A8B0BC]/70 uppercase">
            Avorgan Beauty
          </p>
          <h1 className="text-3xl font-light text-[#F5F0EB] sm:text-4xl md:text-[2.75rem]">
            تماس با ما
          </h1>
          <div className="mx-auto mt-5 h-px w-20 bg-gradient-to-l from-transparent via-[#C8D0DC]/50 to-transparent" />
          <p className="mx-auto mt-5 max-w-md text-sm leading-relaxed text-[#8A8279]">
            برای پشتیبانی، سفارش یا همکاری — در خدمت شما هستیم.
          </p>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div className="rounded-2xl border border-white/10 bg-[#0F0D0C]/75 p-6 backdrop-blur-sm sm:p-7">
            <div className="mb-4 flex h-11 w-11 items-center justify-center rounded-full border border-white/10 bg-white/5">
              <Phone className="h-5 w-5 text-[#C8D0DC]" strokeWidth={1.5} />
            </div>
            <h2 className="text-base font-medium text-[#F5F0EB]">تلفن پشتیبانی</h2>
            <p className="mt-1 text-xs text-[#6B645C]">تماس مستقیم</p>
            {phone ? (
              <a
                href={`tel:${phone}`}
                className="mt-4 block text-lg text-[#C8D0DC] transition hover:text-white"
                dir="ltr"
              >
                {phone}
              </a>
            ) : (
              <p className="mt-4 text-sm text-[#6B645C]">از تنظیمات ادمین پر شود</p>
            )}
          </div>

          <div className="rounded-2xl border border-white/10 bg-[#0F0D0C]/75 p-6 backdrop-blur-sm sm:p-7">
            <div className="mb-4 flex h-11 w-11 items-center justify-center rounded-full border border-white/10 bg-white/5">
              <MessageCircle className="h-5 w-5 text-[#C8D0DC]" strokeWidth={1.5} />
            </div>
            <h2 className="text-base font-medium text-[#F5F0EB]">واتساپ</h2>
            <p className="mt-1 text-xs text-[#6B645C]">پیام سریع</p>
            {wa ? (
              <a
                href={`https://wa.me/${wa}`}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-4 inline-flex items-center gap-2 text-lg text-[#C8D0DC] transition hover:text-white"
                dir="ltr"
              >
                {contact.whatsapp || contact.phone}
                <ArrowUpLeft className="h-4 w-4 opacity-50" />
              </a>
            ) : (
              <p className="mt-4 text-sm text-[#6B645C]">هنوز تنظیم نشده</p>
            )}
          </div>

          <div className="rounded-2xl border border-white/10 bg-[#0F0D0C]/75 p-6 backdrop-blur-sm sm:p-7">
            <div className="mb-4 flex h-11 w-11 items-center justify-center rounded-full border border-white/10 bg-white/5">
              <Mail className="h-5 w-5 text-[#C8D0DC]" strokeWidth={1.5} />
            </div>
            <h2 className="text-base font-medium text-[#F5F0EB]">ایمیل</h2>
            <p className="mt-1 text-xs text-[#6B645C]">همکاری و پشتیبانی</p>
            {contact.email ? (
              <a
                href={`mailto:${contact.email}`}
                className="mt-4 block break-all text-[#C8D0DC] transition hover:text-white"
                dir="ltr"
              >
                {contact.email}
              </a>
            ) : (
              <p className="mt-4 text-sm text-[#6B645C]">هنوز تنظیم نشده</p>
            )}
          </div>

          <div className="rounded-2xl border border-white/10 bg-[#0F0D0C]/75 p-6 backdrop-blur-sm sm:p-7">
            <div className="mb-4 flex h-11 w-11 items-center justify-center rounded-full border border-white/10 bg-white/5">
              <MapPin className="h-5 w-5 text-[#C8D0DC]" strokeWidth={1.5} />
            </div>
            <h2 className="text-base font-medium text-[#F5F0EB]">آدرس</h2>
            <p className="mt-1 text-xs text-[#6B645C]">دفتر / انبار</p>
            <p className="mt-4 leading-relaxed text-[#F5F0EB]/85">
              {contact.address || "از تنظیمات ادمین وارد کنید"}
            </p>
          </div>
        </div>

        <div className="mt-12 text-center">
          <Link
            href="/products"
            className="inline-flex items-center gap-2 rounded-full border border-white/20 px-7 py-3 text-sm text-[#C8D0DC] transition hover:border-white/40 hover:text-white"
          >
            <Sparkles className="h-4 w-4" />
            مشاهده محصولات
          </Link>
        </div>
      </div>
    </div>
  );
}
