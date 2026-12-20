import Link from "next/link";

export default function NotFound() {
  return (
    <div className="flex min-h-[60vh] flex-col items-center justify-center px-4 text-center">
      <p className="mb-2 text-6xl font-bold text-[#D4AF7A]/30">۴۰۴</p>
      <h1 className="mb-3 text-2xl font-bold text-[#F5F0EB]">صفحه یافت نشد</h1>
      <p className="mb-8 text-[#8A8279]">
        متأسفانه صفحه‌ای که دنبال آن بودید وجود ندارد.
      </p>
      <Link
        href="/"
        className="rounded-full bg-[#D4AF7A] px-8 py-3 text-sm font-semibold text-[#0F0D0C] hover:opacity-90"
      >
        بازگشت به صفحه اصلی
      </Link>
    </div>
  );
}
