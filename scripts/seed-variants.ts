/**
 * اضافه کردن واریانت رنگی به محصول «پودر دیپ»
 * اجرا روی سرور:
 *   npx tsx scripts/seed-variants.ts
 */
import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

const COLORS = [
  { name: "قرمز کلاسیک", nameEn: "Classic Red", colorHex: "#B91C1C", sortOrder: 1 },
  { name: "صورتی نود", nameEn: "Nude Pink", colorHex: "#E8B4B8", sortOrder: 2 },
  { name: "مشکی براق", nameEn: "Glossy Black", colorHex: "#1A1A1A", sortOrder: 3 },
  { name: "شامپاین", nameEn: "Champagne", colorHex: "#D4AF7A", sortOrder: 4 },
  { name: "بورگاندی", nameEn: "Burgundy", colorHex: "#722F37", sortOrder: 5 },
  { name: "رز نرم", nameEn: "Soft Rose", colorHex: "#C9A08B", sortOrder: 6 },
  { name: "مرجانی", nameEn: "Coral", colorHex: "#E07050", sortOrder: 7 },
  { name: "شرابی", nameEn: "Wine", colorHex: "#722F37", sortOrder: 8 },
  { name: "مرواریدی", nameEn: "Pearl", colorHex: "#F5EDE0", sortOrder: 9 },
  { name: "خاکستری رز", nameEn: "Dusty Rose", colorHex: "#C4A4A4", sortOrder: 10 },
  { name: "ماهگونی", nameEn: "Mahogany", colorHex: "#4A2C2A", sortOrder: 11 },
  { name: "بژ نرم", nameEn: "Soft Beige", colorHex: "#D4C4B0", sortOrder: 12 },
];

async function main() {
  const product = await prisma.product.findFirst({
    where: {
      OR: [{ slug: "dip-powder" }, { name: { contains: "پودر دیپ" } }],
    },
  });

  if (!product) {
    console.error("محصول پودر دیپ پیدا نشد. اول محصولات را seed کنید.");
    process.exit(1);
  }

  console.log(`محصول: ${product.name} (${product.id})`);

  // پاک کردن واریانت‌های قبلی همین محصول
  await prisma.productVariant.deleteMany({ where: { productId: product.id } });

  for (const c of COLORS) {
    await prisma.productVariant.create({
      data: {
        productId: product.id,
        name: c.name,
        nameEn: c.nameEn,
        colorHex: c.colorHex,
        stock: 20 + Math.floor(Math.random() * 30),
        price: null, // از قیمت محصول استفاده می‌کند
        sortOrder: c.sortOrder,
        isActive: true,
        sku: `AV-DP-${String(c.sortOrder).padStart(2, "0")}`,
      },
    });
    console.log(`  + ${c.name}`);
  }

  console.log(`✅ ${COLORS.length} رنگ برای پودر دیپ اضافه شد.`);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
