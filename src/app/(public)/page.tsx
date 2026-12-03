import { HeroSection } from "@/components/sections/HeroSection";
import { getPublicProfile } from "@/lib/repositories/profile";

export default async function HomePage() {
  let profile = null;
  try {
    profile = await getPublicProfile();
  } catch {
    profile = null;
  }

  return (
    <HeroSection
      fullName={profile?.fullName ?? "Dasun"}
      headline={profile?.headline ?? "software · devops · cloud"}
      intro={
        profile?.intro ??
        "Software Engineering undergraduate at Sabaragamuwa University of Sri Lanka, building full-stack software and exploring DevOps and cloud engineering."
      }
      githubUrl={profile?.github ?? "https://github.com/yourusername"}
      avatarUrl={profile?.avatarMedia?.url ?? "/images/avatar-placeholder.svg"}
      openToWork={profile?.openToWork ?? true}
      openToWorkText={
        profile?.openToWorkText ?? "Open to internships & collaborations"
      }
    />
  );
}
