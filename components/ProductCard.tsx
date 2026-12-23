"use client";

import Link from "next/link";
import Image from "next/image";
import { formatPrice, getDiscountPercent } from "@/lib/utils";
import { useCart } from "@/components/CartProvider";
import { WishlistButton } from "@/components/WishlistButton";

interface ProductCardProps {
  product: {
    id: string;
    name: string;
    slug: string;
    shortDesc?: string | null;
    price: number;
    compareAtPrice: number | null;
    stock: number;
    images: string[];
    isFeatured?: boolean;
  };
  /** برای اولین کارت‌های صفحه اول — LCP بهتر */
  priority?: boolean;
}

export default function ProductCard({ product, priority = false }: ProductCardProps) {
  const { addItem } = useCart();
  const discount = getDiscountPercent(product.price, product.compareAtPrice);
  const src = product.images[0] || null;

  return (
    <div className="group overflow-hidden rounded-2xl border border-brand-border bg-brand-bg-soft/60 transition-all duration-500 hover:border-brand-gold/40 hover:shadow-[0_0_40px_-12px_rgba(201,160,139,0.22)]">
      <Link href={`/products/${product.slug}`} className="block">
        <div className="relative aspect-[4/5] overflow-hidden bg-brand-bg-soft">
          {src ? (
            <Image
              src={src}
              alt={product.name}
              fill
              sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw"
              className="object-cover transition-transform duration-700 ease-out group-hover:scale-[1.04]"
              priority={priority}
              loading={priority ? "eager" : "lazy"}
            />
          ) : (
            <div className="flex h-full flex-col items-center justify-center gap-2 text-brand-muted">
              <span className="text-3xl opacity-30">✦</span>
              <span className="text-xs">تصویر محصول</span>
            </div>
          )}

          <div className="pointer-events-none absolute inset-x-0 bottom-0 h-16 bg-gradient-to-t from-brand-bg/50 to-transparent opacity-0 transition-opacity duration-500 group-hover:opacity-100" />

          {discount && (
            <span className="absolute top-3 right-3 rounded-full bg-brand-gold px-2.5 py-1 text-[11px] font-medium text-brand-bg">
              {discount}٪ تخفیف
            </span>
          )}

          <div className="absolute top-3 left-3 z-10">
            <WishlistButton productId={product.id} size="sm" />
          </div>

          {product.stock <= 0 && (
            <span className="absolute inset-0 flex items-center justify-center bg-black/55 text-sm text-white">
              ناموجود
            </span>
          )}
        </div>
      </Link>

      <div className="p-4 sm:p-5 md:p-6">
        <Link href={`/products/${product.slug}`}>
          <h3 className="mb-1.5 text-sm text-brand-text transition-colors group-hover:text-brand-gold sm:text-base md:text-lg">
            {product.name}
          </h3>
        </Link>

        {product.shortDesc && (
          <p className="mb-3 line-clamp-2 text-xs leading-relaxed text-brand-muted sm:mb-4 sm:text-sm">
            {product.shortDesc}
          </p>
        )}

        <div className="flex items-center justify-between gap-2">
          <div className="flex flex-col">
            <span className="text-sm font-medium text-brand-gold sm:text-base">
              {formatPrice(product.price)}
            </span>
            {product.compareAtPrice && product.compareAtPrice > product.price && (
              <span className="text-[11px] text-brand-muted line-through sm:text-xs">
                {formatPrice(product.compareAtPrice)}
              </span>
            )}
          </div>

          <button
            type="button"
            onClick={() =>
              addItem({
                id: product.id,
                name: product.name,
                slug: product.slug,
                price: product.price,
                image: product.images[0] || null,
                stock: product.stock,
              })
            }
            disabled={product.stock <= 0}
            className="text-xs text-brand-muted transition hover:text-brand-gold disabled:cursor-not-allowed disabled:opacity-40 sm:text-sm"
          >
            افزودن به سبد
          </button>
        </div>
      </div>
    </div>
  );
}
