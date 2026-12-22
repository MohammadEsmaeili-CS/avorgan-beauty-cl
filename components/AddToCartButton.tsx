"use client";

import { useState } from "react";
import { ShoppingBag, Check, Minus, Plus } from "lucide-react";
import { useCart } from "./CartProvider";
import { cn } from "@/lib/utils";

type Props = {
  product: {
    id: string;
    name: string;
    slug: string;
    price: number;
    image?: string | null;
    stock: number;
  };
};

export function AddToCartButton({ product }: Props) {
  const { addItem } = useCart();
  const [qty, setQty] = useState(1);
  const [added, setAdded] = useState(false);

  const handleAdd = () => {
    if (product.stock <= 0) return;
    addItem(
      {
        id: product.id,
        productId: product.id,
        name: product.name,
        slug: product.slug,
        price: product.price,
        image: product.image ?? null,
        stock: product.stock,
      },
      qty
    );
    setAdded(true);
    setTimeout(() => setAdded(false), 2000);
  };

  if (product.stock <= 0) {
    return (
      <button
        disabled
        className="w-full cursor-not-allowed rounded-full bg-[#3A3530] py-4 text-sm font-medium text-[#8A8279]"
      >
        ناموجود
      </button>
    );
  }

  return (
    <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
      <div className="flex items-center gap-1 self-start rounded-full border border-[#D4AF7A]/30 bg-[#1A1715] p-1">
        <button
          type="button"
          onClick={() => setQty((q) => Math.max(1, q - 1))}
          className="flex h-10 w-10 items-center justify-center rounded-full text-[#F5F0EB]/70 hover:bg-[#D4AF7A]/15"
        >
          <Minus className="h-4 w-4" />
        </button>
        <span className="w-10 text-center text-base font-medium text-[#F5F0EB]">
          {qty}
        </span>
        <button
          type="button"
          onClick={() => setQty((q) => Math.min(product.stock, q + 1))}
          className="flex h-10 w-10 items-center justify-center rounded-full text-[#F5F0EB]/70 hover:bg-[#D4AF7A]/15"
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
            : "bg-[#D4AF7A] text-[#0F0D0C] hover:opacity-90"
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
  );
}
