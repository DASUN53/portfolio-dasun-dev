import { mkdir, readFile, rm, writeFile } from "fs/promises";
import path from "path";
import type { PutObjectInput, StorageObject, StorageProvider } from "./types";

const UPLOAD_ROOT = path.resolve(process.cwd(), "storage", "uploads");

function resolveSafePath(key: string): string {
  const normalized = key.replace(/\\/g, "/").replace(/^\/+/, "");
  const resolved = path.resolve(UPLOAD_ROOT, normalized);
  if (!resolved.startsWith(UPLOAD_ROOT + path.sep)) {
    throw new Error("Invalid storage key path");
  }
  return resolved;
}

function guessContentType(key: string): string {
  const ext = path.extname(key).toLowerCase();
  switch (ext) {
    case ".webp":
      return "image/webp";
    case ".jpg":
    case ".jpeg":
      return "image/jpeg";
    case ".png":
      return "image/png";
    case ".avif":
      return "image/avif";
    case ".pdf":
      return "application/pdf";
    default:
      return "application/octet-stream";
  }
}

export class LocalStorageProvider implements StorageProvider {
  async putObject({ key, body }: PutObjectInput): Promise<void> {
    const filePath = resolveSafePath(key);
    await mkdir(path.dirname(filePath), { recursive: true });
    await writeFile(filePath, body);
  }

  async getObject(key: string): Promise<StorageObject | null> {
    try {
      const filePath = resolveSafePath(key);
      const body = await readFile(filePath);
      return {
        body,
        contentType: guessContentType(key),
      };
    } catch {
      return null;
    }
  }

  async deleteObject(key: string): Promise<void> {
    const filePath = resolveSafePath(key);
    await rm(filePath, { force: true });
  }

  getPublicUrl(key: string): string {
    const clean = key.replace(/^\/+/, "");
    return `/media/${clean}`;
  }
}
