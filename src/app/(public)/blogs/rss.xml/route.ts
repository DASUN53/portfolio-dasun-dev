import { NextResponse } from "next/server";
import { ContentStatus } from "@/generated/prisma/client";
import { db } from "@/lib/db";

function escapeXml(input: string): string {
  return input
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");
}

export async function GET() {
  const siteUrl = (
    process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000"
  ).replace(/\/+$/, "");

  let itemsXml = "";
  try {
    const posts = await db.blogPost.findMany({
      where: { status: ContentStatus.PUBLISHED },
      orderBy: { publishedAt: "desc" },
      take: 30,
      include: { category: true },
    });

    itemsXml = posts
      .map((post) => {
        const url = `${siteUrl}/blogs/${post.slug}`;
        const pubDate = (post.publishedAt ?? post.createdAt).toUTCString();
        return `
    <item>
      <title>${escapeXml(post.title)}</title>
      <link>${escapeXml(url)}</link>
      <guid isPermaLink="true">${escapeXml(url)}</guid>
      <description>${escapeXml(post.excerpt)}</description>
      <category>${escapeXml(post.category.name)}</category>
      <pubDate>${pubDate}</pubDate>
    </item>`;
      })
      .join("");
  } catch {
    itemsXml = "";
  }

  const xml = `<?xml version="1.0" encoding="UTF-8" ?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">
  <channel>
    <title>Dasun.dev — Blogs</title>
    <link>${escapeXml(siteUrl)}/blogs</link>
    <description>Technical articles on Software Engineering, DevOps, and Cloud.</description>
    <language>en</language>
    <atom:link href="${escapeXml(siteUrl)}/blogs/rss.xml" rel="self" type="application/rss+xml" />${itemsXml}
  </channel>
</rss>`;

  return new NextResponse(xml, {
    status: 200,
    headers: {
      "Content-Type": "application/rss+xml; charset=utf-8",
      "Cache-Control": "public, s-maxage=300, stale-while-revalidate=600",
    },
  });
}
