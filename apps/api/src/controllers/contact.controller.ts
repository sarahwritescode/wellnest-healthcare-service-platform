import type { Request, Response } from "express";
import type { ContactInput } from "@wellnest/shared";
import { ContactMessage } from "../models/contact-message.model";

export async function sendMessage(req: Request, res: Response): Promise<void> {
  const { website, ...message } = req.body as ContactInput;
  // The hidden "website" box is only ever filled in by bots. We pretend it worked and save nothing.
  if (!website) await ContactMessage.create(message);
  res.status(201).json({ success: true, message: "Thank you! Your message has been sent." });
}
