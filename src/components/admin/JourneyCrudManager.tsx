"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { Pencil, Plus, Trash2 } from "lucide-react";
import { ImageUploadField } from "@/components/admin/ImageUploadField";
import {
  Button,
  Card,
  ConfirmDialog,
  FormField,
  Modal,
  StatusBadge,
  Textarea,
  TextInput,
  useToast,
} from "@/components/ui";
import {
  deleteAchievementAction,
  deleteCertificationAction,
  deleteVolunteeringAction,
  deleteWorkshopAction,
  saveAchievementAction,
  saveCertificationAction,
  saveVolunteeringAction,
  saveWorkshopAction,
} from "@/lib/actions/admin";
import { slugify } from "@/lib/validation/common";
import { ContentStatus } from "@/generated/prisma/enums";

export type JourneyKind =
  | "achievement"
  | "certification"
  | "workshop"
  | "volunteering";

export interface JourneyAdminRow {
  id: string;
  slug: string;
  title: string;
  organization: string;
  date: string;
  status: ContentStatus;
  description?: string;
  awardDetails?: string | null;
  credentialUrl?: string | null;
  location?: string;
  topics?: string[];
  role?: string;
  imageMediaId?: string | null;
  imageUrl?: string | null;
}

export function JourneyCrudManager({
  kind,
  items,
}: {
  kind: JourneyKind;
  items: JourneyAdminRow[];
}) {
  const router = useRouter();
  const { toast } = useToast();
  const [modalOpen, setModalOpen] = React.useState(false);
  const [editing, setEditing] = React.useState<JourneyAdminRow | null>(null);
  const [deleteId, setDeleteId] = React.useState<string | null>(null);
  const [busy, setBusy] = React.useState(false);

  const [title, setTitle] = React.useState("");
  const [slug, setSlug] = React.useState("");
  const [org, setOrg] = React.useState("");
  const [date, setDate] = React.useState("");
  const [status, setStatus] = React.useState<ContentStatus>(ContentStatus.DRAFT);
  const [description, setDescription] = React.useState("");
  const [extra, setExtra] = React.useState(""); // awardDetails / credentialUrl / location / role
  const [topicsInput, setTopicsInput] = React.useState("");
  const [imageMediaId, setImageMediaId] = React.useState<string | null>(null);
  const [imageUrl, setImageUrl] = React.useState<string | null>(null);

  const openNew = () => {
    setEditing(null);
    setTitle("");
    setSlug("");
    setOrg("");
    setDate(new Date().toISOString().slice(0, 10));
    setStatus(ContentStatus.PUBLISHED);
    setDescription("");
    setExtra("");
    setTopicsInput("");
    setImageMediaId(null);
    setImageUrl(null);
    setModalOpen(true);
  };

  const openEdit = (row: JourneyAdminRow) => {
    setEditing(row);
    setTitle(row.title);
    setSlug(row.slug);
    setOrg(row.organization);
    setDate(row.date.slice(0, 10));
    setStatus(row.status);
    setDescription(row.description ?? "");
    setExtra(
      kind === "achievement"
        ? row.awardDetails ?? ""
        : kind === "certification"
          ? row.credentialUrl ?? ""
          : kind === "workshop"
            ? row.location ?? ""
            : row.role ?? ""
    );
    setTopicsInput((row.topics ?? []).join(", "));
    setImageMediaId(row.imageMediaId ?? null);
    setImageUrl(row.imageUrl ?? null);
    setModalOpen(true);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    try {
      const resolvedSlug = slug || slugify(title);
      let res;

      if (kind === "achievement") {
        res = await saveAchievementAction(editing?.id ?? null, {
          slug: resolvedSlug,
          title,
          organization: org,
          date,
          description,
          awardDetails: extra,
          imageMediaId,
          status,
        });
      } else if (kind === "certification") {
        res = await saveCertificationAction(editing?.id ?? null, {
          slug: resolvedSlug,
          name: title,
          issuer: org,
          issueDate: date,
          credentialUrl: extra,
          imageMediaId,
          status,
        });
      } else if (kind === "workshop") {
        res = await saveWorkshopAction(editing?.id ?? null, {
          slug: resolvedSlug,
          name: title,
          organizer: org,
          date,
          location: extra || "Sri Lanka",
          topics: topicsInput
            .split(",")
            .map((t) => t.trim())
            .filter(Boolean),
          status,
        });
      } else {
        res = await saveVolunteeringAction(editing?.id ?? null, {
          slug: resolvedSlug,
          activity: title,
          organization: org,
          role: extra || "Volunteer",
          date,
          description,
          status,
        });
      }

      if (!res.ok) {
        toast(res.error.message, "error");
        return;
      }
      toast("Saved successfully", "success");
      setModalOpen(false);
      router.refresh();
    } finally {
      setBusy(false);
    }
  };

  const handleDelete = async () => {
    if (!deleteId) return;
    setBusy(true);
    try {
      if (kind === "achievement") await deleteAchievementAction(deleteId);
      else if (kind === "certification") await deleteCertificationAction(deleteId);
      else if (kind === "workshop") await deleteWorkshopAction(deleteId);
      else await deleteVolunteeringAction(deleteId);
      setDeleteId(null);
      toast("Deleted", "success");
      router.refresh();
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="flex flex-col gap-5">
      <div className="flex justify-end">
        <Button size="sm" onClick={openNew}>
          <Plus className="h-3.5 w-3.5" />
          <span>Add {kind}</span>
        </Button>
      </div>

      <Card className="p-0 overflow-hidden">
        {items.length > 0 ? (
          <div className="divide-y divide-border overflow-x-auto">
            {items.map((row) => (
              <div
                key={row.id}
                className="grid grid-cols-[2fr_1.2fr_1fr_1fr_auto] items-center gap-4 px-6 py-4 text-sm min-w-[560px]"
              >
                <span className="truncate font-medium text-text">
                  {row.title}
                </span>
                <span className="truncate text-xs text-text-2">
                  {row.organization}
                </span>
                <span className="font-mono text-xs text-text-2">
                  {row.date.slice(0, 10)}
                </span>
                <div>
                  <StatusBadge status={row.status} />
                </div>
                <div className="flex items-center gap-2">
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => openEdit(row)}
                  >
                    <Pencil className="h-3.5 w-3.5" />
                    <span>Edit</span>
                  </Button>
                  <Button
                    size="sm"
                    variant="ghost"
                    onClick={() => setDeleteId(row.id)}
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </Button>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="p-10 text-center text-sm text-text-2">
            No {kind} entries yet.
          </div>
        )}
      </Card>

      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={`${editing ? "Edit" : "New"} ${kind}`}
      >
        <form onSubmit={handleSave} className="flex flex-col gap-4">
          <FormField
            id="j-title"
            label={kind === "volunteering" ? "Activity" : "Title / Name"}
            required
          >
            <TextInput
              id="j-title"
              value={title}
              onChange={(e) => {
                setTitle(e.target.value);
                if (!editing) setSlug(slugify(e.target.value));
              }}
              required
            />
          </FormField>

          <FormField id="j-slug" label="Slug" required>
            <TextInput
              id="j-slug"
              value={slug}
              onChange={(e) => setSlug(e.target.value)}
              required
            />
          </FormField>

          <FormField
            id="j-org"
            label={
              kind === "certification"
                ? "Issuer"
                : kind === "workshop"
                  ? "Organizer"
                  : "Organization"
            }
            required
          >
            <TextInput
              id="j-org"
              value={org}
              onChange={(e) => setOrg(e.target.value)}
              required
            />
          </FormField>

          <div className="grid grid-cols-2 gap-3">
            <FormField id="j-date" label="Date" required>
              <TextInput
                id="j-date"
                type="date"
                value={date}
                onChange={(e) => setDate(e.target.value)}
                required
              />
            </FormField>
            <FormField id="j-status" label="Status">
              <select
                id="j-status"
                value={status}
                onChange={(e) => setStatus(e.target.value as ContentStatus)}
                className="h-10 w-full rounded-lg border border-border-strong bg-surface-2 px-3 text-sm text-text"
              >
                <option value="DRAFT">DRAFT</option>
                <option value="PUBLISHED">PUBLISHED</option>
              </select>
            </FormField>
          </div>

          <FormField
            id="j-extra"
            label={
              kind === "achievement"
                ? "Award / Recognition"
                : kind === "certification"
                  ? "Verify Credential URL"
                  : kind === "workshop"
                    ? "Location"
                    : "Role"
            }
          >
            <TextInput
              id="j-extra"
              value={extra}
              onChange={(e) => setExtra(e.target.value)}
            />
          </FormField>

          {kind === "workshop" ? (
            <FormField id="j-topics" label="Topics (comma-separated)">
              <TextInput
                id="j-topics"
                value={topicsInput}
                onChange={(e) => setTopicsInput(e.target.value)}
                placeholder="Docker, CI/CD, Kubernetes"
              />
            </FormField>
          ) : null}

          {kind === "achievement" || kind === "volunteering" ? (
            <FormField id="j-desc" label="Description" required>
              <Textarea
                id="j-desc"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                required
              />
            </FormField>
          ) : null}

          {kind === "achievement" || kind === "certification" ? (
            <ImageUploadField
              label="Certificate / Award Image"
              valueUrl={imageUrl}
              onUploaded={(m) => {
                setImageMediaId(m.id);
                setImageUrl(m.url);
              }}
              onClear={() => {
                setImageMediaId(null);
                setImageUrl(null);
              }}
            />
          ) : null}

          <div className="flex justify-end gap-2 pt-2">
            <Button
              variant="outline"
              size="sm"
              onClick={() => setModalOpen(false)}
            >
              Cancel
            </Button>
            <Button type="submit" variant="primary" size="sm" loading={busy}>
              Save
            </Button>
          </div>
        </form>
      </Modal>

      <ConfirmDialog
        open={Boolean(deleteId)}
        onClose={() => setDeleteId(null)}
        onConfirm={handleDelete}
        title={`Delete ${kind}?`}
        description="This permanently removes the record from PostgreSQL."
        confirmLabel="Delete"
        loading={busy}
      />
    </div>
  );
}
