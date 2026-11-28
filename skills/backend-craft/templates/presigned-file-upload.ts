/**
 * presigned-file-upload.ts
 *
 * Reference template for presigned object-storage uploads with Magic Bytes verification.
 *
 * Engineering laws enforced:
 * 1. Direct upload: client uploads straight to S3 / Cloudflare R2 via a short-lived presigned URL.
 * 2. Size ceiling: Content-Length is strictly bounded.
 * 3. Safe object key: server derives file extension from validated MIME type, never client filename.
 * 4. Magic Bytes validation: server verifies leading binary file signatures after upload.
 */

import crypto from 'node:crypto';

export interface PresignedUrlRequest {
  fileName: string;
  fileSizeBytes: number;
  mimeType: string;
  userId: string;
}

export interface PresignedUrlResponse {
  uploadUrl: string;
  fileKey: string;
  expiresInSeconds: number;
  requiredHeaders: Record<string, string>;
}

const MAX_FILE_SIZE_BYTES = 5 * 1024 * 1024; // 5 MB
const MIME_TO_EXT: Record<string, string> = {
  'image/png': 'png',
  'image/jpeg': 'jpg',
  'image/webp': 'webp',
  'application/pdf': 'pdf'
};

const MAGIC_BYTES = {
  PNG: [0x89, 0x50, 0x4E, 0x47, 0x0D, 0x0A, 0x1A, 0x0A],
  JPEG: [0xFF, 0xD8, 0xFF],
  WEBP_RIFF: [0x52, 0x49, 0x46, 0x46],
  WEBP_HEADER: [0x57, 0x45, 0x42, 0x50],
  PDF: [0x25, 0x50, 0x44, 0x46]
};

export async function createPresignedUploadUrl(
  req: PresignedUrlRequest
): Promise<PresignedUrlResponse> {
  const { fileSizeBytes, mimeType, userId } = req;

  if (!/^[a-zA-Z0-9_-]{1,64}$/.test(userId)) {
    throw new Error('Invalid user ID for object upload path.');
  }

  const safeExt = MIME_TO_EXT[mimeType];
  if (!safeExt) {
    throw new Error(`Unsupported file type: ${mimeType}. Allowed types: PNG, JPEG, WebP, PDF.`);
  }

  if (!Number.isFinite(fileSizeBytes) || fileSizeBytes <= 0 || fileSizeBytes > MAX_FILE_SIZE_BYTES) {
    throw new Error(`File size exceeds limit (max ${MAX_FILE_SIZE_BYTES / 1024 / 1024} MB).`);
  }

  // Server derives the extension strictly from the validated MIME type
  const fileKey = `uploads/${userId}/${crypto.randomUUID()}.${safeExt}`;
  const uploadUrl = `https://storage.example.com/${fileKey}?token=${crypto.randomBytes(16).toString('hex')}`;

  return {
    uploadUrl,
    fileKey,
    expiresInSeconds: 900,
    requiredHeaders: {
      'Content-Type': mimeType,
      'Content-Length': String(Math.floor(fileSizeBytes)),
      'x-amz-server-side-encryption': 'AES256'
    }
  };
}

export type DetectedFileType = 'image/png' | 'image/jpeg' | 'image/webp' | 'application/pdf' | 'unknown';

export function detectFileTypeByMagicBytes(buffer: Buffer): DetectedFileType {
  if (!buffer || buffer.length < 12) {
    return 'unknown';
  }

  if (MAGIC_BYTES.PNG.every((byte, i) => buffer[i] === byte)) {
    return 'image/png';
  }
  if (MAGIC_BYTES.JPEG.every((byte, i) => buffer[i] === byte)) {
    return 'image/jpeg';
  }

  const isRiff = MAGIC_BYTES.WEBP_RIFF.every((byte, i) => buffer[i] === byte);
  const isWebp = MAGIC_BYTES.WEBP_HEADER.every((byte, i) => buffer[i + 8] === byte);
  if (isRiff && isWebp) {
    return 'image/webp';
  }

  if (MAGIC_BYTES.PDF.every((byte, i) => buffer[i] === byte)) {
    return 'application/pdf';
  }

  return 'unknown';
}

export async function confirmFileUpload(
  fileBuffer: Buffer,
  declaredMimeType: string
): Promise<{ success: boolean; error?: string }> {
  const actualType = detectFileTypeByMagicBytes(fileBuffer);

  if (actualType === 'unknown') {
    return {
      success: false,
      error: 'File is corrupted or has an unsupported binary signature.'
    };
  }

  if (actualType !== declaredMimeType) {
    return {
      success: false,
      error: `Content mismatch: declared ${declaredMimeType}, but magic bytes match ${actualType}.`
    };
  }

  return { success: true };
}
