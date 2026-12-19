// Creates the first admin from ADMIN_NAME, ADMIN_EMAIL and ADMIN_PASSWORD in apps/api/.env.
// Run from the project folder: pnpm --filter @wellnest/api create-admin
import bcrypt from "bcryptjs";
import { registerSchema } from "@wellnest/shared";
import { connectDatabase, disconnectDatabase } from "../config/database";
import { User } from "../models/user.model";

// The imports above have already loaded apps/api/.env.
const parsed = registerSchema.pick({ name: true, email: true, password: true }).safeParse({
  name: process.env.ADMIN_NAME,
  email: process.env.ADMIN_EMAIL,
  password: process.env.ADMIN_PASSWORD,
});

async function main(): Promise<void> {
  if (!parsed.success) {
    // Only names and rules are printed, never the values.
    for (const issue of parsed.error.issues) console.error(`ADMIN_${String(issue.path[0]).toUpperCase()}: ${issue.message}`);
    process.exitCode = 1;
    return;
  }
  const { name, email, password } = parsed.data;
  await connectDatabase();
  if (await User.exists({ email })) {
    console.log("An account with ADMIN_EMAIL already exists. Nothing was changed.");
  } else {
    await User.create({ name, email, passwordHash: await bcrypt.hash(password, 12), role: "admin" });
    console.log("Admin account created.");
  }
  await disconnectDatabase();
}

await main();
