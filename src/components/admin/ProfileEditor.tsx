"use client";

import * as React from "react";
import { ImageUploadField } from "@/components/admin/ImageUploadField";
import { Button, Card, FormField, Textarea, TextInput, useToast } from "@/components/ui";
import { updateProfileAction } from "@/lib/actions/admin";

interface ProfileEditorProps {
  initialProfile: {
    fullName: string;
    headline: string;
    intro: string;
    aboutParagraphs: string[];
    location: string;
    email: string;
    github: string;
    linkedin: string;
    avatarMediaId: string | null;
    avatarUrl: string | null;
    cvMediaId: string | null;
    cvUrl: string | null;
    openToWork: boolean;
    openToWorkText: string;
  } | null;
}

export function ProfileEditor({ initialProfile }: ProfileEditorProps) {
  const { toast } = useToast();
  const [fullName, setFullName] = React.useState(
    initialProfile?.fullName ?? "Dasun"
  );
  const [headline, setHeadline] = React.useState(
    initialProfile?.headline ?? "software · devops · cloud"
  );
  const [intro, setIntro] = React.useState(initialProfile?.intro ?? "");
  const [aboutText, setAboutText] = React.useState(
    (initialProfile?.aboutParagraphs ?? []).join("\n\n")
  );
  const [location, setLocation] = React.useState(
    initialProfile?.location ?? "Sri Lanka"
  );
  const [email, setEmail] = React.useState(initialProfile?.email ?? "");
  const [github, setGithub] = React.useState(initialProfile?.github ?? "");
  const [linkedin, setLinkedin] = React.useState(
    initialProfile?.linkedin ?? ""
  );
  const [openToWork, setOpenToWork] = React.useState(
    initialProfile?.openToWork ?? true
  );
  const [openToWorkText, setOpenToWorkText] = React.useState(
    initialProfile?.openToWorkText ?? "Open to internships & collaborations"
  );
  const [avatarMediaId, setAvatarMediaId] = React.useState<string | null>(
    initialProfile?.avatarMediaId ?? null
  );
  const [avatarUrl, setAvatarUrl] = React.useState<string | null>(
    initialProfile?.avatarUrl ?? null
  );
  const [cvMediaId, setCvMediaId] = React.useState<string | null>(
    initialProfile?.cvMediaId ?? null
  );
  const [cvUrl, setCvUrl] = React.useState<string | null>(
    initialProfile?.cvUrl ?? null
  );
  const [saving, setSaving] = React.useState(false);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const aboutParagraphs = aboutText
        .split(/\n{2,}/)
        .map((p) => p.trim())
        .filter(Boolean);

      const res = await updateProfileAction({
        fullName,
        headline,
        intro,
        aboutParagraphs,
        location,
        email,
        github,
        linkedin,
        avatarMediaId,
        cvMediaId,
        openToWork,
        openToWorkText,
      });

      if (!res.ok) {
        toast(res.error.message, "error");
        return;
      }
      toast("Profile saved and public site updated", "success");
    } finally {
      setSaving(false);
    }
  };

  return (
    <form onSubmit={handleSave} className="flex flex-col gap-6">
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <Card className="flex flex-col gap-4 p-6 lg:col-span-2">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <FormField id="prof-name" label="Full name" required>
              <TextInput
                id="prof-name"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                required
              />
            </FormField>
            <FormField id="prof-location" label="Location" required>
              <TextInput
                id="prof-location"
                value={location}
                onChange={(e) => setLocation(e.target.value)}
                required
              />
            </FormField>
          </div>

          <FormField id="prof-headline" label="Hero mono headline" required>
            <TextInput
              id="prof-headline"
              value={headline}
              onChange={(e) => setHeadline(e.target.value)}
              required
            />
          </FormField>

          <FormField id="prof-intro" label="Hero intro" required>
            <Textarea
              id="prof-intro"
              value={intro}
              onChange={(e) => setIntro(e.target.value)}
              className="min-h-[90px]"
              required
            />
          </FormField>

          <FormField
            id="prof-about"
            label="About paragraphs (separate with blank line)"
            required
          >
            <Textarea
              id="prof-about"
              value={aboutText}
              onChange={(e) => setAboutText(e.target.value)}
              className="min-h-[180px]"
              required
            />
          </FormField>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <FormField id="prof-email" label="Email" required>
              <TextInput
                id="prof-email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
            </FormField>
            <FormField id="prof-github" label="GitHub URL" required>
              <TextInput
                id="prof-github"
                type="url"
                value={github}
                onChange={(e) => setGithub(e.target.value)}
                required
              />
            </FormField>
            <FormField id="prof-linkedin" label="LinkedIn URL" required>
              <TextInput
                id="prof-linkedin"
                type="url"
                value={linkedin}
                onChange={(e) => setLinkedin(e.target.value)}
                required
              />
            </FormField>
          </div>

          <div className="flex flex-col gap-3 rounded-xl border border-border bg-surface-2 p-4">
            <label className="flex items-center gap-2.5 text-sm text-text cursor-pointer">
              <input
                type="checkbox"
                checked={openToWork}
                onChange={(e) => setOpenToWork(e.target.checked)}
                className="h-4 w-4 accent-silver"
              />
              <span>Show &quot;Open to work&quot; green status dot</span>
            </label>
            <FormField id="prof-status-text" label="Status text">
              <TextInput
                id="prof-status-text"
                value={openToWorkText}
                onChange={(e) => setOpenToWorkText(e.target.value)}
              />
            </FormField>
          </div>
        </Card>

        <div className="flex flex-col gap-6">
          <Card className="p-6">
            <ImageUploadField
              label="Hero Avatar Photo"
              valueUrl={avatarUrl}
              onUploaded={(media) => {
                setAvatarMediaId(media.id);
                setAvatarUrl(media.url);
                toast("Avatar uploaded — click Save Profile to apply", "info");
              }}
              onClear={() => {
                setAvatarMediaId(null);
                setAvatarUrl(null);
              }}
            />
          </Card>

          <Card className="p-6">
            <ImageUploadField
              label="CV / Resume (PDF)"
              accept="application/pdf"
              valueUrl={cvUrl}
              onUploaded={(media) => {
                setCvMediaId(media.id);
                setCvUrl(media.url);
                toast("CV uploaded — click Save Profile to apply", "info");
              }}
              onClear={() => {
                setCvMediaId(null);
                setCvUrl(null);
              }}
            />
          </Card>

          <Button type="submit" variant="primary" loading={saving} className="w-full">
            Save Profile
          </Button>
        </div>
      </div>
    </form>
  );
}
