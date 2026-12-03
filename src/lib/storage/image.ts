import sharp from "sharp";

export const MAX_IMAGE_BYTES = 5 * 1024 * 1024; // 5 MB
export const MAX_PDF_BYTES = 10 * 1024 * 1024; // 10 MB

export type DetectedMime =
  | "image/jpeg"
  | "image/png"
  | "image/webp"
  | "image/avif"
  | "application/pdf";

/**
 * Inspects file magic bytes instead of trusting file extensions or headers.
 * Rejects SVG and unknown binary formats.
 */
export function detectMimeFromBytes(buffer: Buffer): DetectedMime | null {
  if (buffer.length < 12) return null;

  // PDF: %PDF-
  if (
    buffer[0] === 0x25 &&
    buffer[1] === 0x50 &&
    buffer[2] === 0x44 &&
    buffer[3] === 0x46 &&
    buffer[4] === 0x2d
  ) {
    return "application/pdf";
  }

  // JPEG: FF D8 FF
  if (buffer[0] === 0xff && buffer[1] === 0xd8 && buffer[2] === 0xff) {
    return "image/jpeg";
  }

  // PNG: 89 50 4E 47 0D 0A 1A 0A
  if (
    buffer[0] === 0x89 &&
    buffer[1] === 0x50 &&
    buffer[2] === 0x4e &&
    buffer[3] === 0x47 &&
    buffer[4] === 0x0d &&
    buffer[5] === 0x0a &&
    buffer[6] === 0x1a &&
    buffer[7] === 0x0a
  ) {
    return "image/png";
  }

  // WebP: RIFF....WEBP
  if (
    buffer.subarray(0, 4).toString("ascii") === "RIFF" &&
    buffer.subarray(8, 12).toString("ascii") === "WEBP"
  ) {
    return "image/webp";
  }

  // AVIF: ....ftypavif or ....ftypavis
  if (buffer.subarray(4, 8).toString("ascii") === "ftyp") {
    const brand = buffer.subarray(8, 12).toString("ascii");
    if (brand === "avif" || brand === "avis") {
      return "image/avif";
    }
  }

  return null;
}

export interface ProcessedImage {
  mainBuffer: Buffer;
  thumbBuffer: Buffer;
  mimeType: "image/webp";
  width: number;
  height: number;
}

/**
 * Re-encodes uploaded images with sharp to strip EXIF metadata,
 * constrain max dimension to 2000px, and produce a 480px thumbnail.
 */
export async function processUploadedImage(
  buffer: Buffer
): Promise<ProcessedImage> {
  const mainPipeline = sharp(buffer)
    .rotate()
    .resize({ width: 2000, height: 2000, fit: "inside", withoutEnlargement: true })
    .webp({ quality: 86 });

  const { data: mainBuffer, info } = await mainPipeline.toBuffer({
    resolveWithObject: true,
  });

  const thumbBuffer = await sharp(mainBuffer)
    .resize({ width: 480, height: 480, fit: "inside", withoutEnlargement: true })
    .webp({ quality: 80 })
    .toBuffer();

  return {
    mainBuffer,
    thumbBuffer,
    mimeType: "image/webp",
    width: info.width,
    height: info.height,
  };
}
