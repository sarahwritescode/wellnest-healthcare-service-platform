import { Router } from "express";
import { getDatabaseStatus } from "../config/database";

export const healthRouter = Router();

healthRouter.get("/", (_req, res) => {
  const database = getDatabaseStatus();
  const dbUp = database === "connected";

  // 200 when everything works, 503 (Service Unavailable) when the database is down.
  res.status(dbUp ? 200 : 503).json({
    success: dbUp,
    message: dbUp ? "Wellnest API is healthy" : "Wellnest API is running but the database is unavailable",
    data: {
      api: "up",
      database,
      timestamp: new Date().toISOString(),
    },
  });
});
