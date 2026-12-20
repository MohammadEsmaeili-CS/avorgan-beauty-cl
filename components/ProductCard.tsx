"use client";

import Link from "next/link";
import { formatPrice, getDiscountPercent } from "@/lib/utils";
import { useCart } from "@/components/CartProvider";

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
}

export default function ProductCard({ product }: ProductCardProps) {
  const { addItem } = useCart();
  const discount = getDiscountPercent(product.price, product.compareAtPrice);

  return (
    <div className="group border border-brand-border rounded-2xl overflow-hidden hover:border-brand-gold/40 transition-all duration-500 bg-brand-bg-soft/30">
      <Link href={`/products/${product.slug}`} className="block">
        <div className="aspect-[4/5] bg-brand-bg-soft flex items-center justify-center relative overflow-hidden">
          {product.images[0] ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={product.images[0]}
              alt={product.name}
              className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
            />
          ) : (
            <div className="text-brand-muted text-sm flex flex-col items-center gap-2">
              <span className="text-4xl opacity-30">✦</span>
              <span>تصویر محصول</span>
            </div>
          )}

          {discount && (
            <span className="absolute top-3 right-3 bg-brand-gold text-brand-bg text-xs font-medium px-2.5 py-1 rounded-full">
              {discount}٪ تخفیف
            </span>
          )}

          {product.stock <= 0 && (
            <span className="absolute inset-0 bg-black/60 flex items-center justify-center text-brand-text text-sm">
              ناموجود
            </span>
          )}
        </div>
      </Link>

      <div className="p-5 md:p-6">
        <Link href={`/products/${product.slug}`}>
          <h3 className="text-lg text-brand-text mb-1.5 group-hover:text-brand-gold transition-colors">
            {product.name}
          </h3>
        </Link>

        {product.shortDesc && (
          <p className="text-brand-muted text-sm mb-4 line-clamp-2 leading-relaxed">
            {product.shortDesc}
          </p>
        )}

        <div className="flex items-center justify-between gap-3">
          <div className="flex flex-col">
            <span className="text-brand-gold font-medium">
              {formatPrice(product.price)}
            </span>
            {product.compareAtPrice && product.compareAtPrice > product.price && (
              <span className="text-brand-muted text-xs line-through">
                {formatPrice(product.compareAtPrice)}
              </span>
            )}
          </div>

          <button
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
            className="text-sm text-brand-muted hover:text-brand-gold transition disabled:opacity-40 disabled:cursor-not-allowed"
          >
            افزودن به سبد
          </button>
        </div>
      </div>
    </div>
  );
}
