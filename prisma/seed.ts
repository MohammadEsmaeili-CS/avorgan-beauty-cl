import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

async function main() {
  console.log("🌱 Seeding database...");

  // پاک کردن داده‌های قبلی (اختیاری)
  await prisma.orderItem.deleteMany();
  await prisma.order.deleteMany();
  await prisma.product.deleteMany();
  await prisma.category.deleteMany();

  // دسته‌ها
  const dipPowder = await prisma.category.create({
    data: {
      name: "سیستم دیپ پودر",
      nameEn: "Dip Powder System",
      slug: "dip-powder",
      description: "سیستم کامل دیپ پودر برای مانیکور حرفه‌ای در خانه",
      sortOrder: 1,
    },
  });

  const remover = await prisma.category.create({
    data: {
      name: "پاک‌کننده",
      nameEn: "Remover",
      slug: "remover",
      description: "محصولات پاک‌کننده دیپ پودر",
      sortOrder: 2,
    },
  });

  const care = await prisma.category.create({
    data: {
      name: "آماده‌سازی و مراقبت",
      nameEn: "Nail Preparation & Care",
      slug: "care",
      description: "محصولات آماده‌سازی و مراقبت از ناخن",
      sortOrder: 3,
    },
  });

  // محصولات
  const products = [
    {
      name: "پودر دیپ",
      nameEn: "Dip Powder",
      slug: "dip-powder",
      shortDesc: "ایجاد حجم و ضخامت مناسب و افزایش استحکام ساختار ناخن.",
      description:
        "پودر دیپ آوُرگان برای ایجاد حجم و ضخامت مناسب روی ناخن طراحی شده است. این محصول به افزایش استحکام و مقاومت ناخن کمک می‌کند و احتمال شکستگی را کاهش می‌دهد. فاقد مواد آکریلیک در فرمولاسیون.",
      price: 320000,
      compareAtPrice: 380000,
      stock: 50,
      sku: "AV-DP-001",
      features: [
        "ایجاد حجم و ضخامت مناسب روی ناخن",
        "کمک به افزایش استحکام و مقاومت ناخن",
        "کمک به کاهش احتمال شکستگی ناخن",
        "ایجاد سطحی یکدست و مناسب برای مانیکور",
        "فاقد مواد آکریلیک در فرمولاسیون",
      ],
      categoryId: dipPowder.id,
      isFeatured: true,
      sortOrder: 1,
    },
    {
      name: "پرو لیکوئید بیس",
      nameEn: "Pro Liquid Base",
      slug: "pro-liquid-base",
      shortDesc: "لایه اتصال میان ناخن و پودر، حاوی ویتامین E.",
      description:
        "پرو لیکوئید بیس حاوی ویتامین E است و لایه‌ای ایجاد می‌کند که ناخن و پودر را به هم می‌چسباند. به افزایش دوام مانیکور کمک می‌کند و با اجرای صحیح تا سه هفته ماندگاری دارد.",
      price: 280000,
      compareAtPrice: 320000,
      stock: 40,
      sku: "AV-LB-001",
      features: [
        "حاوی ویتامین E",
        "ایجاد اتصال مناسب میان ناخن و پودر",
        "کمک به افزایش دوام مانیکور",
        "ماندگاری تا سه هفته با اجرای صحیح",
      ],
      categoryId: dipPowder.id,
      isFeatured: true,
      sortOrder: 2,
    },
    {
      name: "بیس پیل‌آف",
      nameEn: "Peel Off Base",
      slug: "peel-off-base",
      shortDesc: "لایه جداشونده برای تغییر آسان‌تر رنگ ناخن.",
      description:
        "بیس پیل‌آف لایه‌ای جداشونده ایجاد می‌کند که برداشتن دیپ پودر را تسهیل می‌کند. مناسب برای مانیکورهای موقت و علاقه‌مندان به تنوع رنگ.",
      price: 250000,
      stock: 35,
      sku: "AV-PO-001",
      features: [
        "ایجاد لایه جداشونده",
        "تسهیل برداشتن دیپ پودر",
        "مناسب برای مانیکورهای موقت",
        "مناسب برای علاقه‌مندان به تنوع رنگ",
      ],
      categoryId: dipPowder.id,
      isFeatured: false,
      sortOrder: 3,
    },
    {
      name: "تاپ کات نهایی",
      nameEn: "Final Top Coat",
      slug: "final-top-coat",
      shortDesc: "آخرین مرحله برای درخشندگی و جلوه شیشه‌ای مانیکور.",
      description:
        "تاپ کات نهایی برای ایجاد درخشندگی و جلوه شیشه‌ای طراحی شده است. پوشش شفاف و یکدست ایجاد می‌کند و به محافظت از سطح مانیکور کمک می‌کند.",
      price: 270000,
      compareAtPrice: 310000,
      stock: 45,
      sku: "AV-TC-001",
      features: [
        "ایجاد درخشندگی و جلوه شیشه‌ای",
        "ایجاد پوشش شفاف و یکدست",
        "کمک به محافظت از سطح مانیکور",
        "حفظ زیبایی و درخشندگی رنگ",
      ],
      categoryId: dipPowder.id,
      isFeatured: true,
      sortOrder: 4,
    },
    {
      name: "ریمور دیپ پودر",
      nameEn: "Dip Powder Remover",
      slug: "dip-powder-remover",
      shortDesc: "حل‌کننده مخصوص برداشتن لایه دیپ پودر، بدون سوهان‌کشی سنگین.",
      description:
        "ریمور مخصوص پاک کردن سیستم دیپ پودر که به سهولت فرایند پاک‌سازی کمک می‌کند و ناخن را برای مانیکور مجدد آماده می‌سازد.",
      price: 220000,
      stock: 30,
      sku: "AV-RM-001",
      features: [
        "مخصوص پاک کردن سیستم دیپ پودر",
        "کمک به سهولت فرایند پاک‌سازی",
        "آماده‌سازی ناخن برای مانیکور مجدد",
      ],
      categoryId: remover.id,
      isFeatured: false,
      sortOrder: 1,
    },
    {
      name: "کوتیکول ریمور",
      nameEn: "Cuticle Remover",
      slug: "cuticle-remover",
      shortDesc: "نرم کردن کوتیکول‌های اضافی پیش از مانیکور.",
      description:
        "کوتیکول ریمور به نرم شدن کوتیکول کمک می‌کند و پاک‌سازی پوست‌های مرده اطراف ناخن را تسهیل می‌نماید. برای آماده‌سازی ناخن پیش از مانیکور ایده‌آل است.",
      price: 180000,
      stock: 40,
      sku: "AV-CR-001",
      features: [
        "کمک به نرم شدن کوتیکول",
        "تسهیل پاک‌سازی پوست‌های مرده اطراف ناخن",
        "آماده‌سازی ناخن پیش از مانیکور",
        "ظاهری تمیزتر و مرتب‌تر",
      ],
      categoryId: care.id,
      isFeatured: false,
      sortOrder: 1,
    },
    {
      name: "روغن کوتیکول",
      nameEn: "Cuticle Oil",
      slug: "cuticle-oil",
      shortDesc: "رطوبت‌رسانی و لطافت پوست اطراف ناخن برای استفاده روزانه.",
      description:
        "روغن کوتیکول به رطوبت‌رسانی پوست اطراف ناخن کمک می‌کند، کوتیکول‌های خشک را نرم می‌کند و خشکی و زبری را کاهش می‌دهد. مناسب برای استفاده روزانه.",
      price: 195000,
      compareAtPrice: 230000,
      stock: 55,
      sku: "AV-CO-001",
      features: [
        "کمک به رطوبت‌رسانی پوست اطراف ناخن",
        "نرم‌کننده کوتیکول‌های خشک",
        "کاهش خشکی و زبری",
        "مناسب برای استفاده روزانه",
      ],
      categoryId: care.id,
      isFeatured: true,
      sortOrder: 2,
    },
  ];

  for (const p of products) {
    await prisma.product.create({
      data: {
        ...p,
        images: [], // بعداً تصاویر واقعی اضافه می‌شود
      },
    });
  }

  console.log("✅ Seed completed successfully!");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
