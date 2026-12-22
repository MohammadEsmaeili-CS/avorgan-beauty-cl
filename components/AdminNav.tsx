"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { ExternalLink } from "lucide-react";
import { ADMIN_NAV } from "@/lib/admin-nav";
import { cn } from "@/lib/utils";

export function AdminNav() {
  const pathname = usePathname();

  const isActive = (href: string) => {
    if (href === "/admin") return pathname === "/admin";
    return pathname === href || pathname.startsWith(href + "/");
  };

  // آیتم‌های نوار پایین موبایل (بدون تکرار داشبورد در صورت شلوغی — همه را می‌گذاریم با اسکرول)
  const mobileItems = ADMIN_NAV;

  return (
    <>
      {/* دسکتاپ / تبلت — نوار بالا */}
      <header className="sticky top-0 z-40 hidden border-b border-[#D4AF7A]/12 bg-[#12100E]/95 backdrop-blur-lg md:block">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-4 px-4">
          <div className="flex min-w-0 items-center gap-6">
            <Link href="/admin" className="shrink-0">
              <span className="text-sm font-semibold tracking-wide text-[#D4AF7A]">
                AVORGAN
              </span>
              <span className="mt-0.5 block text-[10px] text-[#8A8279]">پنل مدیریت</span>
            </Link>

            <nav className="flex items-center gap-1 overflow-x-auto">
              {ADMIN_NAV.map((item) => {
                const active = isActive(item.href);
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    className={cn(
                      "whitespace-nowrap rounded-full px-3.5 py-1.5 text-sm transition",
                      active
                        ? "bg-[#D4AF7A] font-medium text-[#0F0D0C]"
                        : "text-[#A89F94] hover:bg-white/5 hover:text-[#F5F0EB]"
                    )}
                  >
                    {item.label}
                  </Link>
                );
              })}
            </nav>
          </div>

          <Link
            href="/"
            className="inline-flex shrink-0 items-center gap-1.5 rounded-full border border-[#D4AF7A]/20 px-3 py-1.5 text-xs text-[#8A8279] transition hover:border-[#D4AF7A]/40 hover:text-[#D4AF7A]"
          >
            <ExternalLink className="h-3.5 w-3.5" />
            مشاهده سایت
          </Link>
        </div>
      </header>

      {/* موبایل — هدر ساده */}
      <header className="sticky top-0 z-40 border-b border-[#D4AF7A]/12 bg-[#12100E]/95 backdrop-blur-lg md:hidden">
        <div className="flex h-14 items-center justify-between px-4">
          <Link href="/admin">
            <span className="text-sm font-semibold text-[#D4AF7A]">پنل مدیریت</span>
          </Link>
          <Link href="/" className="text-xs text-[#8A8279]">
            سایت
          </Link>
        </div>
      </header>

      {/* موبایل — نوار پایین */}
      <nav className="fixed inset-x-0 bottom-0 z-40 border-t border-[#D4AF7A]/15 bg-[#12100E]/98 pb-[env(safe-area-inset-bottom)] backdrop-blur-lg md:hidden">
        <div className="flex overflow-x-auto px-1 py-1.5">
          {mobileItems.map((item) => {
            const Icon = item.icon;
            const active = isActive(item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                className={cn(
                  "flex min-w-[4.25rem] flex-1 flex-col items-center gap-0.5 rounded-xl px-1 py-1.5 text-[10px] transition",
                  active ? "text-[#D4AF7A]" : "text-[#6B645C]"
                )}
              >
                <span
                  className={cn(
                    "flex h-8 w-8 items-center justify-center rounded-xl transition",
                    active ? "bg-[#D4AF7A]/15" : ""
                  )}
                >
                  <Icon className="h-4.5 w-4.5" strokeWidth={active ? 2 : 1.5} />
                </span>
                {item.short}
              </Link>
            );
          })}
        </div>
      </nav>
    </>
  );
}
