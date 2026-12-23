import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

/** فرمت قیمت به تومان با جداکننده هزارگان */
export function formatPrice(amount: number): string {
  return new Intl.NumberFormat("fa-IR").format(amount) + " تومان";
}

/** شماره سفارش یکتا، مثلاً AV-20261220-7K3Q9 */
export function generateOrderNumber(): string {
  const d = new Date();
  const datePart = [
    d.getFullYear(),
    String(d.getMonth() + 1).padStart(2, "0"),
    String(d.getDate()).padStart(2, "0"),
  ].join("");
  const alphabet = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  let randomPart = "";
  for (let i = 0; i < 5; i++) {
    randomPart += alphabet[Math.floor(Math.random() * alphabet.length)];
  }
  return `AV-${datePart}-${randomPart}`;
}

/** شماره تیکت یکتا، مثلاً TKT-20261223-4M8PQ */
export function generateTicketNumber(): string {
  const d = new Date();
  const datePart = [
    d.getFullYear(),
    String(d.getMonth() + 1).padStart(2, "0"),
    String(d.getDate()).padStart(2, "0"),
  ].join("");
  const alphabet = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  let randomPart = "";
  for (let i = 0; i < 5; i++) {
    randomPart += alphabet[Math.floor(Math.random() * alphabet.length)];
  }
  return `TKT-${datePart}-${randomPart}`;
}

/** محاسبه قیمت نهایی با تخفیف */
export function getFinalPrice(price: number, compareAtPrice?: number | null): number {
  return price;
}

export function getDiscountPercent(price: number, compareAtPrice?: number | null): number | null {
  if (!compareAtPrice || compareAtPrice <= price) return null;
  return Math.round(((compareAtPrice - price) / compareAtPrice) * 100);
}
