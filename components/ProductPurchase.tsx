"use client";

import { useMemo, useState } from "react";
import Image from "next/image";
import { ShoppingBag, Check, Minus, Plus, Package } from "lucide-react";
import { useCart } from "./CartProvider";
import { formatPrice, getDiscountPercent, cn } from "@/lib/utils";

export type VariantDTO = {
  id: string;
  name: string;
  nameEn?: string | null;
  price: number | null;
  compareAtPrice: number | null;
  stock: number;
  image: string | null;
  colorHex: string | null;
};

type Props = {
  product: {
    id: string;
    name: string;
    slug: string;
    price: number;
    compareAtPrice: number | null;
    stock: number;
    images: string[];
  };
  variants: VariantDTO[];
};

export function ProductPurchase({ product, variants }: Props) {
  const { addItem, setIsOpen } = useCart();
  const activeVariants = useMemo(
    () => variants.filter((v) => v.colorHex || v.name),
    [variants]
  );
  const hasVariants = activeVariants.length > 0;

  const [selectedId, setSelectedId] = useState<string | null>(
    hasVariants ? activeVariants[0].id : null
  );
  const [qty, setQty] = useState(1);
  const [added, setAdded] = useState(false);
  const [galleryIdx, setGalleryIdx] = useState(0);

  const selected = hasVariants
    ? activeVariants.find((v) => v.id === selectedId) || activeVariants[0]
    : null;

  const price = selected?.price ?? product.price;
  const compareAt = selected?.compareAtPrice ?? product.compareAtPrice;
  const stock = selected ? selected.stock : product.stock;
  const discount = getDiscountPercent(price, compareAt);

  const displayImages = useMemo(() => {
    if (selected?.image) return [selected.image, ...product.images.filter((i) => i !== selected.image)];
    return product.images.length > 0 ? product.images : ["/images/placeholder-product.jpg"];
  }, [selected, product.images]);

  // وقتی واریانت عوض شد، گالری رو ریست کن
  const onSelectVariant = (id: string) => {
    setSelectedId(id);
    setGalleryIdx(0);
    setQty(1);
  };

  const handleAdd = () => {
    if (stock <= 0) return;
    if (hasVariants && !selected) return;

    const cartId = selected ? selected.id : product.id;
    const displayName = selected
      ? `${product.name} — ${selected.name}`
      : product.name;

    addItem(
      {
        id: cartId,
        productId: product.id,
        variantId: selected?.id ?? null,
        variantName: selected?.name ?? null,
        name: displayName,
        slug: product.slug,
        price,
        image: displayImages[0] || null,
        stock,
      },
      qty
    );
    setAdded(true);
    setIsOpen(true);
    setTimeout(() => setAdded(false), 2000);
  };

  return (
    <div className="grid gap-10 lg:grid-cols-2">
      {/* Gallery */}
      <div>
        <div className="relative aspect-square overflow-hidden rounded-2xl border border-brand-border bg-brand-bg-soft">
          <Image
            key={displayImages[galleryIdx]}
            src={displayImages[galleryIdx]}
            alt={product.name}
            fill
            sizes="(max-width: 1024px) 100vw, 50vw"
            className="object-cover"
            priority
          />
          {discount ? (
            <span className="absolute top-4 right-4 rounded-full bg-brand-gold px-3 py-1.5 text-sm font-bold text-brand-bg">
              {discount}٪ تخفیف
            </span>
          ) : null}
        </div>
        {displayImages.length > 1 && (
          <div className="mt-3 flex gap-2 overflow-x-auto pb-1">
            {displayImages.map((src, i) => (
              <button
                key={src + i}
                type="button"
                onClick={() => setGalleryIdx(i)}
                className={`relative h-16 w-16 shrink-0 overflow-hidden rounded-lg border ${
                  i === galleryIdx
                    ? "border-brand-gold"
                    : "border-brand-border opacity-70 hover:opacity-100"
                }`}
              >
                <Image src={src} alt="" fill sizes="64px" className="object-cover" loading="lazy" />
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Info + variants + cart */}
      <div className="flex flex-col">
        <div className="mb-6 flex items-baseline gap-3">
          <span className="text-3xl font-bold text-brand-gold">{formatPrice(price)}</span>
          {compareAt && compareAt > price && (
            <span className="text-lg text-brand-muted line-through">{formatPrice(compareAt)}</span>
          )}
        </div>

        <div className="mb-6 flex items-center gap-2 text-sm">
          <Package className="h-4 w-4 text-brand-gold" />
          {stock > 0 ? (
            <span className="text-emerald-400">موجود در انبار ({stock} عدد)</span>
          ) : (
            <span className="text-red-400">ناموجود</span>
          )}
        </div>

        {/* Variant swatches */}
        {hasVariants && (
          <div className="mb-8">
            <p className="mb-3 text-sm text-brand-muted">
              رنگ / نوع:{" "}
              <span className="font-medium text-brand-text">{selected?.name}</span>
            </p>
            <div className="flex flex-wrap gap-2.5">
              {activeVariants.map((v) => {
                const isSel = v.id === selected?.id;
                return (
                  <button
                    key={v.id}
                    type="button"
                    onClick={() => onSelectVariant(v.id)}
                    title={v.name}
                    className={cn(
                      "relative h-9 w-9 rounded-full border-2 transition-all",
                      isSel
                        ? "border-brand-gold scale-110 shadow-[0_0_0_2px_rgba(201,160,139,0.35)]"
                        : "border-brand-border hover:border-brand-gold/50"
                    )}
                    style={{
                      backgroundColor: v.colorHex || "#C9A08B",
                    }}
                  >
                    {v.stock <= 0 && (
                      <span className="absolute inset-0 rounded-full bg-black/45" />
                    )}
                  </button>
                );
              })}
            </div>
            <p className="mt-2 text-xs text-brand-muted">{activeVariants.length} رنگ موجود</p>
          </div>
        )}

        {/* Qty + Add */}
        {stock <= 0 ? (
          <button
            disabled
            className="w-full cursor-not-allowed rounded-full bg-brand-bg-soft py-4 text-sm font-medium text-brand-muted"
          >
            ناموجود
          </button>
        ) : (
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
            <div className="flex items-center gap-1 self-start rounded-full border border-brand-border bg-brand-bg-soft p-1">
              <button
                type="button"
                onClick={() => setQty((q) => Math.max(1, q - 1))}
                className="flex h-10 w-10 items-center justify-center rounded-full text-brand-text/70 hover:bg-brand-gold/15"
              >
                <Minus className="h-4 w-4" />
              </button>
              <span className="w-10 text-center text-base font-medium text-brand-text">{qty}</span>
              <button
                type="button"
                onClick={() => setQty((q) => Math.min(stock, q + 1))}
                className="flex h-10 w-10 items-center justify-center rounded-full text-brand-text/70 hover:bg-brand-gold/15"
              >
                <Plus className="h-4 w-4" />
              </button>
            </div>

            <button
              type="button"
              onClick={handleAdd}
              className={cn(
                "flex flex-1 items-center justify-center gap-2 rounded-full py-4 text-sm font-semibold transition-all",
                added
                  ? "bg-emerald-600 text-white"
                  : "bg-brand-gold text-brand-bg hover:bg-brand-gold-light"
              )}
            >
              {added ? (
                <>
                  <Check className="h-5 w-5" />
                  اضافه شد به سبد
                </>
              ) : (
                <>
                  <ShoppingBag className="h-5 w-5" />
                  افزودن به سبد خرید
                </>
              )}
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
