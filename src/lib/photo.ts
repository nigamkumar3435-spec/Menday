import "server-only";

import { MAX_PHOTO_BYTES } from "@/lib/constants";

export type DetectedImage = {
  mime: "image/jpeg" | "image/png" | "image/webp";
  ext: "jpg" | "png" | "webp";
};

/**
 * Identify an image from its first bytes instead of trusting the browser's
 * file name or MIME type. Only the three formats we accept are recognised.
 */
export function detectImageType(bytes: Uint8Array): DetectedImage | null {
  if (bytes.length >= 3 && bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff) {
    return { mime: "image/jpeg", ext: "jpg" };
  }
  const png = [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a];
  if (bytes.length >= png.length && png.every((byte, index) => bytes[index] === byte)) {
    return { mime: "image/png", ext: "png" };
  }
  const riff = [0x52, 0x49, 0x46, 0x46];
  const webp = [0x57, 0x45, 0x42, 0x50];
  if (
    bytes.length >= 12 &&
    riff.every((byte, index) => bytes[index] === byte) &&
    webp.every((byte, index) => bytes[8 + index] === byte)
  ) {
    return { mime: "image/webp", ext: "webp" };
  }
  return null;
}

export type PhotoReadResult =
  | { ok: true; bytes: Uint8Array; mime: DetectedImage["mime"]; ext: DetectedImage["ext"] }
  | { ok: false; error: string };

export async function readPhotoUpload(file: File): Promise<PhotoReadResult> {
  if (file.size === 0) {
    return { ok: false, error: "Choose a photo to upload." };
  }
  if (file.size > MAX_PHOTO_BYTES) {
    return { ok: false, error: "Photos must be 5 MB or smaller." };
  }

  const bytes = new Uint8Array(await file.arrayBuffer());
  const detected = detectImageType(bytes);
  if (!detected) {
    return { ok: false, error: "Upload a JPG, PNG or WebP image." };
  }

  return { ok: true, bytes, ...detected };
}
