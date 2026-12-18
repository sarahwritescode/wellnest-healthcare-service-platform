import type { Server } from "node:http";
import { app } from "./app";
import { env } from "./config/env";
import { connectDatabase, disconnectDatabase } from "./config/database";

let server: Server | undefined;

async function start(): Promise<void> {
  await connectDatabase();
  server = app.listen(env.PORT, () => {
    console.log(`[api] Wellnest API listening on http://localhost:${env.PORT} (${env.NODE_ENV})`);
  });
}

async function shutdown(signal: string): Promise<void> {
  console.log(`[api] ${signal} received, shutting down...`);
  server?.close();
  await disconnectDatabase();
  process.exit(0);
}

process.on("SIGINT", () => void shutdown("SIGINT"));
process.on("SIGTERM", () => void shutdown("SIGTERM"));

start().catch(() => {
  // The cause was already logged safely in connectDatabase().
  process.exit(1);
});
