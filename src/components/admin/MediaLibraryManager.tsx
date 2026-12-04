"use client";

import * as React from "react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { Trash2 } from "lucide-react";
import { ImageUploadField } from "@/components/admin/ImageUploadField";
import {
  Button,
  Card,
  ConfirmDialog,
  SearchInput,
  TextInput,
  useToast,
} from "@/components/ui";
import { deleteMediaAction, updateMediaAltAction } from "@/lib/actions/admin";

interface MediaRow {
  id: string;
  storageKey: string;
  url: string;
  mimeType: string;
  sizeBytes: number;
  alt: string | null;
  usageCount: number;
}

export function MediaLibraryManager({ items }: { items: MediaRow[] }) {
  const router = useRouter();
  const { toast } = useToast();
  const [search, setSearch] = React.useState("");
  const [alts, setAlts] = React.useState<Record<string, string>>({});
  const [deleteId, setDeleteId] = React.useState<string | null>(null);
  const [busy, setBusy] = React.useState(false);

  const filtered = items.filter((item) => {
    const q = search.trim().toLowerCase();
    if (!q) return true;
    return (
      item.storageKey.toLowerCase().includes(q) ||
      (item.alt ?? "").toLowerCase().includes(q)
    );
  });

  const handleSaveAlt = async (id: string) => {
    const alt = alts[id] ?? "";
    const res = await updateMediaAltAction(id, alt);
    if (res.ok) {
      toast("Alt text updated", "success");
      router.refresh();
    }
  };

  const handleDelete = async () => {
    if (!deleteId) return;
    setBusy(true);
    try {
      const res = await deleteMediaAction(deleteId);
      if (!res.ok) {
        toast(res.error.message, "error");
        setDeleteId(null);
        return;
      }
      toast("File deleted", "success");
      setDeleteId(null);
      router.refresh();
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="flex flex-col gap-6">
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <Card className="p-5">
          <ImageUploadField
            label="Upload new image or PDF"
            accept="image/jpeg,image/png,image/webp,image/avif,application/pdf"
            onUploaded={() => {
              toast("Uploaded to media library", "success");
              router.refresh();
            }}
          />
        </Card>

        <div className="lg:col-span-2 flex flex-col gap-4">
          <SearchInput
            value={search}
            onChange={setSearch}
            placeholder="Filter media by key or alt text..."
          />

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            {filtered.map((item) => (
              <Card key={item.id} className="flex flex-col gap-3 p-4">
                <div className="relative aspect-[16/10] w-full overflow-hidden rounded-lg border border-border bg-surface-2">
                  {item.mimeType === "application/pdf" ? (
                    <div className="flex h-full items-center justify-center font-mono text-xs text-silver">
                      PDF · {Math.round(item.sizeBytes / 1024)} KB
                    </div>
                  ) : (
                    <Image
                      src={item.url}
                      alt={item.alt ?? item.storageKey}
                      fill
                      sizes="360px"
                      className="object-cover"
                    />
                  )}
                </div>

                <div className="flex items-center justify-between font-mono text-[11px] text-text-2">
                  <span className="truncate">{item.storageKey}</span>
                  <span>Used: {item.usageCount}</span>
                </div>

                <div className="flex items-center gap-2">
                  <TextInput
                    value={alts[item.id] ?? item.alt ?? ""}
                    onChange={(e) =>
                      setAlts((prev) => ({ ...prev, [item.id]: e.target.value }))
                    }
                    placeholder="Alt text..."
                    className="h-8 text-xs"
                  />
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => handleSaveAlt(item.id)}
                  >
                    Save
                  </Button>
                  <Button
                    size="sm"
                    variant="ghost"
                    disabled={item.usageCount > 0}
                    title={
                      item.usageCount > 0
                        ? "In use by content"
                        : "Delete file"
                    }
                    onClick={() => setDeleteId(item.id)}
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </Button>
                </div>
              </Card>
            ))}
          </div>
        </div>
      </div>

      <ConfirmDialog
        open={Boolean(deleteId)}
        onClose={() => setDeleteId(null)}
        onConfirm={handleDelete}
        title="Delete media file?"
        description="This removes the file from storage and PostgreSQL."
        confirmLabel="Delete"
        loading={busy}
      />
    </div>
  );
}
