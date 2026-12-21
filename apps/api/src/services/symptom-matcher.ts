import type { Department } from "@wellnest/shared";

// The assistant reads the patient's words and looks for these keywords.
// More matching keywords means a better fit for that department.
// This is a simple word match, not a diagnosis. Add or change words here to tune it.
const KEYWORDS: Record<Department, string[]> = {
  Cardiology: ["chest pain", "chest tightness", "palpitation", "heart", "blood pressure", "hypertension", "cholesterol", "shortness of breath", "breathless", "racing heart", "irregular heartbeat"],
  Neurology: ["headache", "migraine", "dizz", "vertigo", "seizure", "numb", "tingling", "memory loss", "tremor", "fainting", "stroke", "nerve", "can't sleep", "cannot sleep", "insomnia"],
  Pediatrics: ["baby", "infant", "newborn", "toddler", "my child", "my son", "my daughter", "my kid", "teething", "vaccination", "growth"],
  Dermatology: ["rash", "acne", "itch", "eczema", "psoriasis", "skin", "hair loss", "dandruff", "mole", "hives", "pimple", "wart", "fungal"],
  Orthopedics: ["back pain", "neck pain", "joint", "knee", "shoulder", "fracture", "broken bone", "sprain", "sports injury", "arthritis", "hip pain", "ankle", "bone", "spine"],
  Dentistry: ["tooth", "teeth", "toothache", "gum", "cavity", "dental", "wisdom", "braces", "bleeding gums"],
  "General Medicine": ["fever", "cold", "flu", "cough", "sore throat", "fatigue", "tired", "stomach", "nausea", "vomit", "diarrhea", "weakness", "check-up", "checkup", "body ache", "infection"],
};

// If the text mentions any of these, we show an urgent warning first.
const EMERGENCY = [
  "can't breathe", "cannot breathe", "difficulty breathing", "trouble breathing", "chest pain", "heart attack", "stroke", "unconscious",
  "seizure", "severe bleeding", "overdose", "suicid", "kill myself", "poison", "face drooping",
];

export type DepartmentMatch = { department: Department; matched: string[] };

export function analyseProblem(text: string): { emergency: boolean; matches: DepartmentMatch[] } {
  // Curly apostrophes (can’t) are turned into plain ones so "can't" still matches.
  const lower = text.toLowerCase().replace(/[\u2018\u2019]/g, "'");
  const emergency = EMERGENCY.some((phrase) => lower.includes(phrase));

  const matches = (Object.keys(KEYWORDS) as Department[])
    .map((department) => ({ department, matched: KEYWORDS[department].filter((word) => lower.includes(word)) }))
    .filter((m) => m.matched.length > 0)
    // Most matches first. A tie keeps the order of the list above.
    .sort((a, b) => b.matched.length - a.matched.length)
    .slice(0, 2);

  return { emergency, matches };
}
