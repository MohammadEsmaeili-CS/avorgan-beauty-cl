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
        <header className="border-b border-[#D4AF7A]/15 bg-[#1A1715]">
          <div className="mx-auto flex h-14 max-w-6xl items-center justify-between px-4">
            <div className="flex items-center gap-6">
              <Link href="/admin" className="font-semibold text-[#D4AF7A]">
                پنل مدیریت
              </Link>
              <nav className="flex gap-4 text-sm">
                <Link
                  href="/admin/products"
                  className="text-[#F5F0EB]/80 hover:text-[#D4AF7A]"
                >
                  محصولات
                </Link>
                <Link
                  href="/admin/orders"
                  className="text-[#F5F0EB]/80 hover:text-[#D4AF7A]"
                >
                  سفارش‌ها
                </Link>
              </nav>
            </div>
            <Link
              href="/"
              className="text-sm text-[#8A8279] hover:text-[#D4AF7A]"
            >
              مشاهده سایت
            </Link>
          </div>
        </header>
      )}
      <div className="mx-auto max-w-6xl px-4 py-8">{children}</div>
    </div>
  );
}
