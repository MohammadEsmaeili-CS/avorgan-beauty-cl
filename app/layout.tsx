import type { Metadata } from "next";
import { Vazirmatn } from "next/font/google";
import "./globals.css";
import { CartProvider } from "@/components/CartProvider";
import { AuthProvider } from "@/components/AuthProvider";
import { ThemeProvider } from "@/components/ThemeProvider";
import { ShopShell } from "@/components/ShopShell";
import { JsonLd } from "@/components/JsonLd";
import {
  getSeoSettings,
  getSiteUrl,
  absoluteUrl,
  organizationJsonLd,
  websiteJsonLd,
} from "@/lib/seo";
import { getSiteContact } from "@/lib/settings";

const vazirmatn = Vazirmatn({
  subsets: ["arabic"],
  variable: "--font-vazirmatn",
  display: "swap",
  preload: true,
});

export async function generateMetadata(): Promise<Metadata> {
  const seo = await getSeoSettings();
  const site = getSiteUrl();
  const og = absoluteUrl(seo.ogImage);

  return {
    metadataBase: new URL(site),
    title: {
      default: seo.title,
      template: "%s | آوُرگان بیوتی",
    },
    description: seo.description,
    keywords: seo.keywords.split(",").map((k) => k.trim()).filter(Boolean),
    authors: [{ name: "آوُرگان بیوتی" }],
    creator: "آوُرگان بیوتی",
    publisher: "آوُرگان بیوتی",
    alternates: {
      canonical: site,
    },
    openGraph: {
      type: "website",
      locale: "fa_IR",
      url: site,
      siteName: "آوُرگان بیوتی",
      title: seo.title,
      description: seo.description,
      images: [{ url: og, width: 1200, height: 630, alt: "آوُرگان بیوتی" }],
    },
    twitter: {
      card: "summary_large_image",
      title: seo.title,
      description: seo.description,
      images: [og],
    },
    robots: {
      index: true,
      follow: true,
      googleBot: {
        index: true,
        follow: true,
        "max-image-preview": "large",
        "max-snippet": -1,
        "max-video-preview": -1,
      },
    },
  };
}

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const contact = await getSiteContact();

  return (
    <html lang="fa" dir="rtl" className={vazirmatn.variable} suppressHydrationWarning>
      <head>
        {/* Prevent FOUC: apply saved theme before first paint */}
        <script
          dangerouslySetInnerHTML={{
            __html: `(function(){try{var t=localStorage.getItem('avorgan_theme');if(t==='light')document.documentElement.classList.add('light');}catch(e){}})();`,
          }}
        />
      </head>
      <body className="min-h-screen bg-brand-bg text-brand-text antialiased">
        <JsonLd data={organizationJsonLd({ phone: contact.phone, email: contact.email })} />
        <JsonLd data={websiteJsonLd()} />
        <ThemeProvider>
          <AuthProvider>
            <CartProvider>
              <ShopShell>{children}</ShopShell>
            </CartProvider>
          </AuthProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
