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
// Read through a damaged entry without silently persisting a partial vault.
export function readVault(raw: string | null) {
  const value: unknown = raw === null ? empty : JSON.parse(raw);
  const parsed = vaultSchema.safeParse(value);
  if (parsed.success) return { saved: parsed.data, skipped: 0 };
  const source = z
    .object({ profiles: z.array(z.unknown()).max(100) })
    .passthrough()
    .parse(value);
  const profiles: Vault["profiles"] = [];
  const ids = new Set<string>();
  for (const item of source.profiles) {
    const entry = profileSchema.safeParse(item);
    if (entry.success && !ids.has(entry.data.id)) {
      profiles.push(entry.data);
      ids.add(entry.data.id);
    }
  }
  const saved = vaultSchema.parse({ ...source, profiles });
  return { saved, skipped: source.profiles.length - profiles.length };
}
export const key = "tinh-ban:lbs-vault:v1";
export const knowledgeKey = "tinh-ban:kien-thuc:v1";
export const sharedKey = "tinh-ban:kien-thuc-chung:v1";
export function accountKey(base: string, subject: string) {
  return base + ":" + encodeURIComponent(subject);
}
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
const documentText = z
  .string()
  .trim()
  .min(1, "Nhập nội dung hoặc liên kết.")
  .max(20000, "Tài liệu được dài tối đa 20.000 ký tự.")
  .transform((text, ctx) => {
    if (!/^[a-z][\w+.-]*:/i.test(text)) return text;
    if (!/^https?:\/\//i.test(text) || !URL.canParse(text)) {
      ctx.addIssue({
        code: "custom",
        message: "Nhập liên kết hợp lệ bắt đầu bằng http:// hoặc https://.",
      });
      return z.NEVER;
    }
    const url = new URL(text);
    url.username = "";
    url.password = "";
    return url.href;
  })
  .pipe(z.string().max(20000, "Liên kết quá dài sau khi chuẩn hóa."));
export function cleanText(input: string) {
  const parsed = documentText.safeParse(input);
  if (!parsed.success) throw new Error(parsed.error.issues[0].message);
  return parsed.data;
}

export const permissions = {
  store_profiles: "Lưu hồ sơ và ghi chú trên trình duyệt",
  store_innate_traits: "Lưu lựa chọn bẩm sinh bằng chữ",
  export_vault: "Xuất hồ sơ hoặc kho cá nhân ra tệp .lbs",
  analyze_photo_with_ai: "Gửi ảnh cho AI khi bấm Đọc ảnh bằng AI",
};
export type Permission = keyof typeof permissions;
const settingsKey = "tinh-ban:lbs-settings:v1";
function settings(subject: string) {
  return z
    .looseObject({ consent: z.record(z.string(), z.boolean()).optional() })
    .parse(
      JSON.parse(
        localStorage.getItem(accountKey(settingsKey, subject)) || "{}",
      ),
    );
}
export function consentFlags(subject: string) {
  return settings(subject).consent || {};
}
export function saveConsent(subject: string, flag: Permission, value: boolean) {
  const data = settings(subject);
  data.consent = { ...data.consent, [flag]: value };
  localStorage.setItem(accountKey(settingsKey, subject), JSON.stringify(data));
  return data.consent;
}
