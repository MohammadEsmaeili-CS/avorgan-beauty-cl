import Link from "next/link";
import { isAdminAuthenticated } from "@/lib/admin-auth";

export default async function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const authed = await isAdminAuthenticated();

  return (
    <div className="min-h-screen bg-[#0F0D0C]">
      {authed && (
        <header className="sticky top-0 z-40 border-b border-[#D4AF7A]/15 bg-[#1A1715]/95 backdrop-blur-md">
          <div className="mx-auto flex h-14 max-w-6xl items-center justify-between gap-3 px-3 sm:px-4">
            <div className="flex min-w-0 items-center gap-3 sm:gap-6">
              <Link
                href="/admin"
                className="shrink-0 text-sm font-semibold text-[#D4AF7A] sm:text-base"
              >
                پنل مدیریت
              </Link>
              <nav className="flex gap-1 overflow-x-auto text-sm sm:gap-2">
                {[
                  { href: "/admin/products", label: "محصولات" },
                  { href: "/admin/orders", label: "سفارش‌ها" },
                  { href: "/admin/users", label: "مشتریان" },
                  { href: "/admin/reviews", label: "نظرات" },
                  { href: "/admin/coupons", label: "تخفیف" },
                  { href: "/admin/settings", label: "تنظیمات" },
                ].map((l) => (
                  <Link
                    key={l.href}
                    href={l.href}
                    className="whitespace-nowrap rounded-lg px-2.5 py-1.5 text-[#F5F0EB]/75 hover:bg-[#D4AF7A]/10 hover:text-[#D4AF7A]"
                  >
                    {l.label}
                  </Link>
                ))}
              </nav>
            </div>
            <Link
              href="/"
              className="shrink-0 text-xs text-[#8A8279] hover:text-[#D4AF7A] sm:text-sm"
            >
              سایت
            </Link>
          </div>
        </header>
      )}
      <div className="mx-auto max-w-6xl px-3 py-6 sm:px-4 sm:py-8">{children}</div>
    </div>
  );
}
