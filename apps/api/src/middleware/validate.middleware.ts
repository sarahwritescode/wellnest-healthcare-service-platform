import type { RequestHandler } from "express";
import type { ZodType } from "zod";

// Checks req.body against a Zod schema from @wellnest/shared.
// On success, req.body is replaced with the cleaned data (trimmed, lowercased, defaults applied,
// unknown fields removed). On failure it answers 400 and the controller never runs.
export const validateBody =
  (schema: ZodType): RequestHandler =>
  (req, res, next) => {
    const result = schema.safeParse(req.body ?? {});
    if (!result.success) {
      res.status(400).json({
        success: false,
        message: "Validation failed",
        errors: result.error.issues.map((i) => ({
          field: i.path.join("."),
          message: i.message,
        })),
      });
      return;
    }
    req.body = result.data;
    next();
  };

// Same idea for the values after "?" in the address. Express does not allow replacing req.query,
// so the cleaned values are put in res.locals.query instead.
export const validateQuery =
  (schema: ZodType): RequestHandler =>
  (req, res, next) => {
    const result = schema.safeParse(req.query);
    if (!result.success) {
      res.status(400).json({
        success: false,
        message: "Validation failed",
        errors: result.error.issues.map((i) => ({ field: i.path.join("."), message: i.message })),
      });
      return;
    }
    res.locals.query = result.data;
    next();
  };
