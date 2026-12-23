import { z } from "zod";
import { birthLimits, daysInMonth } from "./birth-guard";
import type { Birth } from "./types";

function integer(label: string, [min, max]: readonly [number, number]) {
  return z
    .string()
    .trim()
    .min(1, "Vui lòng nhập " + label + ".")
    .refine(
      (text) => /^\d+$/.test(text) && +text >= min && +text <= max,
      "Nhập " + label + " từ " + min + " đến " + max + ".",
    )
    .transform(Number);
}

const viewYear = integer("năm xem", birthLimits.viewYear);
const branch = z
  .string()
  .regex(/^(?:[0-9]|1[01])$/, "Vui lòng chọn canh giờ sinh.");
const clock = z
  .string()
  .trim()
  .regex(/^([01]\d|2[0-3]):[0-5]\d$/, "Nhập giờ từ 00:00 đến 23:59.");
function dateFields(calendar: Birth["calendar"]) {
  return z
    .object({
      day: integer("ngày sinh", [1, calendar === "solar" ? 31 : 30]),
      month: integer("tháng sinh", birthLimits.month),
      year: integer("năm sinh", birthLimits.year),
    })
    .refine((d) => d.day <= daysInMonth(calendar, d.year, d.month), {
      path: ["day"],
      message: "Ngày này không có trong tháng sinh đã chọn.",
    });
}
export function homeFields(calendar: Birth["calendar"]) {
  return dateFields(calendar).safeExtend({ hour: branch, viewYear });
}
export function quickFields(
  calendar: Birth["calendar"],
  mode: "branch" | "unknown" | "exact",
) {
  const date = z
    .string()
    .trim()
    .transform((value, ctx) => {
      if (/^\d{1,2}[./-]\d{1,2}[./-]\d{4}$/.test(value)) {
        const [day, month, year] = value.split(/[./-]/);
        const result = dateFields(calendar).safeParse({ day, month, year });
        if (result.success) return result.data;
        ctx.addIssue({
          code: "custom",
          message: result.error.issues[0].message,
        });
      } else {
        ctx.addIssue({
          code: "custom",
          message: "Nhập ngày sinh theo mẫu 15/05/1990.",
        });
      }
      return z.NEVER;
    });
  return z.object({
    name: z.string().trim().max(birthLimits.name, "Họ và tên tối đa 80 ký tự."),
    date,
    hour: mode === "branch" ? branch : mode === "exact" ? clock : z.string(),
    place: z.string().trim().max(80, "Nơi sinh tối đa 80 ký tự."),
    viewYear,
  });
}

export function fieldMessages(error?: z.ZodError) {
  const messages: Record<string, string> = {};
  for (const issue of error?.issues ?? [])
    messages[String(issue.path[0])] ??= issue.message;
  return messages;
}
