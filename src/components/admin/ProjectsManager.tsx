"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { Pencil, Plus, Trash2 } from "lucide-react";
import { ImageUploadField } from "@/components/admin/ImageUploadField";
import {
  Button,
  Card,
  Chip,
  ConfirmDialog,
  FormField,
  Modal,
  SearchInput,
  StatusBadge,
  Textarea,
  TextInput,
  useToast,
} from "@/components/ui";
import {
  deleteProjectAction,
  saveProjectAction,
  toggleProjectStatusAction,
} from "@/lib/actions/admin";
import { slugify } from "@/lib/validation/common";
import { ContentStatus, ProjectCategory } from "@/generated/prisma/enums";

export interface AdminProjectRow {
  id: string;
  slug: string;
  title: string;
  summary: string;
  description: string;
  category: ProjectCategory;
  status: ContentStatus;
  featured: boolean;
  repoUrl: string | null;
  liveUrl: string | null;
  coverMediaId: string | null;
  coverUrl: string | null;
  sortOrder: number;
  techs: string[];
  updatedAt: string;
}

export function ProjectsManager({ items }: { items: AdminProjectRow[] }) {
  const router = useRouter();
  const { toast } = useToast();
  const [search, setSearch] = React.useState("");
  const [statusFilter, setStatusFilter] = React.useState<"ALL" | ContentStatus>("ALL");
  const [modalOpen, setModalOpen] = React.useState(false);
  const [editing, setEditing] = React.useState<AdminProjectRow | null>(null);
  const [deleteId, setDeleteId] = React.useState<string | null>(null);
  const [busy, setBusy] = React.useState(false);

  // Form state
  const [title, setTitle] = React.useState("");
  const [slug, setSlug] = React.useState("");
  const [summary, setSummary] = React.useState("");
  const [description, setDescription] = React.useState("");
  const [category, setCategory] = React.useState<ProjectCategory>(
    ProjectCategory.FULLSTACK
  );
  const [status, setStatus] = React.useState<ContentStatus>(ContentStatus.DRAFT);
  const [featured, setFeatured] = React.useState(false);
  const [repoUrl, setRepoUrl] = React.useState("");
  const [liveUrl, setLiveUrl] = React.useState("");
  const [techsInput, setTechsInput] = React.useState("");
  const [coverMediaId, setCoverMediaId] = React.useState<string | null>(null);
  const [coverUrl, setCoverUrl] = React.useState<string | null>(null);

  const filtered = items.filter((item) => {
    if (statusFilter !== "ALL" && item.status !== statusFilter) return false;
    const q = search.trim().toLowerCase();
    if (!q) return true;
    return (
      item.title.toLowerCase().includes(q) ||
      item.slug.toLowerCase().includes(q)
    );
  });

  const openNew = () => {
    setEditing(null);
    setTitle("");
    setSlug("");
    setSummary("");
    setDescription("## Overview\n\n");
    setCategory(ProjectCategory.FULLSTACK);
    setStatus(ContentStatus.DRAFT);
    setFeatured(false);
    setRepoUrl("");
    setLiveUrl("");
    setTechsInput("Next.js, TypeScript, PostgreSQL");
    setCoverMediaId(null);
    setCoverUrl(null);
    setModalOpen(true);
  };

  const openEdit = (item: AdminProjectRow) => {
    setEditing(item);
    setTitle(item.title);
    setSlug(item.slug);
    setSummary(item.summary);
    setDescription(item.description);
    setCategory(item.category);
    setStatus(item.status);
    setFeatured(item.featured);
    setRepoUrl(item.repoUrl ?? "");
    setLiveUrl(item.liveUrl ?? "");
    setTechsInput(item.techs.join(", "));
    setCoverMediaId(item.coverMediaId);
    setCoverUrl(item.coverUrl);
    setModalOpen(true);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    try {
      const techs = techsInput
        .split(",")
        .map((t) => t.trim())
        .filter(Boolean);

      const res = await saveProjectAction(editing?.id ?? null, {
        title,
        slug: slug || slugify(title),
        summary,
        description,
        category,
        status,
        featured,
        repoUrl,
        liveUrl,
        coverMediaId,
        sortOrder: editing?.sortOrder ?? items.length + 1,
        techs,
      });

      if (!res.ok) {
        toast(res.error.message, "error");
        return;
      }
      toast("Project saved", "success");
      setModalOpen(false);
      router.refresh();
    } finally {
      setBusy(false);
    }
  };

  const handleToggleStatus = async (item: AdminProjectRow) => {
    const next =
      item.status === ContentStatus.PUBLISHED
        ? ContentStatus.DRAFT
        : ContentStatus.PUBLISHED;
    await toggleProjectStatusAction(item.id, next);
    toast(next === ContentStatus.PUBLISHED ? "Published" : "Moved to draft", "success");
    router.refresh();
  };

  const handleDelete = async () => {
    if (!deleteId) return;
    setBusy(true);
    try {
      await deleteProjectAction(deleteId);
      setDeleteId(null);
      toast("Project deleted", "success");
      router.refresh();
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="flex flex-col gap-5">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-wrap items-center gap-2">
          <SearchInput
            value={search}
            onChange={setSearch}
            placeholder="Search projects..."
            className="w-60"
          />
          <select
            value={statusFilter}
            onChange={(e) =>
              setStatusFilter(e.target.value as "ALL" | ContentStatus)
            }
            className="h-10 rounded-full border border-border-strong bg-surface-2 px-4 text-xs text-text focus:border-silver focus:outline-none"
          >
            <option value="ALL">All statuses</option>
            <option value="PUBLISHED">Published</option>
            <option value="DRAFT">Draft</option>
          </select>
        </div>

        <Button size="sm" onClick={openNew}>
          <Plus className="h-3.5 w-3.5" />
          <span>New project</span>
        </Button>
      </div>

      <Card className="p-0 overflow-hidden">
        {filtered.length > 0 ? (
          <div className="divide-y divide-border overflow-x-auto">
            {filtered.map((item) => (
              <div
                key={item.id}
                className="grid grid-cols-[2fr_1fr_1fr_auto] items-center gap-4 px-6 py-4 text-sm min-w-[600px]"
              >
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <span className="truncate font-medium text-text">
                      {item.title}
                    </span>
                    {item.featured ? <Chip subtle>Featured</Chip> : null}
                  </div>
                  <p className="mt-0.5 truncate text-xs text-text-2">
                    {item.summary}
                  </p>
                </div>
                <span className="font-mono text-xs text-text-2">
                  {item.category}
                </span>
                <div>
                  <button
                    type="button"
                    onClick={() => handleToggleStatus(item)}
                    className="cursor-pointer"
                    title="Click to toggle Published/Draft"
                  >
                    <StatusBadge status={item.status} />
                  </button>
                </div>
                <div className="flex items-center gap-2">
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => openEdit(item)}
                  >
                    <Pencil className="h-3.5 w-3.5" />
                    <span>Edit</span>
                  </Button>
                  <Button
                    size="sm"
                    variant="ghost"
                    onClick={() => setDeleteId(item.id)}
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </Button>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="p-10 text-center text-sm text-text-2">
            No projects found.
          </div>
        )}
      </Card>

      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editing ? "Edit Project" : "New Project"}
        className="max-w-2xl"
      >
        <form onSubmit={handleSave} className="flex flex-col gap-4">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <FormField id="proj-title" label="Title" required>
              <TextInput
                id="proj-title"
                value={title}
                onChange={(e) => {
                  setTitle(e.target.value);
                  if (!editing) setSlug(slugify(e.target.value));
                }}
                required
              />
            </FormField>
            <FormField id="proj-slug" label="Slug" required>
              <TextInput
                id="proj-slug"
                value={slug}
                onChange={(e) => setSlug(e.target.value)}
                required
              />
            </FormField>
          </div>

          <FormField id="proj-summary" label="Short summary" required>
            <TextInput
              id="proj-summary"
              value={summary}
              onChange={(e) => setSummary(e.target.value)}
              required
            />
          </FormField>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <FormField id="proj-cat" label="Category">
              <select
                id="proj-cat"
                value={category}
                onChange={(e) =>
                  setCategory(e.target.value as ProjectCategory)
                }
                className="h-10 w-full rounded-lg border border-border-strong bg-surface-2 px-3 text-sm text-text"
              >
                {Object.values(ProjectCategory).map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </FormField>
            <FormField id="proj-status" label="Status">
              <select
                id="proj-status"
                value={status}
                onChange={(e) => setStatus(e.target.value as ContentStatus)}
                className="h-10 w-full rounded-lg border border-border-strong bg-surface-2 px-3 text-sm text-text"
              >
                <option value="DRAFT">DRAFT</option>
                <option value="PUBLISHED">PUBLISHED</option>
              </select>
            </FormField>
          </div>

          <label className="flex items-center gap-2 text-xs text-text-2 cursor-pointer">
            <input
              type="checkbox"
              checked={featured}
              onChange={(e) => setFeatured(e.target.checked)}
              className="accent-silver"
            />
            <span>Feature on Home page</span>
          </label>

          <FormField
            id="proj-techs"
            label="Technologies (comma-separated)"
          >
            <TextInput
              id="proj-techs"
              value={techsInput}
              onChange={(e) => setTechsInput(e.target.value)}
              placeholder="Next.js, TypeScript, PostgreSQL, Docker"
            />
          </FormField>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <FormField id="proj-repo" label="GitHub URL">
              <TextInput
                id="proj-repo"
                type="url"
                value={repoUrl}
                onChange={(e) => setRepoUrl(e.target.value)}
                placeholder="https://github.com/..."
              />
            </FormField>
            <FormField id="proj-live" label="Live Demo URL">
              <TextInput
                id="proj-live"
                type="url"
                value={liveUrl}
                onChange={(e) => setLiveUrl(e.target.value)}
                placeholder="https://..."
              />
            </FormField>
          </div>

          <ImageUploadField
            label="Cover Preview Image"
            valueUrl={coverUrl}
            onUploaded={(m) => {
              setCoverMediaId(m.id);
              setCoverUrl(m.url);
            }}
            onClear={() => {
              setCoverMediaId(null);
              setCoverUrl(null);
            }}
          />

          <FormField id="proj-desc" label="Markdown description" required>
            <Textarea
              id="proj-desc"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="min-h-[160px] font-mono text-xs"
              required
            />
          </FormField>

          <div className="flex justify-end gap-2 pt-2">
            <Button
              variant="outline"
              size="sm"
              onClick={() => setModalOpen(false)}
            >
              Cancel
            </Button>
            <Button type="submit" variant="primary" size="sm" loading={busy}>
              Save project
            </Button>
          </div>
        </form>
      </Modal>

      <ConfirmDialog
        open={Boolean(deleteId)}
        onClose={() => setDeleteId(null)}
        onConfirm={handleDelete}
        title="Delete project?"
        description="This permanently deletes the project and updates the public portfolio."
        confirmLabel="Delete"
        loading={busy}
      />
    </div>
  );
}
