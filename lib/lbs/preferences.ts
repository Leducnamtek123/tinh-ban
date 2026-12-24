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
export const preferenceKey = "tinh-ban:preferences:v1";
export function preferences(): Preferences {
  try {
    return preferenceSchema.parse(
      JSON.parse(localStorage.getItem(preferenceKey) || "{}"),
    );
  } catch {
    return preferenceSchema.parse({});
  }
}
