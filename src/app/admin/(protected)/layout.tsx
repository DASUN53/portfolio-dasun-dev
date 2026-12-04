import * as React from "react";

export const instant = false;
import { redirect } from "next/navigation";
import { AdminShell } from "@/components/admin/AdminShell";
import { ToastProvider } from "@/components/ui";
import { MessageStatus } from "@/generated/prisma/client";
import { getSession } from "@/lib/auth/session";
import { db } from "@/lib/db";

export default async function AdminProtectedLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await getSession();
  if (!session) {
    redirect("/admin/login");
  }

  let unreadCount = 0;
  try {
    unreadCount = await db.contactMessage.count({
      where: { status: MessageStatus.UNREAD },
    });
  } catch {
    unreadCount = 0;
  }

  return (
    <ToastProvider>
      <AdminShell adminName={session.name} unreadCount={unreadCount}>
        {children}
      </AdminShell>
    </ToastProvider>
  );
}
