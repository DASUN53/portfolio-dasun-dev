"use client";

import * as React from "react";
import Image from "next/image";
import { Upload, X } from "lucide-react";
import { cn } from "@/lib/utils";

export interface UploadedMediaResult {
  id: string;
  url: string;
  mimeType: string;
  alt: string | null;
}

export interface ImageUploadFieldProps {
  label: string;
  valueUrl?: string | null;
  accept?: string;
  onUploaded: (media: UploadedMediaResult) => void;
  onClear?: () => void;
}

export function ImageUploadField({
  label,
  valueUrl,
  accept = "image/jpeg,image/png,image/webp,image/avif",
  onUploaded,
  onClear,
}: ImageUploadFieldProps) {
  const inputRef = React.useRef<HTMLInputElement | null>(null);
  const [dragging, setDragging] = React.useState(false);
  const [uploading, setUploading] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);
  const [altText, setAltText] = React.useState("");

  const uploadFile = async (file: File) => {
    setError(null);
    setUploading(true);
    try {
      const formData = new FormData();
      formData.append("file", file);
      if (altText.trim()) formData.append("alt", altText.trim());

      const res = await fetch("/api/admin/uploads", {
        method: "POST",
        body: formData,
      });
      const json = (await res.json()) as {
        ok: boolean;
        data?: UploadedMediaResult;
        error?: { message: string };
      };

      if (!res.ok || !json.ok || !json.data) {
        setError(json.error?.message ?? "Upload failed");
        return;
      }
      onUploaded(json.data);
    } catch {
      setError("Network error during upload");
    } finally {
      setUploading(false);
    }
  };

  return (
    <div className="flex flex-col gap-2">
      <span className="font-mono text-xs uppercase tracking-[0.12em] text-text-2">
        {label}
      </span>

      <input
        type="text"
        value={altText}
        onChange={(e) => setAltText(e.target.value)}
        placeholder="Optional alt text / description"
        className="w-full rounded-lg border border-border-strong bg-surface-2 px-3 py-1.5 text-xs text-text placeholder:text-text-muted focus:border-silver focus:outline-none"
      />

      {valueUrl ? (
        <div className="relative overflow-hidden rounded-xl border border-border-strong bg-surface-2 p-2">
          {valueUrl.endsWith(".pdf") ? (
            <div className="flex items-center justify-between px-3 py-2 font-mono text-xs text-silver">
              <span>PDF uploaded: {valueUrl}</span>
            </div>
          ) : (
            <div className="relative aspect-[16/9] w-full overflow-hidden rounded-lg">
              <Image
                src={valueUrl}
                alt={altText || label}
                fill
                sizes="480px"
                className="object-cover"
              />
            </div>
          )}
          {onClear ? (
            <button
              type="button"
              aria-label="Remove uploaded file"
              onClick={onClear}
              className="absolute right-3 top-3 flex h-7 w-7 items-center justify-center rounded-full border border-border-strong bg-bg/90 text-text-2 hover:text-text cursor-pointer"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          ) : null}
        </div>
      ) : null}

      <div
        onDragOver={(e) => {
          e.preventDefault();
          setDragging(true);
        }}
        onDragLeave={() => setDragging(false)}
        onDrop={(e) => {
          e.preventDefault();
          setDragging(false);
          const file = e.dataTransfer.files?.[0];
          if (file) void uploadFile(file);
        }}
        onClick={() => inputRef.current?.click()}
        className={cn(
          "flex cursor-pointer flex-col items-center justify-center gap-2 rounded-xl border border-dashed px-4 py-5 text-center transition-colors",
          dragging
            ? "border-silver bg-elevated/60"
            : "border-border-strong bg-surface-2/60 hover:border-silver/60"
        )}
      >
        <Upload className="h-4 w-4 text-silver" />
        <p className="text-xs text-text-2">
          {uploading
            ? "Uploading & optimizing..."
            : "Drag & drop or click to upload"}
        </p>
        <input
          ref={inputRef}
          type="file"
          accept={accept}
          className="hidden"
          onChange={(e) => {
            const file = e.target.files?.[0];
            if (file) void uploadFile(file);
          }}
        />
      </div>

      {error ? <p className="text-xs text-silver">{error}</p> : null}
    </div>
  );
}
