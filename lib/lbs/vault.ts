import { z } from "zod";
import { profileSchema } from "./systems";

const choices = z.record(z.string().max(80), z.string().max(1000));
export const vaultSchema = z
  .object({
    vault_version: z.enum(["1.2.0", "1.3.0", "1.4.0", "1.5.0"]),
    profiles: z.array(profileSchema).max(100),
    innate_traits: z
      .object({ storage: z.literal("text_choices_only"), features: choices })
      .optional(),
  })
  .refine(
    (v) => new Set(v.profiles.map((p) => p.id)).size === v.profiles.length,
  );
export type Vault = z.infer<typeof vaultSchema>;
export const empty: Vault = { vault_version: "1.5.0", profiles: [] };
export const key = "tinh-ban:lbs-vault:v1";
export const knowledgeKey = "tinh-ban:kien-thuc:v1";
export const documents = z
  .array(
    z.object({
      text: z.string().min(1).max(20000),
      scope: z.string().max(40),
      active: z.boolean(),
      shared: z.boolean(),
    }),
  )
  .max(60);
export type Documents = z.infer<typeof documents>;
export function references(docs: Documents, scope: string) {
  return docs
    .filter((d) => d.active && (d.scope === "all" || d.scope === scope))
    .sort((a, b) => Number(b.shared) - Number(a.shared));
}
export function download(content: string, name: string) {
  const url = URL.createObjectURL(
    new Blob([content], { type: "application/json" }),
  );
  const link = document.createElement("a");
  link.href = url;
  link.download = name;
  link.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
export function cleanText(input: string) {
  const text = input.trim();
  if (!text || text.length > 20000) throw Error("Nhập từ 1 đến 20.000 ký tự.");
  if (!/^[a-z][\w+.-]*:/i.test(text)) return text;
  const url = new URL(text);
  if (!["https:", "http:"].includes(url.protocol))
    throw Error("Liên kết cần dùng http hoặc https.");
  url.username = "";
  url.password = "";
  return url.href;
}
