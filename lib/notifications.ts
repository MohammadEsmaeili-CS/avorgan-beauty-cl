import { prisma } from "@/lib/prisma";

export async function notifyAdmin(input: {
  type: string;
  title: string;
  body?: string;
  href?: string;
}) {
  try {
    await prisma.notification.create({
      data: {
        forAdmin: true,
        userId: null,
        type: input.type,
        title: input.title,
        body: input.body || null,
        href: input.href || null,
      },
    });
  } catch (e) {
    console.error("notifyAdmin", e);
  }
}

export async function notifyUser(
  userId: string,
  input: { type: string; title: string; body?: string; href?: string }
) {
  try {
    await prisma.notification.create({
      data: {
        forAdmin: false,
        userId,
        type: input.type,
        title: input.title,
        body: input.body || null,
        href: input.href || null,
      },
    });
  } catch (e) {
    console.error("notifyUser", e);
  }
}
