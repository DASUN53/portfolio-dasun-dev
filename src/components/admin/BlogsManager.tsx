"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { Eye, Pencil, Plus, Trash2 } from "lucide-react";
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
import { MarkdownContent } from "@/components/ui/MarkdownContent";
import {
  createBlogCategoryAction,
  deleteBlogPostAction,
  saveBlogPostAction,
} from "@/lib/actions/admin";
import { slugify } from "@/lib/validation/common";
import { ContentStatus } from "@/generated/prisma/enums";

export interface AdminBlogRow {
  id: string;
  slug: string;
  title: string;
  excerpt: string;
  content: string;
  categoryId: string;
  categoryName: string;
  coverMediaId: string | null;
  coverUrl: string | null;
  status: ContentStatus;
  featured: boolean;
  readingMinutes: number;
  seoTitle: string | null;
  seoDescription: string | null;
  tags: string[];
  updatedAt: string;
}

export function BlogsManager({
  posts,
  categories: initialCategories,
}: {
  posts: AdminBlogRow[];
  categories: Array<{ id: string; name: string; slug: string }>;
}) {
  const router = useRouter();
  const { toast } = useToast();
  const [categories, setCategories] = React.useState(initialCategories);
  const [search, setSearch] = React.useState("");
  const [statusFilter, setStatusFilter] = React.useState<"ALL" | ContentStatus>(
    "ALL"
  );
  const [editorOpen, setEditorOpen] = React.useState(false);
  const [editing, setEditing] = React.useState<AdminBlogRow | null>(null);
  const [deleteId, setDeleteId] = React.useState<string | null>(null);
  const [previewMode, setPreviewMode] = React.useState(false);
  const [busy, setBusy] = React.useState(false);

  // Editor fields
  const [title, setTitle] = React.useState("");
  const [slug, setSlug] = React.useState("");
  const [excerpt, setExcerpt] = React.useState("");
  const [content, setContent] = React.useState("");
  const [categoryId, setCategoryId] = React.useState(
    initialCategories[0]?.id ?? ""
  );
  const [newCatName, setNewCatName] = React.useState("");
  const [status, setStatus] = React.useState<ContentStatus>(ContentStatus.DRAFT);
  const [featured, setFeatured] = React.useState(false);
  const [tagsInput, setTagsInput] = React.useState("");
  const [coverMediaId, setCoverMediaId] = React.useState<string | null>(null);
  const [coverUrl, setCoverUrl] = React.useState<string | null>(null);
  const [seoTitle, setSeoTitle] = React.useState("");
  const [seoDescription, setSeoDescription] = React.useState("");
  const [autosaveNote, setAutosaveNote] = React.useState<string | null>(null);

  const filtered = posts.filter((p) => {
    if (statusFilter !== "ALL" && p.status !== statusFilter) return false;
    const q = search.trim().toLowerCase();
    if (!q) return true;
    return (
      p.title.toLowerCase().includes(q) ||
      p.categoryName.toLowerCase().includes(q)
    );
  });

  const openNew = () => {
    setEditing(null);
    setTitle("");
    setSlug("");
    setExcerpt("");
    setContent("## Introduction\n\nWrite your article here...");
    setCategoryId(categories[0]?.id ?? "");
    setStatus(ContentStatus.DRAFT);
    setFeatured(false);
    setTagsInput("DevOps, Docker");
    setCoverMediaId(null);
    setCoverUrl(null);
    setSeoTitle("");
    setSeoDescription("");
    setPreviewMode(false);
    setAutosaveNote(null);
    setEditorOpen(true);
  };

  const openEdit = (post: AdminBlogRow) => {
    setEditing(post);
    setTitle(post.title);
    setSlug(post.slug);
    setExcerpt(post.excerpt);
    setContent(post.content);
    setCategoryId(post.categoryId);
    setStatus(post.status);
    setFeatured(post.featured);
    setTagsInput(post.tags.join(", "));
    setCoverMediaId(post.coverMediaId);
    setCoverUrl(post.coverUrl);
    setSeoTitle(post.seoTitle ?? "");
    setSeoDescription(post.seoDescription ?? "");
    setPreviewMode(false);
    setAutosaveNote(null);
    setEditorOpen(true);
  };

  const savePost = React.useCallback(
    async (overrideStatus?: ContentStatus, silent = false) => {
      if (!title.trim() || !categoryId) return;
      if (!silent) setBusy(true);
      try {
        const res = await saveBlogPostAction(editing?.id ?? null, {
          title,
          slug: slug || slugify(title),
          excerpt,
          content,
          categoryId,
          coverMediaId,
          status: overrideStatus ?? status,
          featured,
          seoTitle,
          seoDescription,
          tags: tagsInput
            .split(",")
            .map((t) => t.trim())
            .filter(Boolean),
        });

        if (!res.ok) {
          if (!silent) toast(res.error.message, "error");
          return;
        }

        if (silent) {
          setAutosaveNote(
            `Draft autosaved at ${new Date().toLocaleTimeString()}`
          );
        } else {
          toast("Article saved", "success");
          setEditorOpen(false);
          router.refresh();
        }
      } finally {
        if (!silent) setBusy(false);
      }
    },
    [
      title,
      slug,
      excerpt,
      content,
      categoryId,
      coverMediaId,
      status,
      featured,
      seoTitle,
      seoDescription,
      tagsInput,
      editing,
      toast,
      router,
    ]
  );

  // 20-second autosave when editing an existing draft
  React.useEffect(() => {
    if (!editorOpen || !editing || status !== ContentStatus.DRAFT) return;
    const timer = window.setInterval(() => {
      void savePost(ContentStatus.DRAFT, true);
    }, 20000);
    return () => window.clearInterval(timer);
  }, [editorOpen, editing, status, savePost]);

  const insertMarkdown = (snippet: string) => {
    setContent((prev) => `${prev}\n${snippet}`);
  };

  const handleCreateCategory = async () => {
    if (!newCatName.trim()) return;
    const res = await createBlogCategoryAction(newCatName);
    if (res.ok) {
      setCategories((prev) => [...prev, res.data]);
      setCategoryId(res.data.id);
      setNewCatName("");
      toast("Category added", "success");
    }
  };

  const handleDelete = async () => {
    if (!deleteId) return;
    setBusy(true);
    try {
      await deleteBlogPostAction(deleteId);
      setDeleteId(null);
      toast("Article deleted", "success");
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
            placeholder="Search articles..."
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
          <span>New article</span>
        </Button>
      </div>

      <Card className="p-0 overflow-hidden">
        {filtered.length > 0 ? (
          <div className="divide-y divide-border overflow-x-auto">
            {filtered.map((post) => (
              <div
                key={post.id}
                className="grid grid-cols-[2fr_1fr_1fr_1fr_auto] items-center gap-4 px-6 py-4 text-sm min-w-[620px]"
              >
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <span className="truncate font-medium text-text">
                      {post.title}
                    </span>
                    {post.featured ? <Chip subtle>Featured</Chip> : null}
                  </div>
                  <p className="mt-0.5 truncate text-xs text-text-2">
                    {post.excerpt}
                  </p>
                </div>
                <span className="font-mono text-xs text-text-2">
                  {post.categoryName}
                </span>
                <span className="font-mono text-xs text-text-2">
                  {post.readingMinutes} min
                </span>
                <div>
                  <StatusBadge status={post.status} />
                </div>
                <div className="flex items-center gap-2">
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => openEdit(post)}
                  >
                    <Pencil className="h-3.5 w-3.5" />
                    <span>Edit</span>
                  </Button>
                  <Button
                    size="sm"
                    variant="ghost"
                    onClick={() => setDeleteId(post.id)}
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </Button>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="p-10 text-center text-sm text-text-2">
            No articles found.
          </div>
        )}
      </Card>

      <Modal
        open={editorOpen}
        onClose={() => setEditorOpen(false)}
        title={editing ? "Edit Article" : "New Article"}
        className="max-w-4xl"
      >
        <div className="flex flex-col gap-4">
          {autosaveNote ? (
            <p className="font-mono text-[11px] text-silver">{autosaveNote}</p>
          ) : null}

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <FormField id="b-title" label="Title" required>
              <TextInput
                id="b-title"
                value={title}
                onChange={(e) => {
                  setTitle(e.target.value);
                  if (!editing) setSlug(slugify(e.target.value));
                }}
                required
              />
            </FormField>
            <FormField id="b-slug" label="Slug" required>
              <TextInput
                id="b-slug"
                value={slug}
                onChange={(e) => setSlug(e.target.value)}
                required
              />
            </FormField>
          </div>

          <FormField id="b-excerpt" label="Excerpt" required>
            <TextInput
              id="b-excerpt"
              value={excerpt}
              onChange={(e) => setExcerpt(e.target.value)}
              required
            />
          </FormField>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="flex flex-col gap-2">
              <FormField id="b-cat" label="Category">
                <select
                  id="b-cat"
                  value={categoryId}
                  onChange={(e) => setCategoryId(e.target.value)}
                  className="h-10 w-full rounded-lg border border-border-strong bg-surface-2 px-3 text-sm text-text"
                >
                  {categories.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.name}
                    </option>
                  ))}
                </select>
              </FormField>
              <div className="flex gap-2">
                <TextInput
                  value={newCatName}
                  onChange={(e) => setNewCatName(e.target.value)}
                  placeholder="New category..."
                  className="h-8 text-xs"
                />
                <Button
                  size="sm"
                  variant="outline"
                  onClick={handleCreateCategory}
                >
                  Add
                </Button>
              </div>
            </div>

            <FormField id="b-tags" label="Tags (comma-separated)">
              <TextInput
                id="b-tags"
                value={tagsInput}
                onChange={(e) => setTagsInput(e.target.value)}
                placeholder="Docker, CI/CD, PostgreSQL"
              />
            </FormField>
          </div>

          <label className="flex items-center gap-2 text-xs text-text-2 cursor-pointer">
            <input
              type="checkbox"
              checked={featured}
              onChange={(e) => setFeatured(e.target.checked)}
              className="accent-silver"
            />
            <span>Feature this article at the top of Blogs</span>
          </label>

          <ImageUploadField
            label="Cover Photo"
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

          {/* Markdown Editor + Live Preview */}
          <div className="flex flex-col gap-2">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex flex-wrap gap-1.5">
                <button
                  type="button"
                  onClick={() => insertMarkdown("## Heading")}
                  className="rounded border border-border-strong bg-surface-2 px-2 py-1 font-mono text-[11px] text-text-2 hover:text-text cursor-pointer"
                >
                  H2
                </button>
                <button
                  type="button"
                  onClick={() => insertMarkdown("**bold text**")}
                  className="rounded border border-border-strong bg-surface-2 px-2 py-1 font-mono text-[11px] text-text-2 hover:text-text cursor-pointer"
                >
                  Bold
                </button>
                <button
                  type="button"
                  onClick={() => insertMarkdown("```bash\n# command\n```")}
                  className="rounded border border-border-strong bg-surface-2 px-2 py-1 font-mono text-[11px] text-text-2 hover:text-text cursor-pointer"
                >
                  Code
                </button>
                <button
                  type="button"
                  onClick={() => insertMarkdown("> Quote")}
                  className="rounded border border-border-strong bg-surface-2 px-2 py-1 font-mono text-[11px] text-text-2 hover:text-text cursor-pointer"
                >
                  Quote
                </button>
              </div>
              <Button
                size="sm"
                variant="outline"
                onClick={() => setPreviewMode((v) => !v)}
              >
                <Eye className="h-3.5 w-3.5" />
                <span>{previewMode ? "Edit Markdown" : "Live Preview"}</span>
              </Button>
            </div>

            {previewMode ? (
              <div className="min-h-[240px] max-h-[400px] overflow-y-auto rounded-xl border border-border-strong bg-bg p-5">
                <MarkdownContent content={content} />
              </div>
            ) : (
              <Textarea
                value={content}
                onChange={(e) => setContent(e.target.value)}
                className="min-h-[240px] font-mono text-xs"
              />
            )}
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <FormField
              id="b-seo-title"
              label={`SEO Title (${seoTitle.length}/120)`}
            >
              <TextInput
                id="b-seo-title"
                value={seoTitle}
                onChange={(e) => setSeoTitle(e.target.value)}
                maxLength={120}
              />
            </FormField>
            <FormField
              id="b-seo-desc"
              label={`SEO Description (${seoDescription.length}/240)`}
            >
              <TextInput
                id="b-seo-desc"
                value={seoDescription}
                onChange={(e) => setSeoDescription(e.target.value)}
                maxLength={240}
              />
            </FormField>
          </div>

          <div className="flex flex-wrap items-center justify-end gap-2 pt-2">
            <Button
              variant="outline"
              size="sm"
              onClick={() => setEditorOpen(false)}
            >
              Cancel
            </Button>
            <Button
              variant="outline"
              size="sm"
              loading={busy}
              onClick={() => savePost(ContentStatus.DRAFT)}
            >
              Save draft
            </Button>
            <Button
              variant="primary"
              size="sm"
              loading={busy}
              onClick={() => savePost(ContentStatus.PUBLISHED)}
            >
              Publish
            </Button>
          </div>
        </div>
      </Modal>

      <ConfirmDialog
        open={Boolean(deleteId)}
        onClose={() => setDeleteId(null)}
        onConfirm={handleDelete}
        title="Delete article?"
        description="This permanently removes the article from PostgreSQL."
        confirmLabel="Delete"
        loading={busy}
      />
    </div>
  );
}
