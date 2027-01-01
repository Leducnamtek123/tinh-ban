import { z } from "zod";
import { options } from "./systems";
export const preferenceSchema = z.object({
  font: z.enum(["vua", "lon", "rat-lon"]).default("vua"),
  dock: z.enum(["luon", "tu-an", "an"]).default("luon"),
  length: z.enum(["ngan", "vua", "chi-tiet"]).default("vua"),
  first: z.enum(["la-so", "menh-thu", "dai-van"]).default("la-so"),
  hidden: z.boolean().default(false),
  calc: options.prefault({}),
  display: z.string().trim().max(60).default(""),
});
export type Preferences = z.infer<typeof preferenceSchema>;
export function preferenceKey(subject?: string) {
  const key = "tinh-ban:preferences:v1";
  return subject ? key + ":" + encodeURIComponent(subject) : key;
}
export function preferences(subject?: string): Preferences {
  if (!subject) return preferenceSchema.parse({});
  try {
    return preferenceSchema.parse(
      JSON.parse(localStorage.getItem(preferenceKey(subject)) || "{}"),
    );
  } catch {
    return preferenceSchema.parse({});
  }
}
