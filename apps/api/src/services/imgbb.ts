import { env } from "../config/env";
import { AppError } from "../utils/app-error";

// Sends one picture to ImgBB and returns its https address.
// The API key stays on the server: the browser never sees it.
export async function uploadToImgbb(base64Image: string): Promise<string> {
  if (!env.IMGBB_API_KEY) throw new AppError(503, "Picture upload is not set up yet. Paste an image link instead.");

  const form = new FormData();
  form.set("image", base64Image);

  type ImgbbAnswer = { success?: boolean; data?: { url?: string } } | null;
  let json = null as ImgbbAnswer;
  try {
    // The key is in the address as ImgBB requires. Errors below never print it.
    const response = await fetch(`https://api.imgbb.com/1/upload?key=${encodeURIComponent(env.IMGBB_API_KEY)}`, {
      method: "POST",
      body: form,
      signal: AbortSignal.timeout(20_000),
    });
    json = (await response.json().catch(() => null)) as ImgbbAnswer;
  } catch {
    throw new AppError(502, "The picture service did not answer. Please try again.");
  }

  const url = json?.success ? json.data?.url : undefined;
  // Only accept an https address on ImgBB's own domains.
  let host = "";
  try {
    const parsed = new URL(url ?? "");
    if (parsed.protocol === "https:") host = parsed.hostname;
  } catch {
    // not a URL
  }
  if (!url || !(host === "ibb.co" || host.endsWith(".ibb.co") || host.endsWith(".imgbb.com"))) {
    throw new AppError(502, "The picture could not be saved. Please try again.");
  }
  return url;
}
