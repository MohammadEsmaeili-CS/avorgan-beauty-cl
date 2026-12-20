import type { Metadata } from "next";
import Link from "next/link";
import { Mail, MapPin, Phone, MessageCircle } from "lucide-react";
import { getSiteContact } from "@/lib/settings";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "تماس با ما",
  description: "راه‌های ارتباط با آوُرگان بیوتی",
};

export default async function ContactPage() {
  const contact = await getSiteContact();
  const phone = contact.phone || contact.whatsapp;
  const wa = (contact.whatsapp || contact.phone || "").replace(/^0/, "98");

  return (
    <div className="mx-auto max-w-3xl px-4 py-12 sm:py-16 sm:px-6">
      <h1 className="mb-3 text-2xl font-bold text-[#F5F0EB] sm:text-3xl">تماس با ما</h1>
      <p className="mb-10 text-[#8A8279] leading-relaxed sm:mb-12">
        برای سفارش عمده، پشتیبانی محصولات یا هر سؤال دیگری با ما در ارتباط باشید.
      </p>

      <div className="grid gap-4 sm:grid-cols-2 sm:gap-6">
        <div className="rounded-2xl border border-[#D4AF7A]/15 bg-[#1A1715]/50 p-5 sm:p-6">
          <div className="mb-4 flex h-11 w-11 items-center justify-center rounded-full bg-[#D4AF7A]/15">
            <Phone className="h-5 w-5 text-[#D4AF7A]" />
          </div>
          <h2 className="mb-1 font-semibold text-[#F5F0EB]">تلفن پشتیبانی</h2>
          {phone ? (
            <a
              href={`tel:${phone}`}
              className="text-lg text-[#D4AF7A] hover:underline"
              dir="ltr"
            >
              {phone}
            </a>
          ) : (
            <p className="text-sm text-[#8A8279]">هنوز تنظیم نشده — از پنل ادمین → تنظیمات</p>
          )}
        </div>

        <div className="rounded-2xl border border-[#D4AF7A]/15 bg-[#1A1715]/50 p-5 sm:p-6">
          <div className="mb-4 flex h-11 w-11 items-center justify-center rounded-full bg-[#D4AF7A]/15">
            <MessageCircle className="h-5 w-5 text-[#D4AF7A]" />
          </div>
          <h2 className="mb-1 font-semibold text-[#F5F0EB]">واتساپ</h2>
          {wa ? (
            <a
              href={`https://wa.me/${wa}`}
              target="_blank"
              rel="noopener noreferrer"
              className="text-lg text-[#D4AF7A] hover:underline"
              dir="ltr"
            >
              {contact.whatsapp || contact.phone}
            </a>
          ) : (
            <p className="text-sm text-[#8A8279]">هنوز تنظیم نشده</p>
          )}
        </div>

        <div className="rounded-2xl border border-[#D4AF7A]/15 bg-[#1A1715]/50 p-5 sm:p-6">
          <div className="mb-4 flex h-11 w-11 items-center justify-center rounded-full bg-[#D4AF7A]/15">
            <Mail className="h-5 w-5 text-[#D4AF7A]" />
          </div>
          <h2 className="mb-1 font-semibold text-[#F5F0EB]">ایمیل</h2>
          {contact.email ? (
            <a
              href={`mailto:${contact.email}`}
              className="break-all text-[#D4AF7A] hover:underline"
              dir="ltr"
            >
              {contact.email}
            </a>
          ) : (
            <p className="text-sm text-[#8A8279]">هنوز تنظیم نشده</p>
          )}
        </div>

        <div className="rounded-2xl border border-[#D4AF7A]/15 bg-[#1A1715]/50 p-5 sm:p-6 sm:col-span-2">
          <div className="mb-4 flex h-11 w-11 items-center justify-center rounded-full bg-[#D4AF7A]/15">
            <MapPin className="h-5 w-5 text-[#D4AF7A]" />
          </div>
          <h2 className="mb-1 font-semibold text-[#F5F0EB]">آدرس</h2>
          <p className="text-[#F5F0EB]/90 leading-relaxed">
            {contact.address || "هنوز تنظیم نشده — از پنل ادمین → تنظیمات"}
          </p>
        </div>
      </div>

      <div className="mt-12 text-center">
        <Link
          href="/products"
          className="inline-flex rounded-full bg-[#D4AF7A] px-8 py-3 text-sm font-semibold text-[#0F0D0C] hover:opacity-90"
        >
          مشاهده محصولات
        </Link>
      </div>
    </div>
  );
}
