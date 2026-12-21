import { Baby, Bone, Brain, HeartPulse, Smile, Sparkles, Stethoscope, type LucideIcon } from "lucide-react";
import type { Department } from "@wellnest/shared";

// The icon and the words shown for each department. Used by the home page and the Departments page.
export const DEPARTMENT_INFO: Record<Department, { icon: LucideIcon; text: string; reasons: string[] }> = {
  Cardiology: {
    icon: HeartPulse,
    text: "Heart health, blood pressure and check-ups.",
    reasons: ["Chest discomfort", "High blood pressure", "Heart check-up", "Palpitations"],
  },
  Neurology: {
    icon: Brain,
    text: "Headaches, nerves, sleep and memory.",
    reasons: ["Frequent headaches", "Dizziness", "Numbness or tingling", "Sleep problems"],
  },
  Pediatrics: {
    icon: Baby,
    text: "Gentle care for babies, children and teens.",
    reasons: ["Fever and infections", "Growth check-ups", "Vaccinations", "Childhood allergies"],
  },
  Dermatology: {
    icon: Sparkles,
    text: "Skin, hair and nail concerns.",
    reasons: ["Acne", "Rashes and eczema", "Hair loss", "Skin check"],
  },
  Orthopedics: {
    icon: Bone,
    text: "Bones, joints, sports injuries and back pain.",
    reasons: ["Back or neck pain", "Joint pain", "Sports injuries", "Fractures"],
  },
  Dentistry: {
    icon: Smile,
    text: "Cleanings, fillings and a healthy smile.",
    reasons: ["Toothache", "Cleaning", "Fillings", "Gum care"],
  },
  "General Medicine": {
    icon: Stethoscope,
    text: "A first stop for everyday health questions.",
    reasons: ["Cold and flu", "Fever", "General check-up", "Not sure where to start"],
  },
};
