import mongoose from "mongoose";
import { env } from "./env";

export type DatabaseStatus = "connected" | "connecting" | "disconnecting" | "disconnected";

const stateNames: Record<number, DatabaseStatus> = {
  0: "disconnected",
  1: "connected",
  2: "connecting",
  3: "disconnecting",
};

export function getDatabaseStatus(): DatabaseStatus {
  return stateNames[mongoose.connection.readyState] ?? "disconnected";
}

export async function connectDatabase(): Promise<void> {
  // Log events only once, with fixed safe messages (never the URI).
  mongoose.connection.on("disconnected", () => {
    console.warn("[db] MongoDB disconnected. Mongoose will try to reconnect automatically.");
  });
  mongoose.connection.on("reconnected", () => {
    console.log("[db] MongoDB reconnected.");
  });
  mongoose.connection.on("error", (err: Error) => {
    console.error(`[db] MongoDB error: ${err.name}`);
  });

  try {
    await mongoose.connect(env.MONGODB_URI, { serverSelectionTimeoutMS: 10_000 });
    console.log(`[db] Connected to MongoDB (database: ${mongoose.connection.name}).`);
  } catch (err) {
    // err.message can contain host details, so only the error name and a hint are shown.
    const name = err instanceof Error ? err.name : "UnknownError";
    console.error(
      `[db] Could not connect to MongoDB (${name}). Check MONGODB_URI, your Atlas ` +
        "username/password, and that your IP address is allowed in Atlas Network Access.",
    );
    throw new Error("Database connection failed");
  }
}

export async function disconnectDatabase(): Promise<void> {
  await mongoose.disconnect();
}
