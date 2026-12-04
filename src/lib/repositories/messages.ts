import { db } from "@/lib/db";
import { MessageStatus, type Prisma } from "@/generated/prisma/client";

export async function createContactMessage(
  data: Prisma.ContactMessageCreateInput
) {
  return db.contactMessage.create({ data });
}

export async function updateMessageDeliveryStatus(
  id: string,
  delivered: boolean,
  error?: string
) {
  return db.contactMessage.update({
    where: { id },
    data: {
      emailDelivered: delivered,
      emailError: error ?? null,
    },
  });
}

export async function listContactMessages(params: {
  page?: number;
  pageSize?: number;
  status?: MessageStatus;
}) {
  const page = Math.max(1, params.page ?? 1);
  const pageSize = Math.min(50, Math.max(1, params.pageSize ?? 20));
  const where: Prisma.ContactMessageWhereInput = {};
  if (params.status) where.status = params.status;

  const [items, total, unreadCount] = await Promise.all([
    db.contactMessage.findMany({
      where,
      orderBy: { createdAt: "desc" },
      skip: (page - 1) * pageSize,
      take: pageSize,
    }),
    db.contactMessage.count({ where }),
    db.contactMessage.count({ where: { status: MessageStatus.UNREAD } }),
  ]);

  return { items, total, unreadCount, page, pageSize };
}
