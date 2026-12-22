/**
 * ساخت مجموعه «رنگ‌های پودر دیپ» و اتصال محصولات dip-*
 * npx tsx scripts/seed-collection-dip.ts
 */
import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

async function main() {
  const col = await prisma.productCollection.upsert({
    where: { slug: "dip-powders" },
    update: {
      name: "رنگ‌های پودر دیپ",
      nameEn: "Dip Powder Colors",
      description:
        "همه رنگ‌های پودر دیپ آوُرگان در یک صفحه — هر رنگ یک محصول جدا برای انتخاب آسان.",
      isActive: true,
      sortOrder: 1,
    },
    create: {
      name: "رنگ‌های پودر دیپ",
      nameEn: "Dip Powder Colors",
      slug: "dip-powders",
      description:
        "همه رنگ‌های پودر دیپ آوُرگان در یک صفحه — هر رنگ یک محصول جدا برای انتخاب آسان.",
      isActive: true,
      sortOrder: 1,
    },
  });

  const result = await prisma.product.updateMany({
    where: {
      OR: [
        { slug: { startsWith: "dip-" } },
        { category: { slug: "dip-colors" } },
      ],
    },
    data: { collectionId: col.id },
  });

  console.log("مجموعه:", col.name, "→", `/collections/${col.slug}`);
  console.log("محصولات متصل‌شده:", result.count);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
