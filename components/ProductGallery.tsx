"use client";

import { useState } from "react";
import Image from "next/image";

export function ProductGallery({
  images,
  name,
  discount,
}: {
  images: string[];
  name: string;
  discount?: number | null;
}) {
  const list = images.length > 0 ? images : ["/images/placeholder-product.jpg"];
  const [active, setActive] = useState(0);

  return (
    <div>
      <div className="relative aspect-square overflow-hidden rounded-2xl border border-[#D4AF7A]/15 bg-[#1A1715]">
        <Image
          key={list[active]}
          src={list[active]}
          alt={name}
          fill
          sizes="(max-width: 1024px) 100vw, 50vw"
          className="object-cover"
          priority
        />
        {discount ? (
          <span className="absolute top-4 right-4 rounded-full bg-[#D4AF7A] px-3 py-1.5 text-sm font-bold text-[#0F0D0C]">
            {discount}٪ تخفیف
          </span>
        ) : null}
      </div>
      {list.length > 1 && (
        <div className="mt-3 flex gap-2 overflow-x-auto pb-1">
          {list.map((src, i) => (
            <button
              key={src + i}
              type="button"
              onClick={() => setActive(i)}
              className={`relative h-16 w-16 shrink-0 overflow-hidden rounded-lg border ${
                i === active
                  ? "border-[#D4AF7A]"
                  : "border-[#D4AF7A]/15 opacity-70 hover:opacity-100"
              }`}
            >
              <Image
                src={src}
                alt=""
                fill
                sizes="64px"
                className="object-cover"
                loading="lazy"
              />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
