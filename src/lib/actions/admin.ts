"use server";

import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { db } from "@/lib/db";
import { ContentStatus, MessageStatus } from "@/generated/prisma/client";
import { requireAdmin } from "@/lib/auth/session";
import { recordAuditLog } from "@/lib/repositories/audit";
import { countMediaUsage, deleteMediaRecord } from "@/lib/repositories/media";
import { setSiteSetting } from "@/lib/repositories/settings";
import {
  changeAdminPassword,
  loginAdmin,
  logoutAdmin,
} from "@/lib/services/auth";
import { CACHE_TAGS, revalidateContentTags } from "@/lib/services/cache";
import { getStorageProvider } from "@/lib/storage";
import { changePasswordSchema, loginSchema } from "@/lib/validation/auth";
import {
  computeReadingMinutes,
  slugify,
  zodIssuesToFieldErrors,
} from "@/lib/validation/common";
import {
  achievementSchema,
  blogPostSchema,
  certificationSchema,
  educationSchema,
  profileSchema,
  projectSchema,
  skillCategorySchema,
  skillSchema,
  socialLinkSchema,
  volunteeringSchema,
  workshopSchema,
} from "@/lib/validation/content";
import { errResult, okResult, type ActionResult } from "@/types/api";

// ---------------------------------------------------------------------------
// Auth
// ---------------------------------------------------------------------------

export async function loginAction(input: {
  email: string;
  password: string;
  rememberMe?: boolean;
}): Promise<ActionResult<{ email: string; name: string }>> {
  const parsed = loginSchema.safeParse(input);
  if (!parsed.success) {
    return errResult(
      "VALIDATION_ERROR",
      "Please enter a valid email and password.",
      zodIssuesToFieldErrors(parsed.error)
    );
  }

  const hdrs = await headers();
  const forwarded = hdrs.get("x-forwarded-for");
  const ip =
    forwarded?.split(",")[0]?.trim() || hdrs.get("x-real-ip") || "127.0.0.1";

  return loginAdmin({
    email: parsed.data.email,
    password: parsed.data.password,
    rememberMe: parsed.data.rememberMe,
    ip,
  });
}

export async function logoutAction(): Promise<void> {
  await logoutAdmin();
  redirect("/admin/login");
}

export async function changePasswordAction(input: {
  currentPassword: string;
  newPassword: string;
  confirmPassword: string;
}): Promise<ActionResult<{ updated: boolean }>> {
  const session = await requireAdmin();
  const parsed = changePasswordSchema.safeParse(input);
  if (!parsed.success) {
    return errResult(
      "VALIDATION_ERROR",
      "Please check the password fields.",
      zodIssuesToFieldErrors(parsed.error)
    );
  }

  return changeAdminPassword({
    adminId: session.sub,
    currentPassword: parsed.data.currentPassword,
    newPassword: parsed.data.newPassword,
  });
}

// ---------------------------------------------------------------------------
// Profile & Socials
// ---------------------------------------------------------------------------

export async function updateProfileAction(
  input: unknown
): Promise<ActionResult<{ id: string }>> {
  const session = await requireAdmin();
  const parsed = profileSchema.safeParse(input);
  if (!parsed.success) {
    return errResult(
      "VALIDATION_ERROR",
      "Please fix the highlighted fields.",
      zodIssuesToFieldErrors(parsed.error)
    );
  }

  const existing = await db.profile.findFirst();
  const saved = existing
    ? await db.profile.update({ where: { id: existing.id }, data: parsed.data })
    : await db.profile.create({ data: parsed.data });

  await recordAuditLog({
    adminId: session.sub,
    action: "UPDATE",
    entity: "Profile",
    entityId: saved.id,
  });
  revalidateContentTags([CACHE_TAGS.profile], ["/", "/admin/profile"]);
  return okResult({ id: saved.id });
}

export async function createSocialLinkAction(
  input: unknown
): Promise<ActionResult<{ id: string }>> {
  const session = await requireAdmin();
  const parsed = socialLinkSchema.safeParse(input);
  if (!parsed.success) {
    return errResult(
      "VALIDATION_ERROR",
      "Invalid social link fields.",
      zodIssuesToFieldErrors(parsed.error)
    );
  }
  const created = await db.socialLink.create({ data: parsed.data });
  await recordAuditLog({
    adminId: session.sub,
    action: "CREATE",
    entity: "SocialLink",
    entityId: created.id,
  });
  revalidateContentTags([CACHE_TAGS.profile], ["/", "/admin/profile"]);
  return okResult({ id: created.id });
}

export async function deleteSocialLinkAction(
  id: string
): Promise<ActionResult<{ deleted: boolean }>> {
  const session = await requireAdmin();
  await db.socialLink.delete({ where: { id } });
  await recordAuditLog({
    adminId: session.sub,
    action: "DELETE",
    entity: "SocialLink",
    entityId: id,
  });
  revalidateContentTags([CACHE_TAGS.profile], ["/", "/admin/profile"]);
  return okResult({ deleted: true });
}

// ---------------------------------------------------------------------------
// Education
// ---------------------------------------------------------------------------

export async function saveEducationAction(
  id: string | null,
  input: unknown
): Promise<ActionResult<{ id: string }>> {
  const session = await requireAdmin();
  const parsed = educationSchema.safeParse(input);
  if (!parsed.success) {
    return errResult(
      "VALIDATION_ERROR",
      "Please check the education fields.",
      zodIssuesToFieldErrors(parsed.error)
    );
  }

  const saved = id
    ? await db.education.update({ where: { id }, data: parsed.data })
    : await db.education.create({ data: parsed.data });

  await recordAuditLog({
    adminId: session.sub,
    action: id ? "UPDATE" : "CREATE",
    entity: "Education",
    entityId: saved.id,
  });
  revalidateContentTags([CACHE_TAGS.profile], ["/", "/admin/education"]);
  return okResult({ id: saved.id });
}

export async function deleteEducationAction(
  id: string
): Promise<ActionResult<{ deleted: boolean }>> {
  const session = await requireAdmin();
  await db.education.delete({ where: { id } });
  await recordAuditLog({
    adminId: session.sub,
    action: "DELETE",
    entity: "Education",
    entityId: id,
  });
  revalidateContentTags([CACHE_TAGS.profile], ["/", "/admin/education"]);
  return okResult({ deleted: true });
}

// ---------------------------------------------------------------------------
// Skills
// ---------------------------------------------------------------------------

export async function createSkillCategoryAction(
  input: unknown
): Promise<ActionResult<{ id: string }>> {
  const session = await requireAdmin();
  const parsed = skillCategorySchema.safeParse(input);
  if (!parsed.success) {
    return errResult(
      "VALIDATION_ERROR",
      "Invalid category name.",
      zodIssuesToFieldErrors(parsed.error)
    );
  }
  const saved = await db.skillCategory.create({ data: parsed.data });
  await recordAuditLog({
    adminId: session.sub,
    action: "CREATE",
    entity: "SkillCategory",
    entityId: saved.id,
  });
  revalidateContentTags([CACHE_TAGS.skills], ["/", "/admin/skills"]);
  return okResult({ id: saved.id });
}

export async function deleteSkillCategoryAction(
  id: string
): Promise<ActionResult<{ deleted: boolean }>> {
  const session = await requireAdmin();
  await db.skillCategory.delete({ where: { id } });
  await recordAuditLog({
    adminId: session.sub,
    action: "DELETE",
    entity: "SkillCategory",
    entityId: id,
  });
  revalidateContentTags([CACHE_TAGS.skills], ["/", "/admin/skills"]);
  return okResult({ deleted: true });
}

export async function saveSkillAction(
  id: string | null,
  input: unknown
): Promise<ActionResult<{ id: string }>> {
  const session = await requireAdmin();
  const parsed = skillSchema.safeParse(input);
  if (!parsed.success) {
    return errResult(
      "VALIDATION_ERROR",
      "Please check the skill fields.",
      zodIssuesToFieldErrors(parsed.error)
    );
  }

  const saved = id
    ? await db.skill.update({ where: { id }, data: parsed.data })
    : await db.skill.create({ data: parsed.data });

  await recordAuditLog({
    adminId: session.sub,
    action: id ? "UPDATE" : "CREATE",
    entity: "Skill",
    entityId: saved.id,
  });
  revalidateContentTags([CACHE_TAGS.skills], ["/", "/admin/skills"]);
  return okResult({ id: saved.id });
}

export async function deleteSkillAction(
  id: string
): Promise<ActionResult<{ deleted: boolean }>> {
  const session = await requireAdmin();
  await db.skill.delete({ where: { id } });
  await recordAuditLog({
    adminId: session.sub,
    action: "DELETE",
    entity: "Skill",
    entityId: id,
  });
  revalidateContentTags([CACHE_TAGS.skills], ["/", "/admin/skills"]);
  return okResult({ deleted: true });
}

// ---------------------------------------------------------------------------
// Projects
// ---------------------------------------------------------------------------

export async function saveProjectAction(
  id: string | null,
  input: unknown
): Promise<ActionResult<{ id: string; slug: string }>> {
  const session = await requireAdmin();
  const parsed = projectSchema.safeParse(input);
  if (!parsed.success) {
    return errResult(
      "VALIDATION_ERROR",
      "Please fix the highlighted project fields.",
      zodIssuesToFieldErrors(parsed.error)
    );
  }

  const { techs, ...data } = parsed.data;
  const publishedAt =
    data.status === ContentStatus.PUBLISHED
      ? data.publishedAt ?? new Date()
      : data.publishedAt ?? null;

  const saved = await db.$transaction(async (tx) => {
    const proj = id
      ? await tx.project.update({
          where: { id },
          data: { ...data, publishedAt },
        })
      : await tx.project.create({
          data: { ...data, publishedAt },
        });

    await tx.projectTech.deleteMany({ where: { projectId: proj.id } });
    if (techs.length > 0) {
      await tx.projectTech.createMany({
        data: techs.map((name, idx) => ({
          projectId: proj.id,
          name,
          sortOrder: idx + 1,
        })),
      });
    }
    return proj;
  });

  await recordAuditLog({
    adminId: session.sub,
    action: id ? "UPDATE" : "CREATE",
    entity: "Project",
    entityId: saved.id,
  });
  revalidateContentTags(
    [CACHE_TAGS.projects, CACHE_TAGS.activity],
    ["/", "/projects", `/projects/${saved.slug}`, "/admin/projects"]
  );
  return okResult({ id: saved.id, slug: saved.slug });
}

export async function toggleProjectStatusAction(
  id: string,
  status: ContentStatus
): Promise<ActionResult<{ status: ContentStatus }>> {
  const session = await requireAdmin();
  const updated = await db.project.update({
    where: { id },
    data: {
      status,
      publishedAt: status === ContentStatus.PUBLISHED ? new Date() : undefined,
    },
  });
  await recordAuditLog({
    adminId: session.sub,
    action: status === ContentStatus.PUBLISHED ? "PUBLISH" : "UNPUBLISH",
    entity: "Project",
    entityId: id,
  });
  revalidateContentTags(
    [CACHE_TAGS.projects, CACHE_TAGS.activity],
    ["/", "/projects", `/projects/${updated.slug}`, "/admin/projects"]
  );
  return okResult({ status: updated.status });
}

export async function deleteProjectAction(
  id: string
): Promise<ActionResult<{ deleted: boolean }>> {
  const session = await requireAdmin();
  await db.project.delete({ where: { id } });
  await recordAuditLog({
    adminId: session.sub,
    action: "DELETE",
    entity: "Project",
    entityId: id,
  });
  revalidateContentTags(
    [CACHE_TAGS.projects, CACHE_TAGS.activity],
    ["/", "/projects", "/admin/projects"]
  );
  return okResult({ deleted: true });
}

// ---------------------------------------------------------------------------
// Journey: Achievements, Certifications, Workshops, Volunteering
// ---------------------------------------------------------------------------

export async function saveAchievementAction(
  id: string | null,
  input: unknown
): Promise<ActionResult<{ id: string }>> {
  const session = await requireAdmin();
  const parsed = achievementSchema.safeParse(input);
  if (!parsed.success) {
    return errResult(
      "VALIDATION_ERROR",
      "Please check the achievement fields.",
      zodIssuesToFieldErrors(parsed.error)
    );
  }
  const data = parsed.data;
  const publishedAt =
    data.status === ContentStatus.PUBLISHED
      ? data.publishedAt ?? new Date()
      : data.publishedAt ?? null;

  const saved = id
    ? await db.achievement.update({ where: { id }, data: { ...data, publishedAt } })
    : await db.achievement.create({ data: { ...data, publishedAt } });

  await recordAuditLog({
    adminId: session.sub,
    action: id ? "UPDATE" : "CREATE",
    entity: "Achievement",
    entityId: saved.id,
  });
  revalidateContentTags(
    [CACHE_TAGS.journey, CACHE_TAGS.activity],
    ["/", "/journey", "/admin/achievements"]
  );
  return okResult({ id: saved.id });
}

export async function deleteAchievementAction(
  id: string
): Promise<ActionResult<{ deleted: boolean }>> {
  const session = await requireAdmin();
  await db.achievement.delete({ where: { id } });
  await recordAuditLog({
    adminId: session.sub,
    action: "DELETE",
    entity: "Achievement",
    entityId: id,
  });
  revalidateContentTags(
    [CACHE_TAGS.journey, CACHE_TAGS.activity],
    ["/", "/journey", "/admin/achievements"]
  );
  return okResult({ deleted: true });
}

export async function saveCertificationAction(
  id: string | null,
  input: unknown
): Promise<ActionResult<{ id: string }>> {
  const session = await requireAdmin();
  const parsed = certificationSchema.safeParse(input);
  if (!parsed.success) {
    return errResult(
      "VALIDATION_ERROR",
      "Please check the certification fields.",
      zodIssuesToFieldErrors(parsed.error)
    );
  }
  const data = parsed.data;
  const publishedAt =
    data.status === ContentStatus.PUBLISHED
      ? data.publishedAt ?? new Date()
      : data.publishedAt ?? null;

  const saved = id
    ? await db.certification.update({ where: { id }, data: { ...data, publishedAt } })
    : await db.certification.create({ data: { ...data, publishedAt } });

  await recordAuditLog({
    adminId: session.sub,
    action: id ? "UPDATE" : "CREATE",
    entity: "Certification",
    entityId: saved.id,
  });
  revalidateContentTags(
    [CACHE_TAGS.journey, CACHE_TAGS.activity],
    ["/", "/journey", "/admin/certifications"]
  );
  return okResult({ id: saved.id });
}

export async function deleteCertificationAction(
  id: string
): Promise<ActionResult<{ deleted: boolean }>> {
  const session = await requireAdmin();
  await db.certification.delete({ where: { id } });
  await recordAuditLog({
    adminId: session.sub,
    action: "DELETE",
    entity: "Certification",
    entityId: id,
  });
  revalidateContentTags(
    [CACHE_TAGS.journey, CACHE_TAGS.activity],
    ["/", "/journey", "/admin/certifications"]
  );
  return okResult({ deleted: true });
}

export async function saveWorkshopAction(
  id: string | null,
  input: unknown
): Promise<ActionResult<{ id: string }>> {
  const session = await requireAdmin();
  const parsed = workshopSchema.safeParse(input);
  if (!parsed.success) {
    return errResult(
      "VALIDATION_ERROR",
      "Please check the workshop fields.",
      zodIssuesToFieldErrors(parsed.error)
    );
  }
  const data = parsed.data;
  const publishedAt =
    data.status === ContentStatus.PUBLISHED
      ? data.publishedAt ?? new Date()
      : data.publishedAt ?? null;

  const saved = id
    ? await db.workshop.update({ where: { id }, data: { ...data, publishedAt } })
    : await db.workshop.create({ data: { ...data, publishedAt } });

  await recordAuditLog({
    adminId: session.sub,
    action: id ? "UPDATE" : "CREATE",
    entity: "Workshop",
    entityId: saved.id,
  });
  revalidateContentTags(
    [CACHE_TAGS.journey, CACHE_TAGS.activity],
    ["/", "/journey", "/admin/workshops"]
  );
  return okResult({ id: saved.id });
}

export async function deleteWorkshopAction(
  id: string
): Promise<ActionResult<{ deleted: boolean }>> {
  const session = await requireAdmin();
  await db.workshop.delete({ where: { id } });
  await recordAuditLog({
    adminId: session.sub,
    action: "DELETE",
    entity: "Workshop",
    entityId: id,
  });
  revalidateContentTags(
    [CACHE_TAGS.journey, CACHE_TAGS.activity],
    ["/", "/journey", "/admin/workshops"]
  );
  return okResult({ deleted: true });
}

export async function saveVolunteeringAction(
  id: string | null,
  input: unknown
): Promise<ActionResult<{ id: string }>> {
  const session = await requireAdmin();
  const parsed = volunteeringSchema.safeParse(input);
  if (!parsed.success) {
    return errResult(
      "VALIDATION_ERROR",
      "Please check the volunteering fields.",
      zodIssuesToFieldErrors(parsed.error)
    );
  }
  const data = parsed.data;
  const publishedAt =
    data.status === ContentStatus.PUBLISHED
      ? data.publishedAt ?? new Date()
      : data.publishedAt ?? null;

  const saved = id
    ? await db.volunteering.update({ where: { id }, data: { ...data, publishedAt } })
    : await db.volunteering.create({ data: { ...data, publishedAt } });

  await recordAuditLog({
    adminId: session.sub,
    action: id ? "UPDATE" : "CREATE",
    entity: "Volunteering",
    entityId: saved.id,
  });
  revalidateContentTags(
    [CACHE_TAGS.journey, CACHE_TAGS.activity],
    ["/", "/journey", "/admin/volunteering"]
  );
  return okResult({ id: saved.id });
}

export async function deleteVolunteeringAction(
  id: string
): Promise<ActionResult<{ deleted: boolean }>> {
  const session = await requireAdmin();
  await db.volunteering.delete({ where: { id } });
  await recordAuditLog({
    adminId: session.sub,
    action: "DELETE",
    entity: "Volunteering",
    entityId: id,
  });
  revalidateContentTags(
    [CACHE_TAGS.journey, CACHE_TAGS.activity],
    ["/", "/journey", "/admin/volunteering"]
  );
  return okResult({ deleted: true });
}

// ---------------------------------------------------------------------------
// Blogs
// ---------------------------------------------------------------------------

export async function saveBlogPostAction(
  id: string | null,
  input: unknown
): Promise<ActionResult<{ id: string; slug: string }>> {
  const session = await requireAdmin();
  const parsed = blogPostSchema.safeParse(input);
  if (!parsed.success) {
    return errResult(
      "VALIDATION_ERROR",
      "Please check the blog post fields.",
      zodIssuesToFieldErrors(parsed.error)
    );
  }

  const { tags, ...data } = parsed.data;
  const readingMinutes = computeReadingMinutes(data.content);
  const publishedAt =
    data.status === ContentStatus.PUBLISHED
      ? data.publishedAt ?? new Date()
      : data.publishedAt ?? null;

  const saved = await db.$transaction(async (tx) => {
    const post = id
      ? await tx.blogPost.update({
          where: { id },
          data: { ...data, readingMinutes, publishedAt },
        })
      : await tx.blogPost.create({
          data: { ...data, readingMinutes, publishedAt },
        });

    await tx.blogPostTag.deleteMany({ where: { postId: post.id } });
    for (const rawTag of tags) {
      const tagSlug = slugify(rawTag);
      if (!tagSlug) continue;
      const tagRecord = await tx.tag.upsert({
        where: { slug: tagSlug },
        update: {},
        create: { name: rawTag, slug: tagSlug },
      });
      await tx.blogPostTag.create({
        data: { postId: post.id, tagId: tagRecord.id },
      });
    }
    return post;
  });

  await recordAuditLog({
    adminId: session.sub,
    action: id ? "UPDATE" : "CREATE",
    entity: "BlogPost",
    entityId: saved.id,
  });
  revalidateContentTags(
    [CACHE_TAGS.blogs, CACHE_TAGS.activity],
    ["/", "/blogs", `/blogs/${saved.slug}`, "/admin/blogs"]
  );
  return okResult({ id: saved.id, slug: saved.slug });
}

export async function deleteBlogPostAction(
  id: string
): Promise<ActionResult<{ deleted: boolean }>> {
  const session = await requireAdmin();
  await db.blogPost.delete({ where: { id } });
  await recordAuditLog({
    adminId: session.sub,
    action: "DELETE",
    entity: "BlogPost",
    entityId: id,
  });
  revalidateContentTags(
    [CACHE_TAGS.blogs, CACHE_TAGS.activity],
    ["/", "/blogs", "/admin/blogs"]
  );
  return okResult({ deleted: true });
}

export async function createBlogCategoryAction(
  name: string
): Promise<ActionResult<{ id: string; name: string; slug: string }>> {
  await requireAdmin();
  const clean = name.trim();
  const slug = slugify(clean);
  if (!clean || !slug) {
    return errResult("VALIDATION_ERROR", "Category name is required");
  }
  const cat = await db.blogCategory.upsert({
    where: { slug },
    update: {},
    create: { name: clean, slug },
  });
  revalidateContentTags([CACHE_TAGS.blogs], ["/blogs", "/admin/blogs"]);
  return okResult(cat);
}

// ---------------------------------------------------------------------------
// Messages
// ---------------------------------------------------------------------------

export async function updateMessageStatusAction(
  id: string,
  status: MessageStatus
): Promise<ActionResult<{ status: MessageStatus }>> {
  const session = await requireAdmin();
  const updated = await db.contactMessage.update({
    where: { id },
    data: { status },
  });
  await recordAuditLog({
    adminId: session.sub,
    action: `MESSAGE_${status}`,
    entity: "ContactMessage",
    entityId: id,
  });
  revalidateContentTags([], ["/admin/messages", "/admin/dashboard"]);
  return okResult({ status: updated.status });
}

export async function deleteMessageAction(
  id: string
): Promise<ActionResult<{ deleted: boolean }>> {
  const session = await requireAdmin();
  await db.contactMessage.delete({ where: { id } });
  await recordAuditLog({
    adminId: session.sub,
    action: "DELETE",
    entity: "ContactMessage",
    entityId: id,
  });
  revalidateContentTags([], ["/admin/messages", "/admin/dashboard"]);
  return okResult({ deleted: true });
}

// ---------------------------------------------------------------------------
// Media & Settings
// ---------------------------------------------------------------------------

export async function updateMediaAltAction(
  id: string,
  alt: string
): Promise<ActionResult<{ updated: boolean }>> {
  await requireAdmin();
  await db.media.update({
    where: { id },
    data: { alt: alt.trim() || null },
  });
  revalidateContentTags(
    [CACHE_TAGS.profile, CACHE_TAGS.projects, CACHE_TAGS.blogs, CACHE_TAGS.journey],
    ["/admin/media"]
  );
  return okResult({ updated: true });
}

export async function deleteMediaAction(
  id: string
): Promise<ActionResult<{ deleted: boolean }>> {
  const session = await requireAdmin();
  const usage = await countMediaUsage(id);
  if (usage > 0) {
    return errResult(
      "MEDIA_IN_USE",
      `Cannot delete: this file is currently referenced by ${usage} item(s).`
    );
  }
  const media = await db.media.findUnique({ where: { id } });
  if (!media) {
    return errResult("NOT_FOUND", "Media not found");
  }

  const storage = getStorageProvider();
  await storage.deleteObject(media.storageKey);
  if (media.storageKey.startsWith("images/") && media.storageKey.endsWith(".webp")) {
    await storage.deleteObject(media.storageKey.replace(/\.webp$/, "-thumb.webp"));
  }
  await deleteMediaRecord(id);

  await recordAuditLog({
    adminId: session.sub,
    action: "DELETE",
    entity: "Media",
    entityId: id,
  });
  revalidateContentTags([], ["/admin/media"]);
  return okResult({ deleted: true });
}

export async function updateSiteSettingAction(
  key: string,
  value: boolean | string
): Promise<ActionResult<{ saved: boolean }>> {
  const session = await requireAdmin();
  await setSiteSetting(key, value);
  await recordAuditLog({
    adminId: session.sub,
    action: "UPDATE_SETTING",
    entity: "SiteSetting",
    entityId: key,
  });
  revalidateContentTags([CACHE_TAGS.settings], ["/", "/admin/settings"]);
  return okResult({ saved: true });
}

export async function revalidateSiteAction(): Promise<
  ActionResult<{ revalidated: boolean }>
> {
  await requireAdmin();
  revalidateContentTags(
    [
      CACHE_TAGS.profile,
      CACHE_TAGS.skills,
      CACHE_TAGS.projects,
      CACHE_TAGS.blogs,
      CACHE_TAGS.journey,
      CACHE_TAGS.activity,
      CACHE_TAGS.settings,
    ],
    ["/", "/projects", "/journey", "/blogs"]
  );
  return okResult({ revalidated: true });
}

export async function exportAllDataAction(): Promise<ActionResult<string>> {
  await requireAdmin();
  const [
    profile,
    educations,
    skillCategories,
    projects,
    achievements,
    certifications,
    workshops,
    volunteerings,
    blogPosts,
    siteSettings,
  ] = await Promise.all([
    db.profile.findFirst(),
    db.education.findMany(),
    db.skillCategory.findMany({ include: { skills: true } }),
    db.project.findMany({ include: { techs: true } }),
    db.achievement.findMany(),
    db.certification.findMany(),
    db.workshop.findMany(),
    db.volunteering.findMany(),
    db.blogPost.findMany({ include: { category: true, tags: { include: { tag: true } } } }),
    db.siteSetting.findMany(),
  ]);

  return okResult(
    JSON.stringify(
      {
        exportedAt: new Date().toISOString(),
        profile,
        educations,
        skillCategories,
        projects,
        achievements,
        certifications,
        workshops,
        volunteerings,
        blogPosts,
        siteSettings,
      },
      null,
      2
    )
  );
}
