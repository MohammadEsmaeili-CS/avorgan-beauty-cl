import { prisma } from "@/lib/prisma";

export const SETTING_KEYS = {
  contactPhone: "contact_phone",
  contactEmail: "contact_email",
  contactAddress: "contact_address",
  contactWhatsapp: "contact_whatsapp",
} as const;

export type SiteContact = {
  phone: string;
  email: string;
  address: string;
  whatsapp: string;
};

const defaults: SiteContact = {
  phone: "",
  email: "",
  address: "",
  whatsapp: "",
};

export async function getSiteContact(): Promise<SiteContact> {
  try {
    const rows = await prisma.setting.findMany({
      where: {
        key: {
          in: Object.values(SETTING_KEYS),
        },
      },
    });
    const map = Object.fromEntries(rows.map((r) => [r.key, r.value]));
    return {
      phone: map[SETTING_KEYS.contactPhone] || defaults.phone,
      email: map[SETTING_KEYS.contactEmail] || defaults.email,
      address: map[SETTING_KEYS.contactAddress] || defaults.address,
      whatsapp: map[SETTING_KEYS.contactWhatsapp] || defaults.whatsapp,
    };
  } catch {
    return defaults;
  }
}

export async function setSiteContact(data: Partial<SiteContact>) {
  const pairs: [string, string][] = [];
  if (data.phone !== undefined) pairs.push([SETTING_KEYS.contactPhone, data.phone]);
  if (data.email !== undefined) pairs.push([SETTING_KEYS.contactEmail, data.email]);
  if (data.address !== undefined) pairs.push([SETTING_KEYS.contactAddress, data.address]);
  if (data.whatsapp !== undefined) pairs.push([SETTING_KEYS.contactWhatsapp, data.whatsapp]);

  for (const [key, value] of pairs) {
    await prisma.setting.upsert({
      where: { key },
      create: { key, value },
      update: { value },
    });
  }
}
