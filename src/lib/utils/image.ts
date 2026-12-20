import imageCompression from "browser-image-compression";

const MAX_SIZE_MB = 0.2; // ~200 KB objetivo
const MAX_DIMENSION_PX = 1200;

export interface CompressedImageResult {
  file: File;
  originalSizeKB: number;
  compressedSizeKB: number;
}

export async function compressProductImage(
  file: File
): Promise<CompressedImageResult> {
  const originalSizeKB = Math.round(file.size / 1024);

  const compressedBlob = await imageCompression(file, {
    maxSizeMB: MAX_SIZE_MB,
    maxWidthOrHeight: MAX_DIMENSION_PX,
    useWebWorker: true,
    fileType: "image/webp",
    initialQuality: 0.82,
  });

  const baseName = file.name.replace(/\.[^.]+$/, "").replace(/[^a-zA-Z0-9_-]/g, "-");
  const safeBaseName = baseName || "producto";
  const webpFile = new File([compressedBlob], `${safeBaseName}.webp`, {
    type: "image/webp",
    lastModified: Date.now(),
  });

  const compressedSizeKB = Math.max(1, Math.round(webpFile.size / 1024));

  return {
    file: webpFile,
    originalSizeKB,
    compressedSizeKB,
  };
}

export function generateStorageFileName(originalName: string): string {
  const clean = originalName
    .toLowerCase()
    .replace(/\.[^.]+$/, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "")
    .slice(0, 40);
  const random = Math.random().toString(36).slice(2, 8);
  return `${Date.now()}-${random}-${clean || "producto"}.webp`;
}
