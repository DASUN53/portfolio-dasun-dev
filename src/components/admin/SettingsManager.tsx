"use client";

import * as React from "react";
import { Download, RefreshCw } from "lucide-react";
import { Button, Card, FormField, TextInput, useToast } from "@/components/ui";
import {
  changePasswordAction,
  exportAllDataAction,
  revalidateSiteAction,
  updateSiteSettingAction,
} from "@/lib/actions/admin";

export function SettingsManager({
  initialReduceBg,
}: {
  initialReduceBg: boolean;
}) {
  const { toast } = useToast();
  const [reduceBg, setReduceBg] = React.useState(initialReduceBg);
  const [currentPassword, setCurrentPassword] = React.useState("");
  const [newPassword, setNewPassword] = React.useState("");
  const [confirmPassword, setConfirmPassword] = React.useState("");
  const [busy, setBusy] = React.useState(false);

  const handleToggleBg = async (checked: boolean) => {
    setReduceBg(checked);
    const res = await updateSiteSettingAction("reduceBackgroundEffects", checked);
    if (res.ok) {
      toast("Site setting saved", "success");
    } else {
      toast(res.error.message, "error");
    }
  };

  const handlePasswordChange = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    try {
      const res = await changePasswordAction({
        currentPassword,
        newPassword,
        confirmPassword,
      });
      if (!res.ok) {
        toast(res.error.message, "error");
        return;
      }
      setCurrentPassword("");
      setNewPassword("");
      setConfirmPassword("");
      toast("Admin password updated", "success");
    } finally {
      setBusy(false);
    }
  };

  const handleRevalidate = async () => {
    setBusy(true);
    try {
      await revalidateSiteAction();
      toast("Public portfolio cache revalidated", "success");
    } finally {
      setBusy(false);
    }
  };

  const handleExport = async () => {
    setBusy(true);
    try {
      const res = await exportAllDataAction();
      if (!res.ok) return;
      const blob = new Blob([res.data], { type: "application/json" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `dasun-portfolio-export-${new Date().toISOString().slice(0, 10)}.json`;
      a.click();
      URL.revokeObjectURL(url);
      toast("JSON export downloaded", "success");
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
      <Card className="p-6">
        <h2 className="text-base font-semibold text-text">Change Password</h2>
        <p className="mt-1 text-xs text-text-2">
          Requires your current password. Minimum 10 characters.
        </p>

        <form onSubmit={handlePasswordChange} className="mt-5 flex flex-col gap-4">
          <FormField id="cur-pw" label="Current password" required>
            <TextInput
              id="cur-pw"
              type="password"
              value={currentPassword}
              onChange={(e) => setCurrentPassword(e.target.value)}
              required
            />
          </FormField>
          <FormField id="new-pw" label="New password" required>
            <TextInput
              id="new-pw"
              type="password"
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              required
            />
          </FormField>
          <FormField id="conf-pw" label="Confirm new password" required>
            <TextInput
              id="conf-pw"
              type="password"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              required
            />
          </FormField>
          <div>
            <Button type="submit" variant="primary" size="sm" loading={busy}>
              Update password
            </Button>
          </div>
        </form>
      </Card>

      <div className="flex flex-col gap-6">
        <Card className="p-6">
          <h2 className="text-base font-semibold text-text">Site Controls</h2>
          <label className="mt-4 flex items-center gap-3 text-sm text-text-2 cursor-pointer">
            <input
              type="checkbox"
              checked={reduceBg}
              onChange={(e) => handleToggleBg(e.target.checked)}
              className="h-4 w-4 accent-silver"
            />
            <span>Reduce interactive background &amp; custom cursor effects</span>
          </label>
        </Card>

        <Card className="p-6 flex flex-col gap-4">
          <h2 className="text-base font-semibold text-text">
            Cache &amp; Backup
          </h2>
          <div className="flex flex-wrap gap-3">
            <Button
              variant="outline"
              size="sm"
              disabled={busy}
              onClick={handleRevalidate}
            >
              <RefreshCw className="h-3.5 w-3.5" />
              <span>Revalidate site</span>
            </Button>
            <Button
              variant="outline"
              size="sm"
              disabled={busy}
              onClick={handleExport}
            >
              <Download className="h-3.5 w-3.5" />
              <span>Export JSON backup</span>
            </Button>
          </div>
        </Card>
      </div>
    </div>
  );
}
