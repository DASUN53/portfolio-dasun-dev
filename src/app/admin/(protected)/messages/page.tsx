import { MessagesManager } from "@/components/admin/MessagesManager";

export const instant = false;
import { listContactMessages } from "@/lib/repositories/messages";

export default async function AdminMessagesPage() {
  const { items } = await listContactMessages({ pageSize: 50 });

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight text-text">
          Messages
        </h1>
        <p className="mt-1 text-sm text-text-2">
          Inquiries submitted through the portfolio contact form.
        </p>
      </div>
      <MessagesManager
        initialMessages={items.map((m) => ({
          ...m,
          createdAt: m.createdAt.toISOString(),
        }))}
      />
    </div>
  );
}
