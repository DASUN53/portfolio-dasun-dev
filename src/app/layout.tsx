import type { Metadata } from "next";
import { Inter, JetBrains_Mono } from "next/font/google";
import "./globals.css";

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
  weight: ["400", "500", "600", "800"],
  display: "swap",
});

const jetbrainsMono = JetBrains_Mono({
  variable: "--font-jetbrains-mono",
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  display: "swap",
});

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: "Dasun.dev — Software, DevOps & Cloud Engineering",
    template: "%s | Dasun.dev",
  },
  description:
    "Portfolio of Dasun, Software Engineering undergraduate at Sabaragamuwa University of Sri Lanka, focused on Software Engineering, DevOps, and Cloud Engineering.",
  openGraph: {
    type: "website",
    locale: "en_US",
    url: siteUrl,
    siteName: "Dasun.dev",
    title: "Dasun.dev — Software, DevOps & Cloud Engineering",
    description:
      "Full-stack software, DevOps automation, and cloud engineering portfolio.",
  },
  twitter: {
    card: "summary_large_image",
    title: "Dasun.dev — Software, DevOps & Cloud Engineering",
    description:
      "Full-stack software, DevOps automation, and cloud engineering portfolio.",
  },
  alternates: {
    canonical: "/",
    types: {
      "application/rss+xml": "/blogs/rss.xml",
    },
  },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      data-scroll-behavior="smooth"
      className={`${inter.variable} ${jetbrainsMono.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col text-text">
        {children}
      </body>
    </html>
  );
}
