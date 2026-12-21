import type { Request, Response } from "express";
import { MAX_UPLOAD_BYTES, type UploadInput } from "@wellnest/shared";
import { uploadToImgbb } from "../services/imgbb";
import { AppError } from "../utils/app-error";

// The first bytes of a file say what it really is, whatever its name claims.
function looksLikeImage(bytes: Buffer): boolean {
  const starts = (hex: string, at = 0) => bytes.subarray(at, at + hex.length / 2).toString("hex") === hex;
  return (
    starts("89504e47") || // PNG
    starts("ffd8ff") || // JPEG
    starts("47494638") || // GIF
    (starts("52494646") && starts("57454250", 8)) // WEBP ("RIFF....WEBP")
  );
}

export async function uploadImage(req: Request, res: Response): Promise<void> {
  const { image } = req.body as UploadInput;
  const bytes = Buffer.from(image, "base64");
  if (bytes.length > MAX_UPLOAD_BYTES) throw new AppError(400, "The picture is too big (2 MB at most)");
  if (!looksLikeImage(bytes)) throw new AppError(400, "Only PNG, JPEG, WEBP or GIF pictures are allowed");

  const url = await uploadToImgbb(image);
  res.status(201).json({ success: true, message: "Picture uploaded", data: { url } });
}
