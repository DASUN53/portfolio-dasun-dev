import * as React from "react";
import {
  Box,
  Cloud,
  Code2,
  Container,
  Cpu,
  Database,
  FileCode2,
  GitBranch,
  Globe,
  Layers,
  Server,
  Settings,
  Terminal,
  Workflow,
} from "lucide-react";

export interface TechIconProps {
  name: string;
  iconKey?: string | null;
  className?: string;
}

/**
 * Monochrome technology icon mapper using Lucide icons and crisp inline SVG marks.
 * Zero external icon dependencies added.
 */
export function TechIcon({
  name,
  iconKey,
  className = "h-3.5 w-3.5 shrink-0 text-silver",
}: TechIconProps) {
  const key = (iconKey || name).toLowerCase().trim();

  if (key.includes("react")) {
    return (
      <svg
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.6"
        aria-hidden="true"
        className={className}
      >
        <circle cx="12" cy="12" r="2.1" fill="currentColor" stroke="none" />
        <ellipse cx="12" cy="12" rx="10" ry="4.2" />
        <ellipse cx="12" cy="12" rx="10" ry="4.2" transform="rotate(60 12 12)" />
        <ellipse cx="12" cy="12" rx="10" ry="4.2" transform="rotate(120 12 12)" />
      </svg>
    );
  }

  if (key.includes("next")) {
    return (
      <svg
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
        className={className}
      >
        <circle cx="12" cy="12" r="9.5" />
        <path d="M9 15.5V8.5l7.2 9" />
        <path d="M15 8.5v4.5" />
      </svg>
    );
  }

  if (key.includes("tailwind")) {
    return (
      <svg
        viewBox="0 0 24 24"
        fill="currentColor"
        aria-hidden="true"
        className={className}
      >
        <path d="M12 6c-2.67 0-4.33 1.33-5 4 1-1.33 2.17-1.83 3.5-1.5.76.19 1.31.74 1.91 1.35C13.39 10.84 14.53 12 17 12c2.67 0 4.33-1.33 5-4-1 1.33-2.17 1.83-3.5 1.5-.76-.19-1.31-.74-1.91-1.35C15.61 7.16 14.47 6 12 6zm-5 6c-2.67 0-4.33 1.33-5 4 1-1.33 2.17-1.83 3.5-1.5.76.19 1.31.74 1.91 1.35C8.39 16.84 9.53 18 12 18c2.67 0 4.33-1.33 5-4-1 1.33-2.17 1.83-3.5 1.5-.76-.19-1.31-.74-1.91-1.35C10.61 13.16 9.47 12 7 12z" />
      </svg>
    );
  }

  if (key.includes("docker")) {
    return <Container aria-hidden="true" className={className} />;
  }
  if (key.includes("kubernetes") || key.includes("k8s")) {
    return <Box aria-hidden="true" className={className} />;
  }
  if (key.includes("github") || key.includes("git")) {
    return <GitBranch aria-hidden="true" className={className} />;
  }
  if (key.includes("aws") || key.includes("cloud")) {
    return <Cloud aria-hidden="true" className={className} />;
  }
  if (
    key.includes("postgres") ||
    key.includes("mysql") ||
    key.includes("mongo") ||
    key.includes("redis") ||
    key.includes("sql") ||
    key.includes("prisma")
  ) {
    return <Database aria-hidden="true" className={className} />;
  }
  if (key.includes("linux") || key.includes("bash") || key.includes("terminal")) {
    return <Terminal aria-hidden="true" className={className} />;
  }
  if (key.includes("node") || key.includes("nginx") || key.includes("caddy")) {
    return <Server aria-hidden="true" className={className} />;
  }
  if (key.includes("terraform") || key.includes("actions")) {
    return <Workflow aria-hidden="true" className={className} />;
  }
  if (key.includes("api") || key.includes("rest")) {
    return <Globe aria-hidden="true" className={className} />;
  }
  if (key.includes("figma")) {
    return <Layers aria-hidden="true" className={className} />;
  }
  if (key.includes("vs code") || key.includes("vscode")) {
    return <FileCode2 aria-hidden="true" className={className} />;
  }
  if (key.includes("typescript") || key.includes("javascript") || key.includes("python") || key.includes("java") || key.includes("go")) {
    return <Code2 aria-hidden="true" className={className} />;
  }
  if (key.includes("postman")) {
    return <Settings aria-hidden="true" className={className} />;
  }

  return <Cpu aria-hidden="true" className={className} />;
}
