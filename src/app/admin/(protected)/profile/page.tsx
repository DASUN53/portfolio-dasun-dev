import { ProfileEditor } from "@/components/admin/ProfileEditor";

export const instant = false;
import { getPublicProfile } from "@/lib/repositories/profile";

export default async function AdminProfilePage() {
  const profile = await getPublicProfile();

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight text-text">
          Profile
        </h1>
        <p className="mt-1 text-sm text-text-2">
          Manage Hero, About Me, contact links, avatar photo, and CV PDF.
        </p>
      </div>

      <ProfileEditor
        initialProfile={
          profile
            ? {
                fullName: profile.fullName,
                headline: profile.headline,
                intro: profile.intro,
                aboutParagraphs: profile.aboutParagraphs,
                location: profile.location,
                email: profile.email,
                github: profile.github,
                linkedin: profile.linkedin,
                avatarMediaId: profile.avatarMediaId,
                avatarUrl: profile.avatarMedia?.url ?? null,
                cvMediaId: profile.cvMediaId,
                cvUrl: profile.cvMedia?.url ?? null,
                openToWork: profile.openToWork,
                openToWorkText: profile.openToWorkText,
              }
            : null
        }
      />
    </div>
  );
}
