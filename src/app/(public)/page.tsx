import { AboutSection } from "@/components/sections/AboutSection";
import {
  EducationSection,
  type EducationItem,
} from "@/components/sections/EducationSection";
import { HeroSection } from "@/components/sections/HeroSection";
import { listEducations } from "@/lib/repositories/education";
import { getPublicProfile } from "@/lib/repositories/profile";

const DEFAULT_ABOUT_PARAGRAPHS = [
  "I'm a Software Engineering undergraduate at Sabaragamuwa University of Sri Lanka. I enjoy turning ideas into reliable, shippable software and building full-stack applications end to end.",
  "I take part in interuniversity hackathons and startup competitions, and I help organise university events, which is where I learned to ship under real deadlines.",
  "Lately I'm drawn to the infrastructure behind software: automation, CI/CD and cloud. My goal is to grow into a DevOps / Cloud engineer.",
];

const DEFAULT_EDUCATIONS: EducationItem[] = [
  {
    id: "edu-1",
    institution: "Sabaragamuwa University",
    qualification: "BSc in Software Engineering",
    startYear: "[YEAR]",
    endYear: null,
    isCurrent: true,
    location: "Sri Lanka",
    description:
      "Full-stack development, software engineering principles, with DevOps and cloud as a growing focus.",
  },
  {
    id: "edu-2",
    institution: "[School name]",
    qualification: "G.C.E. Advanced Level",
    startYear: "[YEAR]",
    endYear: "[YEAR]",
    isCurrent: false,
    location: "[Location]",
    description: "[Stream]. Add results or highlights.",
  },
  {
    id: "edu-3",
    institution: "[School name]",
    qualification: "G.C.E. Ordinary Level",
    startYear: "[YEAR]",
    endYear: null,
    isCurrent: false,
    location: "[Location]",
    description: "Add results or highlights.",
  },
];

export default async function HomePage() {
  let profile = null;
  let educations: EducationItem[] = [];

  try {
    [profile, educations] = await Promise.all([
      getPublicProfile(),
      listEducations(),
    ]);
  } catch {
    profile = null;
    educations = [];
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
        avatarUrl={profile?.avatarMedia?.url ?? "/images/avatar.png"}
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
      <EducationSection
        items={educations.length > 0 ? educations : DEFAULT_EDUCATIONS}
      />
    </>
  );
}
