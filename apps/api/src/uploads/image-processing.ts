import sharp from 'sharp';

/** Formats we accept from phones and cameras. Everything is re-encoded to WebP. */
const ACCEPTED_FORMATS = new Set(['jpeg', 'png', 'webp', 'avif', 'gif', 'tiff', 'heif']);

/** Longest side of a stored image, in pixels. */
export const MAX_IMAGE_SIZE = 2000;

export class UnsupportedImageError extends Error {}

/**
 * Checks that the bytes really are an image, applies the camera rotation, shrinks it to
 * MAX_IMAGE_SIZE and re-encodes it as WebP. Re-encoding drops all metadata (EXIF, GPS
 * location, camera details), which matters because cooperatives often photograph their
 * homes and villages.
 */
export async function normalizeImage(
  input: Buffer,
): Promise<{ data: Buffer; width: number; height: number }> {
  let format: string | undefined;
  try {
    format = (await sharp(input).metadata()).format;
  } catch {
    throw new UnsupportedImageError('This file is not an image.');
  }
  if (!format || !ACCEPTED_FORMATS.has(format)) {
    throw new UnsupportedImageError('Use a JPEG, PNG, WebP, AVIF or HEIC image.');
  }
  try {
    const { data, info } = await sharp(input, { animated: false, limitInputPixels: 80_000_000 })
      .rotate()
      .resize({
        width: MAX_IMAGE_SIZE,
        height: MAX_IMAGE_SIZE,
        fit: 'inside',
        withoutEnlargement: true,
      })
      .webp({ quality: 82 })
      .toBuffer({ resolveWithObject: true });
    return { data, width: info.width, height: info.height };
  } catch {
    // The header looked fine but the pixels are damaged, or the image is too large to decode.
    throw new UnsupportedImageError('This image could not be read. Try saving it again.');
  }
}
