import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

// Joins CSS class names. If two Tailwind classes conflict, the last one wins.
export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}
