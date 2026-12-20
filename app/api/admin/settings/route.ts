import { NextRequest, NextResponse } from "next/server";
import { isAdminAuthenticated } from "@/lib/admin-auth";
import { getSiteContact, setSiteContact } from "@/lib/settings";

export async function GET() {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const contact = await getSiteContact();
  return NextResponse.json({ contact });
}

export async function PUT(req: NextRequest) {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  try {
    const body = await req.json();
    await setSiteContact({
      phone: body.phone ?? "",
      email: body.email ?? "",
      address: body.address ?? "",
      whatsapp: body.whatsapp ?? "",
    });
    const contact = await getSiteContact();
    return NextResponse.json({ success: true, contact });
  } catch (e) {
    console.error(e);
    return NextResponse.json({ error: "خطا در ذخیره" }, { status: 500 });
  }
}
