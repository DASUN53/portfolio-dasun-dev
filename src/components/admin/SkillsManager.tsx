"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { Plus, Trash2 } from "lucide-react";
import { Button, Card, Chip, ConfirmDialog, FormField, TextInput, useToast } from "@/components/ui";
import { TechIcon } from "@/components/ui/TechIcon";
import {
  createSkillCategoryAction,
  deleteSkillAction,
  deleteSkillCategoryAction,
  saveSkillAction,
} from "@/lib/actions/admin";

interface SkillCategoryRow {
  id: string;
  name: string;
  sortOrder: number;
  skills: Array<{
    id: string;
    name: string;
    isLearning: boolean;
    iconKey: string | null;
    sortOrder: number;
  }>;
}

export function SkillsManager({
  categories,
}: {
  categories: SkillCategoryRow[];
}) {
  const router = useRouter();
  const { toast } = useToast();
  const [newCategory, setNewCategory] = React.useState("");
  const [skillInputs, setSkillInputs] = React.useState<
    Record<string, { name: string; isLearning: boolean }>
  >({});
  const [deleteTarget, setDeleteTarget] = React.useState<{
    type: "category" | "skill";
    id: string;
    label: string;
  } | null>(null);
  const [busy, setBusy] = React.useState(false);

  const handleAddCategory = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newCategory.trim()) return;
    setBusy(true);
    try {
      const res = await createSkillCategoryAction({
        name: newCategory.trim(),
        sortOrder: categories.length + 1,
      });
      if (!res.ok) {
        toast(res.error.message, "error");
        return;
      }
      setNewCategory("");
      toast("Category created", "success");
      router.refresh();
    } finally {
      setBusy(false);
    }
  };

  const handleAddSkill = async (categoryId: string, currentCount: number) => {
    const entry = skillInputs[categoryId];
    if (!entry?.name?.trim()) return;
    setBusy(true);
    try {
      const res = await saveSkillAction(null, {
        name: entry.name.trim(),
        categoryId,
        isLearning: Boolean(entry.isLearning),
        sortOrder: currentCount + 1,
      });
      if (!res.ok) {
        toast(res.error.message, "error");
        return;
      }
      setSkillInputs((prev) => ({
        ...prev,
        [categoryId]: { name: "", isLearning: false },
      }));
      toast("Skill added", "success");
      router.refresh();
    } finally {
      setBusy(false);
    }
  };

  const handleConfirmDelete = async () => {
    if (!deleteTarget) return;
    setBusy(true);
    try {
      if (deleteTarget.type === "category") {
        await deleteSkillCategoryAction(deleteTarget.id);
      } else {
        await deleteSkillAction(deleteTarget.id);
      }
      toast("Deleted", "success");
      setDeleteTarget(null);
      router.refresh();
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="flex flex-col gap-6">
      <Card className="p-5">
        <form
          onSubmit={handleAddCategory}
          className="flex flex-col gap-3 sm:flex-row sm:items-end"
        >
          <FormField
            id="new-skill-category"
            label="Add skill category"
            className="flex-1"
          >
            <TextInput
              id="new-skill-category"
              value={newCategory}
              onChange={(e) => setNewCategory(e.target.value)}
              placeholder="e.g. DevOps, Cloud, Databases"
            />
          </FormField>
          <Button type="submit" variant="primary" size="sm" loading={busy}>
            <Plus className="h-3.5 w-3.5" />
            <span>Add category</span>
          </Button>
        </form>
      </Card>

      <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
        {categories.map((cat) => {
          const draft = skillInputs[cat.id] ?? { name: "", isLearning: false };
          return (
            <Card key={cat.id} className="flex flex-col justify-between gap-4 p-5">
              <div>
                <div className="flex items-center justify-between gap-2">
                  <h2 className="font-mono text-xs uppercase tracking-[0.14em] text-silver">
                    {cat.name}
                  </h2>
                  <button
                    type="button"
                    aria-label={`Delete ${cat.name}`}
                    onClick={() =>
                      setDeleteTarget({
                        type: "category",
                        id: cat.id,
                        label: cat.name,
                      })
                    }
                    className="text-text-2 hover:text-text cursor-pointer"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>

                <div className="mt-3.5 flex flex-wrap gap-2">
                  {cat.skills.map((skill) => (
                    <Chip key={skill.id} className="pr-2 font-sans text-xs text-text">
                      <TechIcon name={skill.name} iconKey={skill.iconKey} />
                      <span>
                        {skill.name}
                        {skill.isLearning ? " (learning)" : ""}
                      </span>
                      <button
                        type="button"
                        aria-label={`Remove ${skill.name}`}
                        onClick={() =>
                          setDeleteTarget({
                            type: "skill",
                            id: skill.id,
                            label: skill.name,
                          })
                        }
                        className="ml-1 text-text-2 hover:text-text cursor-pointer"
                      >
                        ×
                      </button>
                    </Chip>
                  ))}
                </div>
              </div>

              <div className="border-t border-border pt-3 flex flex-col gap-2">
                <div className="flex items-center gap-2">
                  <TextInput
                    value={draft.name}
                    onChange={(e) =>
                      setSkillInputs((prev) => ({
                        ...prev,
                        [cat.id]: { ...draft, name: e.target.value },
                      }))
                    }
                    placeholder="Add technology..."
                    className="h-9 text-xs"
                  />
                  <Button
                    size="sm"
                    variant="outline"
                    disabled={busy}
                    onClick={() => handleAddSkill(cat.id, cat.skills.length)}
                  >
                    Add
                  </Button>
                </div>
                <label className="flex items-center gap-2 text-xs text-text-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={draft.isLearning}
                    onChange={(e) =>
                      setSkillInputs((prev) => ({
                        ...prev,
                        [cat.id]: { ...draft, isLearning: e.target.checked },
                      }))
                    }
                    className="accent-silver"
                  />
                  <span>Tag as (learning)</span>
                </label>
              </div>
            </Card>
          );
        })}
      </div>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        onConfirm={handleConfirmDelete}
        title={`Delete ${deleteTarget?.label ?? ""}?`}
        description="This action cannot be undone and will update the public Skills section immediately."
        confirmLabel="Delete"
        loading={busy}
      />
    </div>
  );
}
