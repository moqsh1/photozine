import { clamp } from "@/lib/photobook/types";

export const ADJUST_FIELDS = [
  { key: "exposure", label: "Exposure", min: -100, max: 100 },
  { key: "brilliance", label: "Brilliance", min: -100, max: 100 },
  { key: "highlights", label: "Highlights", min: -100, max: 100 },
  { key: "shadows", label: "Shadows", min: -100, max: 100 },
  { key: "brightness", label: "Brightness", min: -100, max: 100 },
  { key: "contrast", label: "Contrast", min: -100, max: 100 },
  { key: "blackPoint", label: "Black point", min: -100, max: 100 },
  { key: "saturation", label: "Saturation", min: -100, max: 100 },
  { key: "vibrance", label: "Vibrance", min: -100, max: 100 },
  { key: "warmth", label: "Warmth", min: -100, max: 100 },
  { key: "tint", label: "Tint", min: -100, max: 100 },
  { key: "sharpness", label: "Sharpness", min: 0, max: 100 },
  { key: "definition", label: "Definition", min: 0, max: 100 },
  { key: "noise", label: "Noise reduction", min: 0, max: 100 },
  { key: "vignette", label: "Vignette", min: 0, max: 100 },
] as const;

export type AdjustKey = (typeof ADJUST_FIELDS)[number]["key"];
export type Adjust = Record<AdjustKey, number>;

export function emptyAdjust(): Adjust {
  return {
    exposure: 0,
    brilliance: 0,
    highlights: 0,
    shadows: 0,
    brightness: 0,
    contrast: 0,
    blackPoint: 0,
    saturation: 0,
    vibrance: 0,
    warmth: 0,
    tint: 0,
    sharpness: 0,
    definition: 0,
    noise: 0,
    vignette: 0,
  };
}

export function readAdjust(value: unknown): Adjust | undefined {
  if (!value || typeof value !== "object") return undefined;
  const raw = value as Partial<Record<AdjustKey, unknown>>;
  const next = emptyAdjust();
  let used = false;
  for (const field of ADJUST_FIELDS) {
    const n = Number(raw[field.key]);
    if (!Number.isFinite(n) || n === 0) continue;
    next[field.key] = clamp(n, field.min, field.max);
    used = true;
  }
  return used ? next : undefined;
}

export function mergeAdjust(current: Adjust | undefined, patch: Partial<Adjust>): Adjust | undefined {
  const next = { ...(current ?? emptyAdjust()), ...patch };
  for (const field of ADJUST_FIELDS) next[field.key] = clamp(Number(next[field.key]) || 0, field.min, field.max);
  return readAdjust(next);
}

/** CSS filter approximating the iPhone Photos adjustment stack. */
export function adjustFilter(adjust: Adjust | undefined): string | undefined {
  const a = adjust ?? emptyAdjust();
  if (!readAdjust(a)) return undefined;
  const brightness =
    1 + a.brightness / 180 + a.exposure / 140 + a.brilliance / 220 + a.shadows / 280 - a.highlights / 400 - a.blackPoint / 500;
  const contrast = 1 + a.contrast / 160 + a.blackPoint / 220 + a.definition / 240 + a.sharpness / 280 - Math.abs(a.brilliance) / 900;
  const saturate = Math.max(0, 1 + a.saturation / 100 + a.vibrance / 180 + a.brilliance / 260);
  const sepia = Math.max(0, a.warmth) / 260;
  const hue = a.tint * 0.45 - Math.max(0, a.warmth) * 0.12;
  const blur = a.noise / 70;
  const parts = [`brightness(${brightness.toFixed(3)})`, `contrast(${Math.max(0, contrast).toFixed(3)})`, `saturate(${saturate.toFixed(3)})`];
  if (sepia > 0.01) parts.push(`sepia(${sepia.toFixed(3)})`);
  if (Math.abs(hue) > 0.3) parts.push(`hue-rotate(${hue.toFixed(2)}deg)`);
  if (blur > 0.04) parts.push(`blur(${blur.toFixed(2)}px)`);
  return parts.join(" ");
}

export function vignetteStrength(adjust: Adjust | undefined): number {
  return Math.max(0, Math.min(100, adjust?.vignette ?? 0)) / 100;
}

function percentile(sorted: number[], p: number) {
  const index = Math.min(sorted.length - 1, Math.max(0, Math.round((sorted.length - 1) * p)));
  return sorted[index] ?? 0;
}

/** A gentle iPhone-style auto correction from the photo itself. */
export async function suggestAdjust(blob: Blob): Promise<Adjust> {
  const next = emptyAdjust();
  const bitmap = await createImageBitmap(blob);
  try {
    const size = 48;
    const canvas = document.createElement("canvas");
    canvas.width = size;
    canvas.height = size;
    const ctx = canvas.getContext("2d", { willReadFrequently: true });
    if (!ctx) return next;
    ctx.drawImage(bitmap, 0, 0, size, size);
    const pixels = ctx.getImageData(0, 0, size, size).data;
    const lights: number[] = [];
    let red = 0;
    let green = 0;
    let blue = 0;
    let sat = 0;
    const count = pixels.length / 4;
    for (let i = 0; i < pixels.length; i += 4) {
      const r = pixels[i] / 255;
      const g = pixels[i + 1] / 255;
      const b = pixels[i + 2] / 255;
      lights.push(0.2126 * r + 0.7152 * g + 0.0722 * b);
      red += r;
      green += g;
      blue += b;
      const max = Math.max(r, g, b);
      const min = Math.min(r, g, b);
      sat += max === 0 ? 0 : (max - min) / max;
    }
    lights.sort((a, b) => a - b);
    const shadow = percentile(lights, 0.08);
    const mid = percentile(lights, 0.5);
    const high = percentile(lights, 0.92);
    const spread = high - shadow;
    red /= count;
    green /= count;
    blue /= count;
    sat /= count;
    next.exposure = clamp((0.5 - mid) * 90, -40, 40);
    next.brightness = clamp((0.48 - mid) * 40, -25, 25);
    next.brilliance = clamp((0.46 - mid) * 35 + (0.22 - sat) * 20, -30, 30);
    next.shadows = clamp(shadow < 0.08 ? (0.1 - shadow) * 280 : shadow > 0.2 ? (0.16 - shadow) * 120 : 0, -40, 50);
    next.highlights = clamp(high > 0.9 ? (0.88 - high) * 220 : (0.82 - high) * 40, -45, 20);
    next.contrast = clamp(spread < 0.62 ? (0.72 - spread) * 90 : (0.78 - spread) * 30, -20, 35);
    next.blackPoint = clamp(shadow > 0.14 ? (shadow - 0.1) * 140 : 0, 0, 30);
    next.vibrance = clamp((0.28 - sat) * 90, -15, 35);
    next.saturation = clamp((0.22 - sat) * 30, -10, 18);
    next.warmth = clamp((blue - red) * 45, -25, 25);
    next.tint = clamp(((red + blue) / 2 - green) * 35, -20, 20);
    next.sharpness = 16;
    next.definition = 12;
    for (const field of ADJUST_FIELDS) next[field.key] = Math.round(clamp(next[field.key], field.min, field.max));
    return next;
  } finally {
    bitmap.close();
  }
}
