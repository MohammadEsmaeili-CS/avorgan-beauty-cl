/**
 * Seed ۱۲ رنگ پودر دیپ (محصول جدا) + دسته‌بندی
 * اجرا: npx tsx scripts/seed-colors.ts
 */
import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

const COLORS = [
  { name: "قرمز کلاسیک", nameEn: "Classic Red", slug: "dip-classic-red", hex: "#C41E3A", price: 320000 },
  { name: "صورتی نود", nameEn: "Nude Pink", slug: "dip-nude-pink", hex: "#E8B4B8", price: 320000 },
  { name: "مشکی براق", nameEn: "Glossy Black", slug: "dip-glossy-black", hex: "#1A1A1A", price: 320000 },
  { name: "شامپاین", nameEn: "Champagne", slug: "dip-champagne", hex: "#F7E7CE", price: 320000 },
  { name: "بورگاندی", nameEn: "Burgundy", slug: "dip-burgundy", hex: "#800020", price: 320000 },
  { name: "رز نرم", nameEn: "Soft Rose", slug: "dip-soft-rose", hex: "#C9A08B", price: 320000 },
  { name: "مرجانی", nameEn: "Coral", slug: "dip-coral", hex: "#FF7F50", price: 320000 },
  { name: "شرابی", nameEn: "Wine", slug: "dip-wine", hex: "#722F37", price: 320000 },
  { name: "مرواریدی", nameEn: "Pearl", slug: "dip-pearl", hex: "#F5F0EB", price: 320000 },
  { name: "خاکستری رز", nameEn: "Rose Grey", slug: "dip-rose-grey", hex: "#B5A59A", price: 320000 },
  { name: "ماهگونی", nameEn: "Mahogany", slug: "dip-mahogany", hex: "#C04000", price: 320000 },
  { name: "بژ نرم", nameEn: "Soft Beige", slug: "dip-soft-beige", hex: "#D4C4B0", price: 320000 },
];

async function main() {
  const cat = await prisma.category.upsert({
    where: { slug: "dip-colors" },
    update: { name: "رنگ‌های پودر دیپ", nameEn: "Dip Powder Colors", isActive: true, sortOrder: 0 },
    create: {
      name: "رنگ‌های پودر دیپ",
      nameEn: "Dip Powder Colors",
      slug: "dip-colors",
      description: "انتخاب رنگ پودر دیپ — هر رنگ یک محصول جدا",
      sortOrder: 0,
      isActive: true,
    },
  });

  console.log("دسته:", cat.name);

  for (let i = 0; i < COLORS.length; i++) {
    const c = COLORS[i];
    await prisma.product.upsert({
      where: { slug: c.slug },
      update: {
        name: c.name,
        nameEn: c.nameEn,
        price: c.price,
        stock: 40,
        isActive: true,
        isFeatured: i < 4,
        categoryId: cat.id,
        shortDesc: `پودر دیپ رنگ ${c.name}`,
        description: `پودر دیپ آوُرگان — رنگ ${c.name}. مناسب سیستم دیپ بدون UV.`,
        features: [`کد رنگ ${c.hex}`, "فاقد آکریلیک", "ماندگاری تا ۳ هفته"],
        sortOrder: i + 1,
      },
      create: {
        name: c.name,
        nameEn: c.nameEn,
        slug: c.slug,
        price: c.price,
        stock: 40,
        sku: `AV-DP-${String(i + 1).padStart(2, "0")}`,
        images: [],
        isActive: true,
        isFeatured: i < 4,
        categoryId: cat.id,
        shortDesc: `پودر دیپ رنگ ${c.name}`,
        description: `پودر دیپ آوُرگان — رنگ ${c.name}. مناسب سیستم دیپ بدون UV.`,
        features: [`کد رنگ ${c.hex}`, "فاقد آکریلیک", "ماندگاری تا ۳ هفته"],
        sortOrder: i + 1,
      },
    });
    console.log(" +", c.name);
  }

  console.log("✅ ۱۲ رنگ پودر دیپ آماده شد.");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
