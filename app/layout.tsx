import type { Metadata } from "next";
import { Vazirmatn } from "next/font/google";
import "./globals.css";
import { CartProvider } from "@/components/CartProvider";
import { AuthProvider } from "@/components/AuthProvider";
import Header from "@/components/Header";
import { CartDrawer } from "@/components/CartDrawer";
import { IntroSplash } from "@/components/IntroSplash";

const vazirmatn = Vazirmatn({
  subsets: ["arabic"],
  variable: "--font-vazirmatn",
  display: "swap",
});

export const metadata: Metadata = {
  title: {
    default: "آوُرگان بیوتی | سیستم حرفه‌ای دیپ پودر",
    template: "%s | آوُرگان بیوتی",
  },
  description:
    "فروشگاه رسمی آوُرگان بیوتی — سیستم دیپ پودر حرفه‌ای، محصولات مراقبت ناخن با کیفیت لوکس",
  keywords: ["دیپ پودر", "ناخن", "آوُرگان", "Avorgan", "مراقبت ناخن"],
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="fa" dir="rtl" className={vazirmatn.variable}>
      <body className="min-h-screen bg-[#0F0D0C] text-[#F5F0EB] antialiased">
        <AuthProvider>
          <CartProvider>
            <IntroSplash />
            <Header />
            <main className="pt-16">{children}</main>
            <CartDrawer />
          </CartProvider>
        </AuthProvider>
      </body>
    </html>
  );
}
