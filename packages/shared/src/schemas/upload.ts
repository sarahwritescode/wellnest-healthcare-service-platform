import { z } from "zod";

// The biggest picture the server accepts (after the browser has already shrunk it).
export const MAX_UPLOAD_BYTES = 2 * 1024 * 1024;

// The browser sends the picture as base64 text inside JSON. Base64 is about 4/3 bigger than the file.
export const uploadSchema = z.object({
  image: z
    .string()
    .min(100, "That file is not a picture")
    .max(Math.ceil((MAX_UPLOAD_BYTES * 4) / 3) + 8, "The picture is too big (2 MB at most)")
    .regex(/^[A-Za-z0-9+/]+={0,2}$/, "That file is not a picture"),
});

export type UploadInput = z.infer<typeof uploadSchema>;
