import { NextRequest, NextResponse } from "next/server";
import { isAdminAuthenticated } from "@/lib/admin-auth";
import { getSiteContact, setSiteContact } from "@/lib/settings";
import { getSeoSettings, setSeoSettings } from "@/lib/seo";

export async function GET() {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const [contact, seo] = await Promise.all([getSiteContact(), getSeoSettings()]);
  return NextResponse.json({ contact, seo });
}

export async function PUT(req: NextRequest) {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  try {
    const body = await req.json();

    if (body.contact) {
      await setSiteContact({
        phone: body.contact.phone ?? "",
        email: body.contact.email ?? "",
        address: body.contact.address ?? "",
        whatsapp: body.contact.whatsapp ?? "",
      });
    } else if (
      body.phone !== undefined ||
      body.email !== undefined ||
      body.address !== undefined ||
      body.whatsapp !== undefined
    ) {
      // سازگاری با فرم قدیمی
      await setSiteContact({
        phone: body.phone ?? "",
        email: body.email ?? "",
        address: body.address ?? "",
        whatsapp: body.whatsapp ?? "",
      });
    }

    if (body.seo) {
      await setSeoSettings({
        title: body.seo.title,
        description: body.seo.description,
        keywords: body.seo.keywords,
        ogImage: body.seo.ogImage,
      });
    }

    const [contact, seo] = await Promise.all([getSiteContact(), getSeoSettings()]);
    return NextResponse.json({ success: true, contact, seo });
  } catch (e) {
    console.error(e);
    return NextResponse.json({ error: "خطا در ذخیره" }, { status: 500 });
  }
}
