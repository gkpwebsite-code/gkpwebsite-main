import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

const PLACE_PLACEHOLDERS = new Set(["venue name", "city", ""]);

/** A venue or city only when it's really filled in: never the "Venue Name" / "City" stand-ins. */
export function realPlace(value?: string | null) {
  return value && !PLACE_PLACEHOLDERS.has(value.trim().toLowerCase())
    ? value.trim()
    : undefined;
}
