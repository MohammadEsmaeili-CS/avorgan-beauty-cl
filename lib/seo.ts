import type { Metadata } from "next";
import { prisma } from "@/lib/prisma";

export function getSiteUrl(): string {
  const url =
    process.env.NEXT_PUBLIC_SITE_URL ||
    process.env.AUTH_URL ||
    "https://avorganbeauty.com";
  return url.replace(/\/$/, "");
}

export function absoluteUrl(path: string): string {
  const base = getSiteUrl();
  if (!path) return base;
  return path.startsWith("http") ? path : `${base}${path.startsWith("/") ? path : `/${path}`}`;
}

export const SEO_KEYS = {
  title: "seo_title",
  description: "seo_description",
  keywords: "seo_keywords",
  ogImage: "seo_og_image",
} as const;

export type SeoSettings = {
  title: string;
  description: string;
  keywords: string;
  ogImage: string;
};

const defaults: SeoSettings = {
  title: "آوُرگان بیوتی | سیستم حرفه‌ای دیپ پودر",
  description:
    "فروشگاه رسمی آوُرگان بیوتی — سیستم دیپ پودر حرفه‌ای، محصولات مراقبت ناخن با کیفیت لوکس",
  keywords: "دیپ پودر, ناخن, آوُرگان, Avorgan Beauty, مراقبت ناخن, مانیکور",
  ogImage: "/images/og-default.jpg",
};

export async function getSeoSettings(): Promise<SeoSettings> {
  try {
    const rows = await prisma.setting.findMany({
      where: { key: { in: Object.values(SEO_KEYS) } },
    });
    const map = Object.fromEntries(rows.map((r) => [r.key, r.value]));
    return {
      title: map[SEO_KEYS.title] || defaults.title,
      description: map[SEO_KEYS.description] || defaults.description,
      keywords: map[SEO_KEYS.keywords] || defaults.keywords,
      ogImage: map[SEO_KEYS.ogImage] || defaults.ogImage,
    };
  } catch {
    return defaults;
  }
}

export async function setSeoSettings(data: Partial<SeoSettings>) {
  const pairs: [string, string][] = [];
  if (data.title !== undefined) pairs.push([SEO_KEYS.title, data.title]);
  if (data.description !== undefined)
    pairs.push([SEO_KEYS.description, data.description]);
  if (data.keywords !== undefined) pairs.push([SEO_KEYS.keywords, data.keywords]);
  if (data.ogImage !== undefined) pairs.push([SEO_KEYS.ogImage, data.ogImage]);

  for (const [key, value] of pairs) {
    await prisma.setting.upsert({
      where: { key },
      create: { key, value },
      update: { value },
    });
  }
}

export function buildPageMetadata(opts: {
  title?: string;
  description?: string;
  path?: string;
  image?: string | null;
  noIndex?: boolean;
  keywords?: string;
}): Metadata {
  const site = getSiteUrl();
  const title = opts.title;
  const description = opts.description || defaults.description;
  const url = absoluteUrl(opts.path || "/");
  const image = absoluteUrl(opts.image || defaults.ogImage);

  return {
    title,
    description,
    keywords: opts.keywords
      ? opts.keywords.split(",").map((k) => k.trim()).filter(Boolean)
      : undefined,
    alternates: {
      canonical: url,
    },
    openGraph: {
      type: "website",
      locale: "fa_IR",
      siteName: "آوُرگان بیوتی",
      title: title || defaults.title,
      description,
      url,
      images: [{ url: image, width: 1200, height: 630, alt: title || "آوُرگان بیوتی" }],
    },
    twitter: {
      card: "summary_large_image",
      title: title || defaults.title,
      description,
      images: [image],
    },
    robots: opts.noIndex
      ? { index: false, follow: false }
      : { index: true, follow: true },
    metadataBase: new URL(site),
  };
}

/** JSON-LD Organization */
export function organizationJsonLd(contact?: {
  phone?: string;
  email?: string;
}) {
  return {
    "@context": "https://schema.org",
    "@type": "Organization",
    name: "آوُرگان بیوتی",
    alternateName: "Avorgan Beauty",
    url: getSiteUrl(),
    logo: absoluteUrl("/images/logo.png"),
    contactPoint: contact?.phone
      ? {
          "@type": "ContactPoint",
          telephone: contact.phone,
          contactType: "customer service",
          availableLanguage: ["Persian", "fa"],
        }
      : undefined,
    email: contact?.email || undefined,
  };
}

/** JSON-LD WebSite + SearchAction */
export function websiteJsonLd() {
  return {
    "@context": "https://schema.org",
    "@type": "WebSite",
    name: "آوُرگان بیوتی",
    url: getSiteUrl(),
    potentialAction: {
      "@type": "SearchAction",
      target: {
        "@type": "EntryPoint",
        urlTemplate: `${getSiteUrl()}/products?q={search_term_string}`,
      },
      "query-input": "required name=search_term_string",
    },
  };
}

/** JSON-LD Product */
export function productJsonLd(product: {
  name: string;
  description?: string | null;
  slug: string;
  price: number;
  images?: string[];
  stock: number;
  sku?: string | null;
  brand?: string;
  ratingAverage?: number;
  ratingCount?: number;
}) {
  const url = absoluteUrl(`/products/${product.slug}`);
  const images = (product.images || [])
    .map((src) => absoluteUrl(src))
    .filter(Boolean);

  const data: Record<string, unknown> = {
    "@context": "https://schema.org",
    "@type": "Product",
    name: product.name,
    description: product.description || product.name,
    sku: product.sku || product.slug,
    brand: {
      "@type": "Brand",
      name: product.brand || "آوُرگان بیوتی",
    },
    url,
    image: images.length ? images : [absoluteUrl("/images/placeholder-product.jpg")],
    offers: {
      "@type": "Offer",
      url,
      priceCurrency: "IRR",
      price: product.price,
      availability:
        product.stock > 0
          ? "https://schema.org/InStock"
          : "https://schema.org/OutOfStock",
      seller: {
        "@type": "Organization",
        name: "آوُرگان بیوتی",
      },
    },
  };

  if (product.ratingCount && product.ratingCount > 0 && product.ratingAverage) {
    data.aggregateRating = {
      "@type": "AggregateRating",
      ratingValue: product.ratingAverage,
      reviewCount: product.ratingCount,
      bestRating: 5,
      worstRating: 1,
    };
  }

  return data;
}

export function breadcrumbJsonLd(
  items: { name: string; path: string }[]
) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((item, i) => ({
      "@type": "ListItem",
      position: i + 1,
      name: item.name,
      item: absoluteUrl(item.path),
    })),
  };
}
