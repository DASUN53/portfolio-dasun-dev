"use client";

import * as React from "react";
import ReactMarkdown from "react-markdown";
import rehypeHighlight from "rehype-highlight";
import rehypeSanitize from "rehype-sanitize";
import { Check, Copy } from "lucide-react";

function PreBlock({ children }: React.HTMLAttributes<HTMLPreElement>) {
  const preRef = React.useRef<HTMLPreElement | null>(null);
  const [copied, setCopied] = React.useState(false);

  const handleCopy = async () => {
    const text = preRef.current?.innerText ?? "";
    if (!text) return;
    await navigator.clipboard.writeText(text);
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1800);
  };

  return (
    <div className="group relative my-6 overflow-hidden rounded-xl border border-border-strong bg-surface-2">
      <button
        type="button"
        aria-label="Copy code"
        onClick={handleCopy}
        className="absolute right-3 top-3 z-10 inline-flex items-center gap-1 rounded-md border border-border-strong bg-surface px-2.5 py-1 font-mono text-[11px] text-text-2 transition-colors hover:border-silver/60 hover:text-text cursor-pointer"
      >
        {copied ? (
          <>
            <Check className="h-3 w-3 text-silver" />
            <span>Copied</span>
          </>
        ) : (
          <>
            <Copy className="h-3 w-3" />
            <span>Copy</span>
          </>
        )}
      </button>
      <pre
        ref={preRef}
        className="overflow-x-auto p-4 font-mono text-[13px] leading-relaxed text-text"
      >
        {children}
      </pre>
    </div>
  );
}

export function MarkdownContent({ content }: { content: string }) {
  return (
    <div className="prose-portfolio space-y-5 text-[16px] leading-[1.75] text-text-2">
      <ReactMarkdown
        rehypePlugins={[rehypeSanitize, rehypeHighlight]}
        components={{
          h1: ({ children }) => (
            <h2 className="mt-10 text-2xl font-semibold tracking-tight text-text">
              {children}
            </h2>
          ),
          h2: ({ children }) => (
            <h2 className="mt-10 text-xl font-semibold tracking-tight text-text sm:text-2xl">
              {children}
            </h2>
          ),
          h3: ({ children }) => (
            <h3 className="mt-7 text-lg font-semibold text-text">{children}</h3>
          ),
          p: ({ children }) => <p className="leading-[1.75]">{children}</p>,
          ul: ({ children }) => (
            <ul className="list-disc space-y-2 pl-6">{children}</ul>
          ),
          ol: ({ children }) => (
            <ol className="list-decimal space-y-2 pl-6">{children}</ol>
          ),
          blockquote: ({ children }) => (
            <blockquote className="border-l-2 border-silver/60 pl-4 italic text-text-2">
              {children}
            </blockquote>
          ),
          a: ({ href, children }) => (
            <a
              href={href}
              target="_blank"
              rel="noopener noreferrer"
              className="text-silver underline decoration-silver/40 underline-offset-4 hover:text-text"
            >
              {children}
            </a>
          ),
          code: ({ className, children, ...props }) => {
            const isBlock = Boolean(className?.includes("language-"));
            if (isBlock) {
              return (
                <code className={className} {...props}>
                  {children}
                </code>
              );
            }
            return (
              <code
                className="rounded bg-elevated px-1.5 py-0.5 font-mono text-[0.88em] text-silver"
                {...props}
              >
                {children}
              </code>
            );
          },
          pre: ({ children }) => <PreBlock>{children}</PreBlock>,
        }}
      >
        {content}
      </ReactMarkdown>
    </div>
  );
}
