import type { Metadata } from "next";
import Link from "next/link";
import { Mail, MapPin, Phone } from "lucide-react";

export const metadata: Metadata = {
  title: "تماس با ما",
  description: "راه‌های ارتباط با آوُرگان بیوتی",
};

export default function ContactPage() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-16 sm:px-6">
      <h1 className="mb-3 text-3xl font-bold text-[#F5F0EB]">تماس با ما</h1>
      <p className="mb-12 text-[#8A8279] leading-relaxed">
        برای سفارش عمده، پشتیبانی محصولات یا هر سؤال دیگری، از طریق راه‌های زیر با ما در ارتباط باشید.
      </p>

      <div className="grid gap-6 sm:grid-cols-2">
        <div className="rounded-2xl border border-[#D4AF7A]/15 bg-[#1A1715]/50 p-6">
          <div className="mb-4 flex h-11 w-11 items-center justify-center rounded-full bg-[#D4AF7A]/15">
            <Phone className="h-5 w-5 text-[#D4AF7A]" />
          </div>
          <h2 className="mb-1 font-semibold text-[#F5F0EB]">تلفن / واتساپ</h2>
          <p className="text-sm text-[#8A8279] mb-2">پاسخگویی در ساعات کاری</p>
          <a
            href="tel:+989120000000"
            className="text-[#D4AF7A] hover:underline"
            dir="ltr"
          >
            ۰۹۱۲ XXX XXXX
          </a>
          <p className="mt-1 text-xs text-[#8A8279]">
            شماره را در پنل ادمین یا این فایل با شماره واقعی عوض کنید
          </p>
        </div>

        <div className="rounded-2xl border border-[#D4AF7A]/15 bg-[#1A1715]/50 p-6">
          <div className="mb-4 flex h-11 w-11 items-center justify-center rounded-full bg-[#D4AF7A]/15">
            <Mail className="h-5 w-5 text-[#D4AF7A]" />
          </div>
          <h2 className="mb-1 font-semibold text-[#F5F0EB]">ایمیل</h2>
          <p className="text-sm text-[#8A8279] mb-2">پاسخ تا ۲۴ ساعت کاری</p>
          <a
            href="mailto:info@avorgan.beauty"
            className="text-[#D4AF7A] hover:underline"
            dir="ltr"
          >
            info@avorgan.beauty
          </a>
        </div>

        <div className="rounded-2xl border border-[#D4AF7A]/15 bg-[#1A1715]/50 p-6 sm:col-span-2">
          <div className="mb-4 flex h-11 w-11 items-center justify-center rounded-full bg-[#D4AF7A]/15">
            <MapPin className="h-5 w-5 text-[#D4AF7A]" />
          </div>
          <h2 className="mb-1 font-semibold text-[#F5F0EB]">آدرس</h2>
          <p className="text-sm text-[#8A8279] leading-relaxed">
            ایران — (آدرس کامل فروشگاه / انبار را اینجا بنویسید)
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
