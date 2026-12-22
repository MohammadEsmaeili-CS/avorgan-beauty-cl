# Avorgan Beauty — فروشگاه آنلاین

سایت داینامیک فروش محصولات آرایشی و سیستم دیپ پودر **آوُرگان بیوتی**.

## تکنولوژی‌ها

- **Next.js 16** (App Router) + TypeScript
- **Tailwind CSS v4** — تم لوکس تیره + رز گلد (Rose Gold Soft)
- **Prisma** + **PostgreSQL**
- سبد خرید + چک‌اوت + ثبت سفارش + کاهش موجودی
- پنل ادمین ساده (CRUD محصولات + لیست سفارش‌ها)
- RTL کامل + فونت Vazirmatn

## راه‌اندازی روی سرور Ubuntu

### ۱. پیش‌نیازها

```bash
curl -fsSL https://deb.nodesource.com/setup_20.x | sudo -E bash -
sudo apt install -y nodejs docker.io docker-compose-v2
sudo systemctl enable --now docker
sudo usermod -aG docker $USER
# logout/login
```

### ۲. کلون و نصب

```bash
git clone https://github.com/MohammadEsmaeili-CS/avorgan-beauty.git
cd avorgan-beauty
cp .env.example .env
nano .env   # POSTGRES_PASSWORD (و همان رمز در DATABASE_URL)، ADMIN_PASSWORD و AUTH_SECRET را تنظیم کنید

npm ci
```

### ۳. دیتابیس

```bash
docker compose up -d
npx prisma db push
npm run db:seed
```

### ۴. اجرا

```bash
npm run dev          # توسعه — http://localhost:3000
```

پروداکشن:

```bash
npm run build
sudo npm i -g pm2
pm2 start npm --name avorgan -- start   # http://localhost:3000
pm2 save && pm2 startup
```

برای دسترسی از دامنه با SSL، nginx را جلوی برنامه قرار دهید (reverse proxy به `127.0.0.1:3000`) و گواهی را با certbot بگیرید.

## آدرس‌های مهم

| مسیر | توضیح |
|------|--------|
| `/` | صفحه اصلی |
| `/products` | لیست محصولات |
| `/checkout` | تسویه حساب و ثبت سفارش |
| `/admin` | ورود پنل مدیریت |
| `/admin/products` | مدیریت محصولات (افزودن/ویرایش/حذف) |
| `/admin/orders` | لیست سفارش‌ها |

رمز ادمین از `ADMIN_PASSWORD` در `.env` خوانده می‌شود؛ رمز پیش‌فرض وجود ندارد و اگر خالی باشد ورود ادمین غیرفعال است.

## امکانات فعلی

- [x] صفحه اصلی و محصولات داینامیک
- [x] سبد خرید (localStorage)
- [x] چک‌اوت و ثبت سفارش
- [x] کاهش خودکار موجودی هنگام ثبت سفارش
- [x] پنل ادمین ساده برای CRUD محصولات
- [x] مشاهده سفارش‌ها در پنل
- [ ] درگاه پرداخت SEP
- [ ] ثبت‌نام/ورود مشتری
- [ ] تغییر وضعیت سفارش از پنل

## تم رنگی (Rose Gold Soft)

- پس‌زمینه: `#120E10`
- پس‌زمینه نرم: `#1C171A`
- رز گلد: `#C9A08B`
- رز گلد روشن: `#E8C9B5`
- کرم: `#F7EFE9`
- متن: `#F9F5F2`
