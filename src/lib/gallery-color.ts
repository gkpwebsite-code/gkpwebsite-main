import type { CSSProperties } from "react";
import { colors } from "./theme";

/** Ready-made gallery backgrounds offered in Studio. White is the default (no colour saved). */
export const GALLERY_COLORS = [
  { name: "Ivory", hex: "#F7F1E6" },
  { name: "Desert sand", hex: "#EAD9B8" },
  { name: "Marigold", hex: "#F2D79A" },
  { name: "Blush", hex: "#F1DDD6" },
  { name: "Sage", hex: "#D8DECF" },
  { name: "Sky", hex: "#D9E3EA" },
  { name: "Stone", hex: "#DDD8D0" },
  { name: "Oxblood", hex: "#3E1A1C" },
  { name: "Umber", hex: "#3B2A1E" },
  { name: "Forest", hex: "#1F2F26" },
  { name: "Midnight", hex: "#1A2233" },
  { name: "Charcoal", hex: "#1C1B1A" },
] as const;

/** Smallest contrast at which the page's text and side labels stay comfortable to read. */
const MIN_CONTRAST = 4.5;

function channels(hex: string) {
  return [1, 3, 5].map((at) => parseInt(hex.slice(at, at + 2), 16));
}

function luminance(rgb: readonly number[]) {
  const [r, g, b] = rgb.map((value) => {
    const c = value / 255;
    return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

function contrast(a: readonly number[], b: readonly number[]) {
  const [x, y] = [luminance(a), luminance(b)];
  return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05);
}

/** "#rrggbb" in capitals, or null when it isn't a colour. */
export function cleanHex(value: unknown) {
  if (typeof value !== "string") return null;
  const hex = value.trim().toUpperCase();
  return /^#[0-9A-F]{6}$/.test(hex) ? hex : null;
}

/** Near-black text on light backgrounds, white on dark ones. */
export function inkOn(hex: string) {
  const ground = channels(hex);
  return contrast(ground, channels(colors.ink)) >=
    contrast(ground, channels(colors.paper))
    ? colors.ink
    : colors.paper;
}

/**
 * The logo, BACK, MENU and CONTACT show the opposite of whatever is behind them, so they fade
 * away on in-between colours. A background only works if its own opposite reads clearly on it.
 */
export function isReadableBackground(hex: string) {
  const ground = channels(hex);
  return (
    contrast(
      ground,
      ground.map((value) => 255 - value),
    ) >= MIN_CONTRAST && contrast(ground, channels(inkOn(hex))) >= MIN_CONTRAST
  );
}

/** Sets --gallery-bg and --gallery-ink for everything inside; white when no colour is chosen. */
export function galleryColorVars(background?: string) {
  const ground = background ?? colors.canvas;
  return {
    "--gallery-bg": ground,
    "--gallery-ink": inkOn(ground),
  } as CSSProperties;
}
