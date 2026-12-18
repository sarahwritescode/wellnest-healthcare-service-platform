import type { RequestHandler } from "express";
import { CLIENT_ORIGIN } from "../config/env";

const SAFE_METHODS = new Set(["GET", "HEAD", "OPTIONS"]);

// CSRF protection, layer 2 (layer 1 is the SameSite=Lax cookie).
// Browsers always send an Origin header on cross-site POST/PUT/PATCH/DELETE requests.
// If it is present and is not our website, we refuse. Requests without Origin
// (curl, server-to-server) are not browser-driven, so no cookie attack applies to them.
export const requireTrustedOrigin: RequestHandler = (req, res, next) => {
  const origin = req.get("origin");
  if (!SAFE_METHODS.has(req.method) && origin && origin !== CLIENT_ORIGIN) {
    res.status(403).json({ success: false, message: "Request origin not allowed" });
    return;
  }
  next();
};
