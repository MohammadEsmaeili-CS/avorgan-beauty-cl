"use client";

import { useMemo, useState } from "react";
import Image from "next/image";
import { Check, Package, ShoppingBag } from "lucide-react";
import { useCart } from "@/components/CartProvider";
import { formatPrice, cn } from "@/lib/utils";

export type KitColor = {
  id: string;
  name: string;
  slug: string;
  price: number;
  stock: number;
  images: string[];
  features: string[];
};

export type KitBaseItem = {
  id: string;
  name: string;
  slug: string;
  price: number;
  stock: number;
  images: string[];
  role: string;
};

const MAX_COLORS = 4;

function colorHex(features: string[] | undefined): string {
  const f = features?.find((x) => x.startsWith("کد رنگ"));
  if (!f) return "#C9A08B";
  const m = f.match(/#[0-9A-Fa-f]{6}/);
  return m ? m[0] : "#C9A08B";
}

export function KitBuilder({
  colors,
  baseItems,
}: {
  colors: KitColor[];
  baseItems: KitBaseItem[];
}) {
  const { addItem, setIsOpen } = useCart();
  const [selected, setSelected] = useState<string[]>([]);
  const [added, setAdded] = useState(false);

  const selectedColors = useMemo(
    () => colors.filter((c) => selected.includes(c.id)),
    [colors, selected]
  );

  const baseTotal = baseItems.reduce((s, b) => s + b.price, 0);
  const colorsTotal = selectedColors.reduce((s, c) => s + c.price, 0);
  const total = baseTotal + colorsTotal;

  const baseOk = baseItems.every((b) => b.stock > 0);
  const colorsOk =
    selectedColors.length === MAX_COLORS &&
    selectedColors.every((c) => c.stock > 0);
  const canAdd = baseOk && colorsOk;

  const toggle = (id: string) => {
    setSelected((prev) => {
      if (prev.includes(id)) return prev.filter((x) => x !== id);
      if (prev.length >= MAX_COLORS) return prev;
      return [...prev, id];
    });
  };

  const handleAdd = () => {
    if (!canAdd) return;
    for (const b of baseItems) {
      addItem({
        id: b.id,
        name: b.name,
        slug: b.slug,
        price: b.price,
        image: b.images[0] || null,
        stock: b.stock,
      });
    }
    for (const c of selectedColors) {
      addItem({
        id: c.id,
        name: `پودر دیپ — ${c.name}`,
        slug: c.slug,
        price: c.price,
        image: c.images[0] || null,
        stock: c.stock,
      });
    }
    setAdded(true);
    setIsOpen(true);
    setTimeout(() => setAdded(false), 2500);
  };

  return (
    <div className="grid gap-10 lg:grid-cols-5">
      <div className="space-y-8 lg:col-span-3">
        {/* Base kit */}
        <section className="rounded-2xl border border-brand-border bg-brand-bg-soft/50 p-5 sm:p-6">
          <div className="mb-4 flex items-center gap-2">
            <Package className="h-5 w-5 text-brand-gold" />
            <h2 className="text-lg font-medium text-brand-text">محتوای کیت پایه</h2>
          </div>
          <p className="mb-5 text-sm text-brand-muted">
            این اقلام ثابت‌اند و برای شروع سیستم دیپ لازم‌اند.
          </p>
          <ul className="space-y-3">
            {baseItems.map((b) => (
              <li
                key={b.id}
                className="flex items-center justify-between gap-3 rounded-xl border border-brand-border/80 bg-brand-bg/40 px-4 py-3"
              >
                <div>
                  <p className="text-sm font-medium text-brand-text">{b.name}</p>
                  <p className="text-xs text-brand-muted">{b.role}</p>
                </div>
                <span className="shrink-0 text-sm text-brand-gold">
                  {formatPrice(b.price)}
                </span>
              </li>
            ))}
          </ul>
          {baseItems.length === 0 && (
            <p className="text-sm text-red-300">
              اقلام پایه هنوز در فروشگاه ثبت نشده‌اند.
            </p>
          )}
        </section>

        {/* Colors */}
        <section className="rounded-2xl border border-brand-border bg-brand-bg-soft/50 p-5 sm:p-6">
          <div className="mb-1 flex flex-wrap items-end justify-between gap-2">
            <h2 className="text-lg font-medium text-brand-text">
              انتخاب {MAX_COLORS} رنگ پودر
            </h2>
            <span
              className={cn(
                "text-sm",
                selected.length === MAX_COLORS
                  ? "text-emerald-400"
                  : "text-brand-muted"
              )}
            >
              {selected.length} از {MAX_COLORS}
            </span>
          </div>
          <p className="mb-5 text-sm text-brand-muted">
            روی رنگ‌ها بزن تا انتخاب شوند. حداکثر {MAX_COLORS} رنگ.
          </p>

          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4">
            {colors.map((c) => {
              const on = selected.includes(c.id);
              const hex = colorHex(c.features);
              const disabled = !on && selected.length >= MAX_COLORS;
              return (
                <button
                  key={c.id}
                  type="button"
                  disabled={disabled || c.stock <= 0}
                  onClick={() => toggle(c.id)}
                  className={cn(
                    "relative flex flex-col items-center rounded-2xl border p-3 text-center transition",
                    on
                      ? "border-brand-gold bg-brand-gold/10 shadow-[0_0_20px_-8px_rgba(201,160,139,0.45)]"
                      : "border-brand-border bg-brand-bg/30 hover:border-brand-gold/40",
                    (disabled || c.stock <= 0) && "opacity-40"
                  )}
                >
                  {on && (
                    <span className="absolute top-2 left-2 flex h-5 w-5 items-center justify-center rounded-full bg-brand-gold text-brand-bg">
                      <Check className="h-3 w-3" strokeWidth={3} />
                    </span>
                  )}
                  <div
                    className="mb-3 h-14 w-14 rounded-full border border-white/10 shadow-inner"
                    style={{ backgroundColor: hex }}
                  />
                  {c.images[0] ? (
                    <div className="relative mb-2 h-16 w-full overflow-hidden rounded-lg">
                      <Image
                        src={c.images[0]}
                        alt={c.name}
                        fill
                        className="object-cover"
                        sizes="120px"
                      />
                    </div>
                  ) : null}
                  <p className="text-xs font-medium text-brand-text">{c.name}</p>
                  <p className="mt-1 text-[11px] text-brand-gold">
                    {formatPrice(c.price)}
                  </p>
                </button>
              );
            })}
          </div>

          {colors.length === 0 && (
            <p className="text-sm text-brand-muted">
              هنوز رنگی ثبت نشده — اسکریپت seed-colors را اجرا کنید.
            </p>
          )}
        </section>
      </div>

      {/* Summary */}
      <aside className="lg:col-span-2">
        <div className="sticky top-24 rounded-2xl border border-brand-gold/25 bg-brand-bg-soft/70 p-6 backdrop-blur">
          <h2 className="mb-4 text-lg font-medium text-brand-gold">خلاصه کیت شخصی</h2>

          <div className="mb-4 space-y-2 text-sm">
            <div className="flex justify-between text-brand-muted">
              <span>کیت پایه ({baseItems.length} قلم)</span>
              <span>{formatPrice(baseTotal)}</span>
            </div>
            <div className="flex justify-between text-brand-muted">
              <span>رنگ‌ها ({selectedColors.length})</span>
              <span>{formatPrice(colorsTotal)}</span>
            </div>
            <div className="flex justify-between border-t border-brand-border pt-3 text-base font-semibold">
              <span className="text-brand-text">جمع کیت</span>
              <span className="text-brand-gold">{formatPrice(total)}</span>
            </div>
          </div>

          {selectedColors.length > 0 && (
            <ul className="mb-4 flex flex-wrap gap-2">
              {selectedColors.map((c) => (
                <li
                  key={c.id}
                  className="flex items-center gap-1.5 rounded-full border border-brand-border bg-brand-bg/50 px-2.5 py-1 text-xs text-brand-text"
                >
                  <span
                    className="h-3 w-3 rounded-full"
                    style={{ backgroundColor: colorHex(c.features) }}
                  />
                  {c.name}
                </li>
              ))}
            </ul>
          )}

          <button
            type="button"
            onClick={handleAdd}
            disabled={!canAdd}
            className={cn(
              "flex w-full items-center justify-center gap-2 rounded-full py-4 text-sm font-semibold transition",
              canAdd
                ? added
                  ? "bg-emerald-600 text-white"
                  : "bg-brand-gold text-brand-bg hover:opacity-90"
                : "cursor-not-allowed bg-brand-border text-brand-muted"
            )}
          >
            {added ? (
              <>
                <Check className="h-5 w-5" />
                به سبد اضافه شد
              </>
            ) : (
              <>
                <ShoppingBag className="h-5 w-5" />
                افزودن کیت به سبد
              </>
            )}
          </button>

          {!canAdd && (
            <p className="mt-3 text-center text-xs text-brand-muted">
              {selected.length < MAX_COLORS
                ? `هنوز ${MAX_COLORS - selected.length} رنگ دیگر انتخاب کنید`
                : "یکی از اقلام ناموجود است"}
            </p>
          )}

          <p className="mt-4 text-center text-[11px] leading-relaxed text-brand-muted">
            کیت شامل مایعات پایه + {MAX_COLORS} رنگ انتخابی شماست.
            بعداً می‌توانید رنگ‌های بیشتری جداگانه بخرید.
          </p>
        </div>
      </aside>
    </div>
  );
}
