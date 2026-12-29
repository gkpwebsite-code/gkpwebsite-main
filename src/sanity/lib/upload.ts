import type { SanityClient } from "sanity";

/** Longest side, in pixels, that a photograph is uploaded at: sharper than any screen shows it. */
const MAX_SIDE = 3600;
/** Photographs lighter than this go up exactly as they are. */
const SMALL_ENOUGH = 4 * 1024 * 1024;
/** Waits between tries, in ms: long enough together to outlast a brief drop in the connection. */
const RETRY_WAITS = [2000, 5000, 10000, 20000];

/** The connection stayed down through every try. */
export class ConnectionError extends Error {}

const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

/**
 * A lighter copy of a large JPEG, so it uploads quickly on a slow connection. Anything else, or
 * a photo the browser can't redraw, is returned untouched.
 */
export async function lighten(file: File): Promise<Blob> {
  if (file.type !== "image/jpeg" || file.size <= SMALL_ENOUGH) return file;
  try {
    const photo = await createImageBitmap(file);
    const scale = Math.min(1, MAX_SIDE / Math.max(photo.width, photo.height));
    const canvas = document.createElement("canvas");
    canvas.width = Math.round(photo.width * scale);
    canvas.height = Math.round(photo.height * scale);
    const context = canvas.getContext("2d");
    if (!context) return file;
    context.imageSmoothingQuality = "high";
    context.drawImage(photo, 0, 0, canvas.width, canvas.height);
    photo.close();
    const lighter = await new Promise<Blob | null>((resolve) =>
      canvas.toBlob(resolve, "image/jpeg", 0.92),
    );
    return lighter && lighter.size < file.size ? lighter : file;
  } catch {
    return file;
  }
}

/** Sanity answered and said no (wrong format, no permission): trying again won't help. */
function isRefusal(error: unknown) {
  const status = (error as { statusCode?: number } | null)?.statusCode;
  return (
    status !== undefined && status >= 400 && status < 500 && status !== 429
  );
}

/** Uploads one file, trying again by itself when the connection drops. */
export async function uploadFile(
  client: SanityClient,
  kind: "image" | "file",
  file: File,
  waits: readonly number[] = RETRY_WAITS,
) {
  try {
    await file.slice(0, 1).arrayBuffer();
  } catch {
    throw new Error(
      "This computer couldn't open the file. If it is in iCloud, Google Drive or on an external disk, copy it to the desktop first.",
    );
  }
  const body = kind === "image" ? await lighten(file) : file;
  for (let attempt = 0; ; attempt += 1) {
    try {
      return await client.assets.upload(kind, body, {
        filename: file.name,
        contentType: body.type || undefined,
      });
    } catch (error) {
      if (isRefusal(error)) throw error;
      if (attempt >= waits.length) {
        throw new ConnectionError(
          "The internet connection dropped. Check it, then upload these again.",
        );
      }
      await wait(waits[attempt]);
    }
  }
}
