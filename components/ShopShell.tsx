"use client";

import { usePathname } from "next/navigation";
import Header from "@/components/Header";
import { CartDrawer } from "@/components/CartDrawer";
import { IntroSplash } from "@/components/IntroSplash";

/** در مسیر /admin هدر و سبد فروشگاه نشان داده نمی‌شود */
export function ShopShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const isAdmin = pathname.startsWith("/admin");

  if (isAdmin) {
    return <>{children}</>;
  }

  return (
    <>
      <IntroSplash />
      <Header />
      <main className="pt-16">{children}</main>
      <CartDrawer />
    </>
  );
}
