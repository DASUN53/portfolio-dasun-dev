import { AboutSection } from "@/components/sections/AboutSection";
import { HeroSection } from "@/components/sections/HeroSection";
import { getPublicProfile } from "@/lib/repositories/profile";

const DEFAULT_ABOUT_PARAGRAPHS = [
  "I'm a Software Engineering undergraduate at Sabaragamuwa University of Sri Lanka. I enjoy turning ideas into reliable, shippable software and building full-stack applications end to end.",
  "I take part in interuniversity hackathons and startup competitions, and I help organise university events, which is where I learned to ship under real deadlines.",
  "Lately I'm drawn to the infrastructure behind software: automation, CI/CD and cloud. My goal is to grow into a DevOps / Cloud engineer.",
];

export default async function HomePage() {
  let profile = null;
  try {
    profile = await getPublicProfile();
  } catch {
    profile = null;
  }

  return (
    <>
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
      <AboutSection
        paragraphs={
          profile?.aboutParagraphs && profile.aboutParagraphs.length > 0
            ? profile.aboutParagraphs
            : DEFAULT_ABOUT_PARAGRAPHS
        }
      />
    </>
  );
}
