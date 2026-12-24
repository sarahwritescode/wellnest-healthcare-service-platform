// Adds DEMO doctors and free times, so the website has something to show.
// Set SEED_PASSWORD in apps/api/.env, then run: pnpm --filter @wellnest/api seed
import bcrypt from "bcryptjs";
import type { Types } from "mongoose";
import { passwordSchema, type Department, type Gender } from "@wellnest/shared";
import { connectDatabase, disconnectDatabase } from "../config/database";
import { DoctorProfile } from "../models/doctor-profile.model";
import { Slot } from "../models/slot.model";
import { User } from "../models/user.model";

// name, department, city, clinic, fee in dollars, years of experience, qualifications
const GENDER_BY_NAME: Record<string, Gender> = {
  "Dr. Farhana Rahman": "female", "Dr. Imran Chowdhury": "male", "Dr. Nusrat Jahan": "female", "Dr. Tanvir Hasan": "male",
  "Dr. Sabrina Karim": "female", "Dr. Arif Mahmud": "male", "Dr. Priya Das": "female", "Dr. Kamal Uddin": "male",
  "Dr. Mehjabin Alam": "female", "Dr. Rezaul Islam": "male",
};

const DOCTORS: [string, Department, string, string, number, number, string][] = [
  ["Dr. Farhana Rahman", "Cardiology", "Dhaka", "Greenview Heart Centre", 60, 14, "MBBS, MD (Cardiology)"],
  ["Dr. Imran Chowdhury", "Neurology", "Dhaka", "Lakeside Neuro Clinic", 70, 11, "MBBS, FCPS (Neurology)"],
  ["Dr. Nusrat Jahan", "Pediatrics", "Chattogram", "Little Steps Child Care", 35, 8, "MBBS, DCH"],
  ["Dr. Tanvir Hasan", "Dermatology", "Dhaka", "ClearSkin Studio", 45, 9, "MBBS, DDV"],
  ["Dr. Sabrina Karim", "Orthopedics", "Sylhet", "Motion Bone & Joint Care", 55, 16, "MBBS, MS (Orthopedics)"],
  ["Dr. Arif Mahmud", "General Medicine", "Dhaka", "Wellspring Family Practice", 25, 6, "MBBS"],
  ["Dr. Priya Das", "Dentistry", "Chattogram", "Bright Smile Dental", 30, 7, "BDS"],
  ["Dr. Kamal Uddin", "Cardiology", "Sylhet", "Riverside Cardiac Care", 50, 20, "MBBS, FCPS (Medicine)"],
  ["Dr. Mehjabin Alam", "General Medicine", "Rajshahi", "Sunrise Medical Point", 20, 4, "MBBS"],
  ["Dr. Rezaul Islam", "Neurology", "Chattogram", "Harbour Brain & Spine", 65, 18, "MBBS, MD (Neurology)"],
];

// The demo doctor pictures are our own cartoon drawings (apps/web/public/avatars). They are served from GitHub through the jsDelivr CDN,
// so they work even before the website itself is redeployed.
const AVATAR_BASE = process.env.AVATAR_BASE_URL ?? "https://cdn.jsdelivr.net/gh/sarahwritescode/wellnest-healthcare-service-platform@13c4f11/apps/web/public/avatars";

const password = passwordSchema.safeParse(process.env.SEED_PASSWORD);

// Makes sure the doctor has free times for each of the next 7 days (two a day). Times that already exist are left alone,
// so running the script again simply tops the calendar up.
async function addSlots(doctorId: Types.ObjectId, doctorName: string, clinicName: string, fee: number) {
  const wanted = [];
  for (let day = 1; day <= 7; day++) {
    for (const hourUtc of [4, 9]) {
      const startTime = new Date();
      startTime.setUTCDate(startTime.getUTCDate() + day);
      startTime.setUTCHours(hourUtc, 0, 0, 0);
      const endTime = new Date(startTime.getTime() + 30 * 60_000);
      wanted.push({ doctor: doctorId, doctorName, clinicName, startTime, endTime, fee, mode: hourUtc === 4 ? "in-person" : "online" });
    }
  }
  const have = await Slot.find({ doctor: doctorId, startTime: { $in: wanted.map((s) => s.startTime) } }).distinct("startTime");
  const taken = new Set(have.map((d) => d.getTime()));
  const missing = wanted.filter((s) => !taken.has(s.startTime.getTime()));
  if (missing.length) await Slot.insertMany(missing);
}

async function main(): Promise<void> {
  if (!password.success) {
    console.error("Set SEED_PASSWORD in apps/api/.env (6+ characters, with an uppercase and a lowercase letter).");
    process.exitCode = 1;
    return;
  }
  await connectDatabase();
  const passwordHash = await bcrypt.hash(password.data, 12);

  for (const [index, [name, department, city, clinicName, fee, years, qualifications]] of DOCTORS.entries()) {
    const email = `demo.doctor${index + 1}@example.com`;
    // Running the script again does not create duplicates.
    const user = (await User.findOne({ email })) ?? (await User.create({ name, email, passwordHash, role: "doctor" }));
    await DoctorProfile.updateOne(
      { user: user._id },
      {
        $setOnInsert: {
          department, city, clinicName, qualifications,
          consultationFee: fee,
          experienceYears: years,
          licenseNumber: `DEMO-${1000 + index}`,
          bio: `${name} is a demo ${department.toLowerCase()} profile. Consultations focus on clear explanations and a practical care plan.`,
          status: "approved",
        },
      },
      { upsert: true },
    );
    // Also fill the newer fields on demo doctors that were created before they existed.
    await DoctorProfile.updateOne(
      { user: user._id, gender: { $exists: false } },
      { $set: { gender: GENDER_BY_NAME[name], country: "Bangladesh", languages: ["Bengali", "English"] } },
    );
    // Give the doctor a picture if they have none (a picture a doctor uploaded themselves is never replaced).
    await DoctorProfile.updateOne(
      { user: user._id, $or: [{ imageUrl: { $exists: false } }, { imageUrl: "" }] },
      { $set: { imageUrl: `${AVATAR_BASE}/doctor-${index + 1}.svg` } },
    );
    await addSlots(user._id, name, clinicName, fee);
  }
  console.log(`${DOCTORS.length} demo doctors are ready (demo.doctor1@example.com and so on).`);
  await disconnectDatabase();
}

await main();
