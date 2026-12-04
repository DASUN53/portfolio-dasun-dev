"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { Archive, Check, Mail, Trash2 } from "lucide-react";
import {
  Button,
  Card,
  ConfirmDialog,
  StatusBadge,
  useToast,
} from "@/components/ui";
import {
  deleteMessageAction,
  updateMessageStatusAction,
} from "@/lib/actions/admin";
import { MessageStatus } from "@/generated/prisma/enums";
import { cn } from "@/lib/utils";

interface MessageRow {
  id: string;
  name: string;
  email: string;
  subject: string;
  body: string;
  status: MessageStatus;
  emailDelivered: boolean;
  emailError: string | null;
  createdAt: string;
}

export function MessagesManager({
  initialMessages,
}: {
  initialMessages: MessageRow[];
}) {
  const router = useRouter();
  const { toast } = useToast();
  const [filter, setFilter] = React.useState<"ALL" | MessageStatus>("ALL");
  const [selected, setSelected] = React.useState<MessageRow | null>(
    initialMessages[0] ?? null
  );
  const [deleteId, setDeleteId] = React.useState<string | null>(null);
  const [busy, setBusy] = React.useState(false);

  const visible = initialMessages.filter(
    (m) => filter === "ALL" || m.status === filter
  );

  const handleStatus = async (id: string, status: MessageStatus) => {
    setBusy(true);
    try {
      await updateMessageStatusAction(id, status);
      toast(`Marked as ${status.toLowerCase()}`, "success");
      router.refresh();
    } finally {
      setBusy(false);
    }
  };

  const handleDelete = async () => {
    if (!deleteId) return;
    setBusy(true);
    try {
      await deleteMessageAction(deleteId);
      if (selected?.id === deleteId) setSelected(null);
      setDeleteId(null);
      toast("Message deleted", "success");
      router.refresh();
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="flex flex-col gap-5">
      <div className="flex flex-wrap gap-2">
        {(["ALL", "UNREAD", "READ", "ARCHIVED"] as const).map((st) => (
          <button
            key={st}
            type="button"
            onClick={() => setFilter(st)}
            className={cn(
              "rounded-full border px-4 py-1.5 font-mono text-xs transition-colors cursor-pointer",
              filter === st
                ? "border-silver-btn bg-silver-btn text-[#090909]"
                : "border-border-strong bg-surface text-text-2 hover:text-text"
            )}
          >
            {st}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <Card className="p-0 overflow-hidden lg:col-span-5">
          {visible.length > 0 ? (
            <div className="divide-y divide-border max-h-[560px] overflow-y-auto thin-scrollbar">
              {visible.map((msg) => (
                <button
                  key={msg.id}
                  type="button"
                  onClick={() => setSelected(msg)}
                  className={cn(
                    "w-full px-5 py-4 text-left transition-colors cursor-pointer",
                    selected?.id === msg.id
                      ? "bg-elevated/80"
                      : "hover:bg-surface-2"
                  )}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-sm font-medium text-text">
                      {msg.name}
                    </span>
                    <StatusBadge status={msg.status} />
                  </div>
                  <p className="mt-1 truncate text-xs text-silver">
                    {msg.subject}
                  </p>
                  <p className="mt-1 font-mono text-[11px] text-text-2">
                    {new Date(msg.createdAt).toLocaleString()}
                  </p>
                </button>
              ))}
            </div>
          ) : (
            <div className="p-10 text-center text-sm text-text-2">
              No messages in this view.
            </div>
          )}
        </Card>

        <Card className="p-6 lg:col-span-7">
          {selected ? (
            <div className="flex flex-col gap-5">
              <div className="flex flex-wrap items-start justify-between gap-3 border-b border-border pb-4">
                <div>
                  <h2 className="text-lg font-semibold text-text">
                    {selected.subject}
                  </h2>
                  <p className="mt-1 text-xs text-text-2">
                    From <span className="text-text">{selected.name}</span> (
                    <span className="font-mono text-silver">
                      {selected.email}
                    </span>
                    )
                  </p>
                  {!selected.emailDelivered ? (
                    <p className="mt-1 font-mono text-[11px] text-silver">
                      Email notification not delivered:{" "}
                      {selected.emailError ?? "SMTP error"}
                    </p>
                  ) : null}
                </div>
                <StatusBadge status={selected.status} />
              </div>

              <pre className="whitespace-pre-wrap font-sans text-sm leading-relaxed text-text-2">
                {selected.body}
              </pre>

              <div className="flex flex-wrap items-center gap-2 border-t border-border pt-4">
                <a
                  href={`mailto:${selected.email}?subject=${encodeURIComponent(`Re: ${selected.subject}`)}`}
                  className="inline-flex h-9 items-center gap-1.5 rounded-full bg-silver-btn px-4 text-xs font-medium text-[#090909]"
                >
                  <Mail className="h-3.5 w-3.5" />
                  <span>Reply via email</span>
                </a>
                {selected.status !== MessageStatus.READ ? (
                  <Button
                    size="sm"
                    variant="outline"
                    disabled={busy}
                    onClick={() => handleStatus(selected.id, MessageStatus.READ)}
                  >
                    <Check className="h-3.5 w-3.5" />
                    <span>Mark read</span>
                  </Button>
                ) : (
                  <Button
                    size="sm"
                    variant="outline"
                    disabled={busy}
                    onClick={() =>
                      handleStatus(selected.id, MessageStatus.UNREAD)
                    }
                  >
                    <span>Mark unread</span>
                  </Button>
                )}
                <Button
                  size="sm"
                  variant="outline"
                  disabled={busy}
                  onClick={() =>
                    handleStatus(selected.id, MessageStatus.ARCHIVED)
                  }
                >
                  <Archive className="h-3.5 w-3.5" />
                  <span>Archive</span>
                </Button>
                <Button
                  size="sm"
                  variant="ghost"
                  disabled={busy}
                  onClick={() => setDeleteId(selected.id)}
                >
                  <Trash2 className="h-3.5 w-3.5" />
                  <span>Delete</span>
                </Button>
              </div>
            </div>
          ) : (
            <div className="py-16 text-center text-sm text-text-2">
              Select a message to read its contents.
            </div>
          )}
        </Card>
      </div>

      <ConfirmDialog
        open={Boolean(deleteId)}
        onClose={() => setDeleteId(null)}
        onConfirm={handleDelete}
        title="Delete contact message?"
        description="This permanently removes the message from PostgreSQL."
        confirmLabel="Delete"
        loading={busy}
      />
    </div>
  );
}
