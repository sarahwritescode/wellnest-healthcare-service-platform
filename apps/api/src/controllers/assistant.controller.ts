import type { Request, Response } from "express";
import type { AssistantInput } from "@wellnest/shared";
import { DoctorProfile } from "../models/doctor-profile.model";
import { User } from "../models/user.model";
import { analyseProblem } from "../services/symptom-matcher";

// Same public fields as the doctor search. License details are never sent.
const PUBLIC_FIELDS = "user department city consultationFee experienceYears qualifications clinicName bio imageUrl gender country languages";

// The patient's text is used only to work out an answer. It is not saved and not logged.
export async function suggestDoctors(req: Request, res: Response): Promise<void> {
  const { problem } = req.body as AssistantInput;
  const { emergency, matches } = analyseProblem(problem);

  // Nothing matched: start with General Medicine, the "first stop" department.
  const best = matches[0]?.department ?? "General Medicine";

  const visible = await User.find({ role: "doctor", isActive: true }).distinct("_id");
  const doctors = await DoctorProfile.find({ status: "approved", department: best, user: { $in: visible } })
    .select(PUBLIC_FIELDS)
    .sort({ experienceYears: -1, _id: 1 })
    .limit(3)
    .populate("user", "name");

  res.json({
    success: true,
    message: "Suggestions",
    data: { emergency, understood: matches.length > 0, department: best, matches, alsoConsider: matches[1]?.department ?? null, doctors },
  });
}
