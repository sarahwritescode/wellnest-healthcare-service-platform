import { MAX_UPLOAD_BYTES } from "@wellnest/shared";
import { api } from "@/lib/api";

const MAX_SIDE = 1200; // pixels. Big phone photos are shrunk to this before sending.
const ALLOWED = ["image/png", "image/jpeg", "image/webp", "image/gif"];
// The file the person picks, before shrinking. Far bigger files would only freeze the browser.
const MAX_PICKED_BYTES = 15 * 1024 * 1024;

function toBase64(blob: Blob): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result).split(",")[1] ?? "");
    reader.onerror = () => reject(new Error("Could not read that file"));
    reader.readAsDataURL(blob);
  });
}

// Shrinks the picture in the browser (faster upload, and phone photos fit the 2 MB limit).
async function shrink(file: File): Promise<Blob> {
  const bitmap = await createImageBitmap(file);
  const scale = Math.min(1, MAX_SIDE / Math.max(bitmap.width, bitmap.height));
  const canvas = document.createElement("canvas");
  canvas.width = Math.round(bitmap.width * scale);
  canvas.height = Math.round(bitmap.height * scale);
  canvas.getContext("2d")?.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  bitmap.close();
  // WEBP keeps see-through backgrounds. Browsers that cannot make WEBP give a PNG instead.
  const blob = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, "image/webp", 0.85));
  if (!blob) throw new Error("Could not prepare that picture");
  return blob;
}

// Checks the file, shrinks it, sends it to our server (which sends it to ImgBB) and returns the https link.
export async function uploadImage(file: File): Promise<string> {
  if (!ALLOWED.includes(file.type)) throw new Error("Please choose a PNG, JPEG, WEBP or GIF picture");
  if (file.size > MAX_PICKED_BYTES) throw new Error("That file is too big. Please choose one under 15 MB.");

  let blob: Blob;
  try {
    blob = await shrink(file);
  } catch {
    throw new Error("That file could not be opened as a picture");
  }
  if (blob.size > MAX_UPLOAD_BYTES) throw new Error("The picture is still too big. Try a smaller one.");

  const data = await api<{ url: string }>("/uploads", { method: "POST", body: { image: await toBase64(blob) } });
  return data.url;
}
