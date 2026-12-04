import { z } from "zod";
import {
  contentStatusSchema,
  projectCategorySchema,
  slugSchema,
} from "./common";

const optionalUrl = z
  .string()
  .trim()
  .url("Enter a valid URL")
  .optional()
  .or(z.literal(""))
  .transform((v) => (v ? v : null));

export const profileSchema = z.object({
  fullName: z.string().trim().min(2).max(100),
  headline: z.string().trim().min(2).max(120),
  intro: z.string().trim().min(10).max(500),
  aboutParagraphs: z.array(z.string().trim().min(1)).min(1).max(8),
  location: z.string().trim().min(2).max(120),
  email: z.string().trim().email().max(160),
  github: z.string().trim().url().max(300),
  linkedin: z.string().trim().url().max(300),
  avatarMediaId: z.string().cuid().nullable().optional(),
  cvMediaId: z.string().cuid().nullable().optional(),
  openToWork: z.boolean(),
  openToWorkText: z.string().trim().min(2).max(120),
});

export const socialLinkSchema = z.object({
  label: z.string().trim().min(1).max(60),
  url: z.string().trim().url().max(300),
  icon: z.string().trim().min(1).max(40),
  sortOrder: z.coerce.number().int().min(0).default(0),
});

export const educationSchema = z.object({
  institution: z.string().trim().min(2).max(160),
  qualification: z.string().trim().min(2).max(160),
  startYear: z.string().trim().min(2).max(30),
  endYear: z
    .string()
    .trim()
    .max(30)
    .optional()
    .nullable()
    .transform((v) => (v ? v : null)),
  isCurrent: z.boolean().default(false),
  location: z.string().trim().min(2).max(120),
  description: z.string().trim().min(2).max(1000),
  sortOrder: z.coerce.number().int().min(0).default(0),
});

export const skillCategorySchema = z.object({
  name: z.string().trim().min(2).max(80),
  sortOrder: z.coerce.number().int().min(0).default(0),
});

export const skillSchema = z.object({
  name: z.string().trim().min(1).max(80),
  categoryId: z.string().cuid(),
  isLearning: z.boolean().default(false),
  iconKey: z
    .string()
    .trim()
    .max(60)
    .optional()
    .nullable()
    .transform((v) => (v ? v : null)),
  sortOrder: z.coerce.number().int().min(0).default(0),
});

export const projectSchema = z.object({
  slug: slugSchema,
  title: z.string().trim().min(2).max(140),
  summary: z.string().trim().min(10).max(400),
  description: z.string().trim().min(10).max(30000),
  category: projectCategorySchema,
  status: contentStatusSchema,
  featured: z.boolean().default(false),
  repoUrl: optionalUrl,
  liveUrl: optionalUrl,
  coverMediaId: z.string().cuid().nullable().optional(),
  startedAt: z.coerce.date().nullable().optional(),
  publishedAt: z.coerce.date().nullable().optional(),
  sortOrder: z.coerce.number().int().min(0).default(0),
  techs: z.array(z.string().trim().min(1).max(60)).default([]),
});

export const achievementSchema = z.object({
  slug: slugSchema,
  title: z.string().trim().min(2).max(160),
  organization: z.string().trim().min(2).max(160),
  date: z.coerce.date(),
  description: z.string().trim().min(5).max(2000),
  awardDetails: z
    .string()
    .trim()
    .max(200)
    .optional()
    .nullable()
    .transform((v) => (v ? v : null)),
  imageMediaId: z.string().cuid().nullable().optional(),
  status: contentStatusSchema,
  publishedAt: z.coerce.date().nullable().optional(),
});

export const certificationSchema = z.object({
  slug: slugSchema,
  name: z.string().trim().min(2).max(160),
  issuer: z.string().trim().min(2).max(160),
  issueDate: z.coerce.date(),
  expiryDate: z.coerce.date().nullable().optional(),
  credentialUrl: optionalUrl,
  imageMediaId: z.string().cuid().nullable().optional(),
  status: contentStatusSchema,
  publishedAt: z.coerce.date().nullable().optional(),
});

export const workshopSchema = z.object({
  slug: slugSchema,
  name: z.string().trim().min(2).max(160),
  organizer: z.string().trim().min(2).max(160),
  date: z.coerce.date(),
  location: z.string().trim().min(2).max(160),
  topics: z.array(z.string().trim().min(1).max(80)).default([]),
  status: contentStatusSchema,
  publishedAt: z.coerce.date().nullable().optional(),
});

export const volunteeringSchema = z.object({
  slug: slugSchema,
  activity: z.string().trim().min(2).max(160),
  organization: z.string().trim().min(2).max(160),
  role: z.string().trim().min(2).max(120),
  date: z.coerce.date(),
  description: z.string().trim().min(5).max(2000),
  status: contentStatusSchema,
  publishedAt: z.coerce.date().nullable().optional(),
});

export const blogPostSchema = z.object({
  slug: slugSchema,
  title: z.string().trim().min(3).max(180),
  excerpt: z.string().trim().min(10).max(500),
  content: z.string().trim().min(20).max(100000),
  coverMediaId: z.string().cuid().nullable().optional(),
  categoryId: z.string().cuid(),
  status: contentStatusSchema,
  featured: z.boolean().default(false),
  seoTitle: z
    .string()
    .trim()
    .max(120)
    .optional()
    .nullable()
    .transform((v) => (v ? v : null)),
  seoDescription: z
    .string()
    .trim()
    .max(240)
    .optional()
    .nullable()
    .transform((v) => (v ? v : null)),
  publishedAt: z.coerce.date().nullable().optional(),
  tags: z.array(z.string().trim().min(1).max(50)).default([]),
});
