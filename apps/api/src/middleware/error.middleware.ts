import type { ErrorRequestHandler } from "express";
import { env } from "../config/env";

// Express recognises an error handler by its 4 arguments, so `_next` must stay.
export const errorHandler: ErrorRequestHandler = (err, _req, res, _next) => {
  const status =
    typeof err?.status === "number" && err.status >= 400 && err.status < 600 ? err.status : 500;

  // Full details go to the server log only, never to the client.
  if (status >= 500) {
    console.error("[error]", err instanceof Error ? err.stack : err);
  }

  res.status(status).json({
    success: false,
    message: status >= 500 ? "Something went wrong on our side" : (err.message ?? "Request failed"),
    ...(env.NODE_ENV === "development" && status >= 500 && err instanceof Error
      ? { debug: err.message }
      : {}),
  });
};
