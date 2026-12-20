"use client";

import Link from "next/link";
import Image from "next/image";
import { X, Minus, Plus, Trash2, ShoppingBag } from "lucide-react";
import { useCart } from "./CartProvider";
import { formatPrice, cn } from "@/lib/utils";

export function CartDrawer() {
  const {
    items,
    totalItems,
    totalPrice,
    isOpen,
    setIsOpen,
    updateQuantity,
    removeItem,
  } = useCart();

  return (
    <>
      {/* Backdrop */}
      <div
        className={cn(
          "fixed inset-0 z-[60] bg-black/60 transition-opacity duration-300",
          isOpen ? "opacity-100" : "pointer-events-none opacity-0"
        )}
        onClick={() => setIsOpen(false)}
      />

      {/* Drawer */}
      <div
        className={cn(
          "fixed top-0 left-0 z-[70] flex h-full w-full max-w-md flex-col bg-[#1A1715] shadow-2xl transition-transform duration-300 ease-out",
          isOpen ? "translate-x-0" : "-translate-x-full"
        )}
      >
        {/* Header */}
        <div className="flex items-center justify-between border-b border-[#D4AF7A]/15 px-5 py-4">
          <div className="flex items-center gap-2">
            <ShoppingBag className="h-5 w-5 text-[#D4AF7A]" />
            <h2 className="text-lg font-semibold text-[#F5F0EB]">
              سبد خرید
              {totalItems > 0 && (
                <span className="mr-2 text-sm font-normal text-[#8A8279]">
                  ({totalItems} کالا)
                </span>
              )}
            </h2>
          </div>
          <button
            onClick={() => setIsOpen(false)}
            className="flex h-9 w-9 items-center justify-center rounded-full text-[#F5F0EB]/60 hover:bg-[#D4AF7A]/10 hover:text-[#D4AF7A]"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Items */}
        <div className="flex-1 overflow-y-auto px-5 py-4">
          {items.length === 0 ? (
            <div className="flex h-full flex-col items-center justify-center gap-4 text-center">
              <ShoppingBag className="h-16 w-16 text-[#D4AF7A]/20" />
              <p className="text-[#8A8279]">سبد خرید شما خالی است</p>
              <Link
                href="/products"
                onClick={() => setIsOpen(false)}
                className="mt-2 rounded-full bg-[#D4AF7A] px-6 py-2.5 text-sm font-medium text-[#0F0D0C] transition-opacity hover:opacity-90"
              >
                مشاهده محصولات
              </Link>
            </div>
          ) : (
            <ul className="space-y-4">
              {items.map((item) => (
                <li
                  key={item.id}
                  className="flex gap-3 rounded-xl border border-[#D4AF7A]/10 bg-[#0F0D0C]/50 p-3"
                >
                  <div className="relative h-20 w-20 flex-shrink-0 overflow-hidden rounded-lg bg-[#0F0D0C]">
                    <Image
                      src={item.image || "/images/placeholder-product.jpg"}
                      alt={item.name}
                      fill
                      className="object-cover"
                      sizes="80px"
                    />
                  </div>
                  <div className="flex flex-1 flex-col">
                    <Link
                      href={`/products/${item.slug}`}
                      onClick={() => setIsOpen(false)}
                      className="line-clamp-2 text-sm font-medium text-[#F5F0EB] hover:text-[#D4AF7A]"
                    >
                      {item.name}
                    </Link>
                    <span className="mt-1 text-sm text-[#D4AF7A]">
                      {formatPrice(item.price)}
                    </span>
                    <div className="mt-auto flex items-center justify-between">
                      <div className="flex items-center gap-1 rounded-full border border-[#D4AF7A]/20 bg-[#0F0D0C] p-0.5">
                        <button
                          onClick={() =>
                            updateQuantity(item.id, item.quantity - 1)
                          }
                          className="flex h-7 w-7 items-center justify-center rounded-full text-[#F5F0EB]/70 hover:bg-[#D4AF7A]/20"
                        >
                          <Minus className="h-3.5 w-3.5" />
                        </button>
                        <span className="w-6 text-center text-sm text-[#F5F0EB]">
                          {item.quantity}
                        </span>
                        <button
                          onClick={() =>
                            updateQuantity(item.id, item.quantity + 1)
                          }
                          disabled={item.quantity >= item.stock}
                          className="flex h-7 w-7 items-center justify-center rounded-full text-[#F5F0EB]/70 hover:bg-[#D4AF7A]/20 disabled:opacity-40"
                        >
                          <Plus className="h-3.5 w-3.5" />
                        </button>
                      </div>
                      <button
                        onClick={() => removeItem(item.id)}
                        className="flex h-8 w-8 items-center justify-center rounded-full text-red-400/70 hover:bg-red-900/30 hover:text-red-400"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>

        {/* Footer */}
        {items.length > 0 && (
          <div className="border-t border-[#D4AF7A]/15 px-5 py-4">
            <div className="mb-4 flex items-center justify-between">
              <span className="text-[#8A8279]">جمع کل</span>
              <span className="text-lg font-semibold text-[#D4AF7A]">
                {formatPrice(totalPrice)}
              </span>
            </div>
            <Link
              href="/checkout"
              onClick={() => setIsOpen(false)}
              className="flex w-full items-center justify-center rounded-full bg-[#D4AF7A] py-3.5 text-sm font-semibold text-[#0F0D0C] transition-opacity hover:opacity-90"
            >
              ادامه فرآیند خرید
            </Link>
          </div>
        )}
      </div>
    </>
  );
}
