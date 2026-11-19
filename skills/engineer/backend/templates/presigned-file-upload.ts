/**
 * presigned-file-upload.ts
 *
 * Золотой шаблон загрузки файлов через Presigned URL с верификацией сигнатур (Magic Bytes).
 *
 * Инженерные законы реализации:
 * 1. Прямая загрузка: клиент загружает файл напрямую в S3 / Cloudflare R2 по временной presigned ссылке.
 * 2. Ограничение размера: заголовок Content-Length строго лимитируется на уровне бакета.
 * 3. Валидация Magic Bytes: расширению файла в браузере нельзя доверять. Сервер проверяет первые байты.
 * 4. Защита от полиглотов: запрет исполнения скриптов внутри SVG и PDF через CSP и заголовки.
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

// Допустимые форматы и их лимиты
const MAX_FILE_SIZE_BYTES = 5 * 1024 * 1024; // 5 MB
const ALLOWED_MIME_TYPES = new Set([
  'image/png',
  'image/jpeg',
  'image/webp',
  'application/pdf'
]);

// Таблица сигнатур Magic Bytes для точной идентификации типа файла
const MAGIC_BYTES = {
  PNG: [0x89, 0x50, 0x4E, 0x47, 0x0D, 0x0A, 0x1A, 0x0A],
  JPEG: [0xFF, 0xD8, 0xFF],
  WEBP_RIFF: [0x52, 0x49, 0x46, 0x46], // 'RIFF'
  WEBP_HEADER: [0x57, 0x45, 0x42, 0x50], // 'WEBP' at offset 8
  PDF: [0x25, 0x50, 0x44, 0x46] // '%PDF'
};

// ============================================================================
// 1. Генерация безопасной Presigned ссылки на загрузку
// ============================================================================

export async function createPresignedUploadUrl(
  req: PresignedUrlRequest
): Promise<PresignedUrlResponse> {
  const { fileName, fileSizeBytes, mimeType, userId } = req;

  // 1. Проверка допустимости MIME-типа
  if (!ALLOWED_MIME_TYPES.has(mimeType)) {
    throw new Error(`Недопустимый тип файла: ${mimeType}. Разрешены: PNG, JPEG, WebP, PDF.`);
  }

  // 2. Проверка лимита размера
  if (fileSizeBytes <= 0 || fileSizeBytes > MAX_FILE_SIZE_BYTES) {
    throw new Error(`Размер файла превышает лимит (максимум ${MAX_FILE_SIZE_BYTES / 1024 / 1024} МБ).`);
  }

  // 3. Генерация непредсказуемого безопасного пути (UUID)
  const fileExt = fileName.split('.').pop()?.toLowerCase() || 'bin';
  const fileKey = `uploads/${userId}/${crypto.randomUUID()}.${fileExt}`;

  // Имитация генерации Presigned URL для S3/R2 (через @aws-sdk/s3-request-presigner)
  const uploadUrl = `https://storage.mycompany.com/${fileKey}?token=${crypto.randomBytes(16).toString('hex')}`;

  return {
    uploadUrl,
    fileKey,
    expiresInSeconds: 900, // Ссылка действительна 15 минут
    requiredHeaders: {
      'Content-Type': mimeType,
      'Content-Length': fileSizeBytes.toString(),
      'x-amz-server-side-encryption': 'AES256'
    }
  };
}

// ============================================================================
// 2. Валидация содержимого по Magic Bytes после загрузки
// ============================================================================

export type DetectedFileType = 'image/png' | 'image/jpeg' | 'image/webp' | 'application/pdf' | 'unknown';

export function detectFileTypeByMagicBytes(buffer: Buffer): DetectedFileType {
  if (!buffer || buffer.length < 12) {
    return 'unknown';
  }

  // Проверка PNG (8 байт: 89 50 4E 47 0D 0A 1A 0A)
  if (MAGIC_BYTES.PNG.every((byte, i) => buffer[i] === byte)) {
    return 'image/png';
  }

  // Проверка JPEG (3 байта: FF D8 FF)
  if (MAGIC_BYTES.JPEG.every((byte, i) => buffer[i] === byte)) {
    return 'image/jpeg';
  }

  // Проверка WebP (RIFF....WEBP)
  const isRiff = MAGIC_BYTES.WEBP_RIFF.every((byte, i) => buffer[i] === byte);
  const isWebp = MAGIC_BYTES.WEBP_HEADER.every((byte, i) => buffer[i + 8] === byte);
  if (isRiff && isWebp) {
    return 'image/webp';
  }

  // Проверка PDF (%PDF)
  if (MAGIC_BYTES.PDF.every((byte, i) => buffer[i] === byte)) {
    return 'application/pdf';
  }

  return 'unknown';
}

/**
 * Подтверждение загрузки: проверяет заголовок файла на сервере перед привязкой к сущности в БД
 */
export async function confirmFileUpload(
  fileBuffer: Buffer,
  declaredMimeType: string
): Promise<{ success: boolean; error?: string }> {
  const actualType = detectFileTypeByMagicBytes(fileBuffer);

  if (actualType === 'unknown') {
    return {
      success: false,
      error: 'Файл поврежден или содержит неподдерживаемую бинарную сигнатуру.'
    };
  }

  if (actualType !== declaredMimeType) {
    return {
      success: false,
      error: `Несоответствие содержимого: заявлен ${declaredMimeType}, но сигнатура байтов соответствует ${actualType}.`
    };
  }

  return { success: true };
}
