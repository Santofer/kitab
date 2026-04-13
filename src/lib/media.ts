import sharp from "sharp"
import path from "path"
import fs from "fs/promises"
import { nanoid } from "nanoid"

const UPLOAD_DIR = path.join(process.cwd(), "public", "uploads")

// Responsive image sizes for srcset
const RESPONSIVE_SIZES = [320, 640, 768, 1024, 1280, 1920]

export type ProcessedImage = {
  filename: string
  url: string
  mimeType: string
  size: number
  width: number
  height: number
  variants: { width: number; url: string }[]
}

/**
 * Ensure upload directory exists for a tenant
 */
async function ensureUploadDir(tenantId: string): Promise<string> {
  const dir = path.join(UPLOAD_DIR, tenantId)
  await fs.mkdir(dir, { recursive: true })
  return dir
}

/**
 * Process and save an uploaded image
 * - Converts to WebP
 * - Generates responsive sizes
 * - Returns metadata
 */
export async function processImage(
  buffer: Buffer,
  originalName: string,
  tenantId: string
): Promise<ProcessedImage> {
  const dir = await ensureUploadDir(tenantId)
  const id = nanoid(12)
  const baseName = `${id}-${sanitizeFilename(originalName)}`
  const webpName = baseName.replace(/\.[^.]+$/, ".webp")

  // Get original image metadata
  const metadata = await sharp(buffer).metadata()
  const originalWidth = metadata.width || 1920
  const originalHeight = metadata.height || 1080

  // Save WebP version (main)
  const mainBuffer = await sharp(buffer)
    .webp({ quality: 85 })
    .toBuffer()

  const mainPath = path.join(dir, webpName)
  await fs.writeFile(mainPath, mainBuffer)

  // Generate responsive variants
  const variants: { width: number; url: string }[] = []

  for (const size of RESPONSIVE_SIZES) {
    if (size >= originalWidth) continue // Don't upscale

    const variantName = webpName.replace(".webp", `-${size}w.webp`)
    const variantBuffer = await sharp(buffer)
      .resize(size, null, { withoutEnlargement: true })
      .webp({ quality: 80 })
      .toBuffer()

    const variantPath = path.join(dir, variantName)
    await fs.writeFile(variantPath, variantBuffer)

    variants.push({
      width: size,
      url: `/uploads/${tenantId}/${variantName}`,
    })
  }

  return {
    filename: webpName,
    url: `/uploads/${tenantId}/${webpName}`,
    mimeType: "image/webp",
    size: mainBuffer.length,
    width: originalWidth,
    height: originalHeight,
    variants,
  }
}

/**
 * Save a non-image file (PDF, etc.)
 */
export async function saveFile(
  buffer: Buffer,
  originalName: string,
  mimeType: string,
  tenantId: string
): Promise<{ filename: string; url: string; size: number }> {
  const dir = await ensureUploadDir(tenantId)
  const id = nanoid(12)
  const filename = `${id}-${sanitizeFilename(originalName)}`
  const filePath = path.join(dir, filename)

  await fs.writeFile(filePath, buffer)

  return {
    filename,
    url: `/uploads/${tenantId}/${filename}`,
    size: buffer.length,
  }
}

/**
 * Delete a file from uploads
 */
export async function deleteFile(
  tenantId: string,
  filename: string
): Promise<void> {
  const filePath = path.join(UPLOAD_DIR, tenantId, filename)
  try {
    await fs.unlink(filePath)
  } catch {
    // File might not exist, that's ok
  }

  // Also try to delete responsive variants
  const baseName = filename.replace(".webp", "")
  for (const size of RESPONSIVE_SIZES) {
    try {
      await fs.unlink(path.join(UPLOAD_DIR, tenantId, `${baseName}-${size}w.webp`))
    } catch {
      // Variant might not exist
    }
  }
}

/**
 * Sanitize filename for safe storage
 */
function sanitizeFilename(name: string): string {
  return name
    .toLowerCase()
    .replace(/[^a-z0-9.-]/g, "-")
    .replace(/-+/g, "-")
    .replace(/^-|-$/g, "")
}
