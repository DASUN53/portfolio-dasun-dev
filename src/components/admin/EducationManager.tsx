"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { Pencil, Plus, Trash2 } from "lucide-react";
import {
  Button,
  Card,
  ConfirmDialog,
  FormField,
  Modal,
  Textarea,
  TextInput,
  useToast,
} from "@/components/ui";
import { deleteEducationAction, saveEducationAction } from "@/lib/actions/admin";

interface EducationRow {
  id: string;
  institution: string;
  qualification: string;
  startYear: string;
  endYear: string | null;
  isCurrent: boolean;
  location: string;
  description: string;
  sortOrder: number;
}

export function EducationManager({ items }: { items: EducationRow[] }) {
  const router = useRouter();
  const { toast } = useToast();
  const [editing, setEditing] = React.useState<EducationRow | null>(null);
  const [modalOpen, setModalOpen] = React.useState(false);
  const [deleteId, setDeleteId] = React.useState<string | null>(null);
  const [busy, setBusy] = React.useState(false);

  const [institution, setInstitution] = React.useState("");
  const [qualification, setQualification] = React.useState("");
  const [startYear, setStartYear] = React.useState("");
  const [endYear, setEndYear] = React.useState("");
  const [isCurrent, setIsCurrent] = React.useState(false);
  const [location, setLocation] = React.useState("");
  const [description, setDescription] = React.useState("");
  const [sortOrder, setSortOrder] = React.useState("0");

  const openNew = () => {
    setEditing(null);
    setInstitution("");
    setQualification("");
    setStartYear("");
    setEndYear("");
    setIsCurrent(false);
    setLocation("");
    setDescription("");
    setSortOrder(String(items.length + 1));
    setModalOpen(true);
  };

  const openEdit = (item: EducationRow) => {
    setEditing(item);
    setInstitution(item.institution);
    setQualification(item.qualification);
    setStartYear(item.startYear);
    setEndYear(item.endYear ?? "");
    setIsCurrent(item.isCurrent);
    setLocation(item.location);
    setDescription(item.description);
    setSortOrder(String(item.sortOrder));
    setModalOpen(true);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    try {
      const res = await saveEducationAction(editing?.id ?? null, {
        institution,
        qualification,
        startYear,
        endYear: isCurrent ? null : endYear,
        isCurrent,
        location,
        description,
        sortOrder: Number(sortOrder) || 0,
      });
      if (!res.ok) {
        toast(res.error.message, "error");
        return;
      }
      toast("Education saved", "success");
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
      await deleteEducationAction(deleteId);
      toast("Education deleted", "success");
      setDeleteId(null);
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
          <span>Add education</span>
        </Button>
      </div>

      <div className="flex flex-col gap-4">
        {items.map((item) => (
          <Card key={item.id} className="flex flex-col justify-between gap-4 p-5 sm:flex-row sm:items-center">
            <div>
              <h3 className="text-base font-semibold text-text">
                {item.qualification}
              </h3>
              <p className="mt-1 font-mono text-xs text-silver">
                {item.institution} · {item.location} · {item.startYear} –{" "}
                {item.isCurrent ? "Present" : item.endYear ?? item.startYear}
              </p>
              <p className="mt-2 text-sm text-text-2">{item.description}</p>
            </div>
            <div className="flex items-center gap-2 shrink-0">
              <Button variant="outline" size="sm" onClick={() => openEdit(item)}>
                <Pencil className="h-3.5 w-3.5" />
                <span>Edit</span>
              </Button>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setDeleteId(item.id)}
              >
                <Trash2 className="h-3.5 w-3.5" />
              </Button>
            </div>
          </Card>
        ))}
      </div>

      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editing ? "Edit Education" : "New Education"}
      >
        <form onSubmit={handleSave} className="flex flex-col gap-4">
          <FormField id="edu-qual" label="Qualification" required>
            <TextInput
              id="edu-qual"
              value={qualification}
              onChange={(e) => setQualification(e.target.value)}
              required
            />
          </FormField>
          <FormField id="edu-inst" label="Institution" required>
            <TextInput
              id="edu-inst"
              value={institution}
              onChange={(e) => setInstitution(e.target.value)}
              required
            />
          </FormField>
          <div className="grid grid-cols-2 gap-3">
            <FormField id="edu-start" label="Start year" required>
              <TextInput
                id="edu-start"
                value={startYear}
                onChange={(e) => setStartYear(e.target.value)}
                required
              />
            </FormField>
            <FormField id="edu-end" label="End year">
              <TextInput
                id="edu-end"
                value={endYear}
                onChange={(e) => setEndYear(e.target.value)}
                disabled={isCurrent}
              />
            </FormField>
          </div>
          <label className="flex items-center gap-2 text-xs text-text-2 cursor-pointer">
            <input
              type="checkbox"
              checked={isCurrent}
              onChange={(e) => setIsCurrent(e.target.checked)}
              className="accent-silver"
            />
            <span>Currently studying here</span>
          </label>
          <div className="grid grid-cols-2 gap-3">
            <FormField id="edu-loc" label="Location" required>
              <TextInput
                id="edu-loc"
                value={location}
                onChange={(e) => setLocation(e.target.value)}
                required
              />
            </FormField>
            <FormField id="edu-order" label="Sort order">
              <TextInput
                id="edu-order"
                type="number"
                value={sortOrder}
                onChange={(e) => setSortOrder(e.target.value)}
              />
            </FormField>
          </div>
          <FormField id="edu-desc" label="Description" required>
            <Textarea
              id="edu-desc"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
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
              Save
            </Button>
          </div>
        </form>
      </Modal>

      <ConfirmDialog
        open={Boolean(deleteId)}
        onClose={() => setDeleteId(null)}
        onConfirm={handleDelete}
        title="Delete education entry?"
        description="This will remove the entry from your public timeline."
        confirmLabel="Delete"
        loading={busy}
      />
    </div>
  );
}
