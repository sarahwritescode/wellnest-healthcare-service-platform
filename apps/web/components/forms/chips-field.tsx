"use client";

import { useState } from "react";
import { Field } from "@/components/auth/field";
import { cn } from "@/lib/utils";

// Values are typed with commas ("MBBS, FCPS"), and the quick buttons add or remove one with a tap.
export function ChipsField({
  label,
  name,
  suggestions,
  defaultValue,
  error,
  placeholder,
  hint,
}: {
  label: string;
  name: string;
  suggestions: readonly string[];
  defaultValue?: string;
  error?: string;
  placeholder?: string;
  hint?: string;
}) {
  const [value, setValue] = useState(defaultValue ?? "");
  const items = value.split(",").map((s) => s.trim()).filter(Boolean);
  const has = (s: string) => items.some((i) => i.toLowerCase() === s.toLowerCase());

  function toggle(suggestion: string) {
    setValue((has(suggestion) ? items.filter((i) => i.toLowerCase() !== suggestion.toLowerCase()) : [...items, suggestion]).join(", "));
  }

  return (
    <div>
      <Field label={label} name={name} value={value} onChange={(e) => setValue(e.target.value)} error={error} placeholder={placeholder} autoComplete="off" />
      <div className="mt-2 flex flex-wrap gap-2" role="group" aria-label={`Quick pick: ${label}`}>
        {suggestions.map((s) => (
          <button
            key={s}
            type="button"
            aria-pressed={has(s)}
            onClick={() => toggle(s)}
            className={cn(
              "rounded-full border px-3 py-1 text-xs font-semibold transition-colors focus-visible:ring-[3px] focus-visible:ring-ring/50 focus-visible:outline-none",
              has(s) ? "border-primary bg-primary text-primary-foreground" : "bg-card text-forest hover:bg-secondary",
            )}
          >
            {s}
          </button>
        ))}
      </div>
      {hint && <p className="mt-1 text-xs text-muted-foreground">{hint}</p>}
    </div>
  );
}
