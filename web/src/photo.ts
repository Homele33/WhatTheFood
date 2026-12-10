/**
 * Phone photos are 3–10 MB. Before upload, shrink to 1600px on the long side and re-encode as
 * JPEG, which lands around 150–400 KB: small enough to keep in the one SQLite file.
 * createImageBitmap applies the EXIF rotation, so portrait shots stay upright.
 */
const MAX_EDGE = 1600;
const QUALITY = 0.82;

export async function shrinkPhoto(file: Blob): Promise<Blob> {
  const bitmap = await createImageBitmap(file, { imageOrientation: "from-image" });
  try {
    const scale = Math.min(1, MAX_EDGE / Math.max(bitmap.width, bitmap.height));
    const canvas = document.createElement("canvas");
    canvas.width = Math.round(bitmap.width * scale);
    canvas.height = Math.round(bitmap.height * scale);
    const ctx = canvas.getContext("2d")!;
    ctx.imageSmoothingQuality = "high";
    ctx.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
    return await new Promise((resolve, reject) =>
      canvas.toBlob((b) => (b ? resolve(b) : reject(new Error("encode failed"))), "image/jpeg", QUALITY),
    );
  } finally {
    bitmap.close();
  }
}

export const photoUrl = (recipeId: number, version: string) => `/api/recipes/${recipeId}/photo?v=${encodeURIComponent(version)}`;
