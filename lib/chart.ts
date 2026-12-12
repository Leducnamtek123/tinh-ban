import { hours } from "./types";
import * as z from "zod/mini";
import type { Birth } from "./types";

const date = { day: z.int(), month: z.int(), year: z.int() };
const stars = z.array(z.string());
const house = z.object({
  branch: z.string(),
  stemBranch: z.string(),
  title: z.string(),
  topic: z.string(),
  major: stars,
  minor: stars,
  transformations: stars,
  phase: z.string(),
  body: z.boolean(),
  periodStart: z.int(),
  periodEnd: z.int(),
  activePeriod: z.boolean(),
  yearly: z.boolean(),
  reading: z.string(),
});
const evidence = z.object({
  palace: z.string(),
  branch: z.string(),
  role: z.string(),
  stars,
});
const theme = z.object({
  id: z.enum(["cong-viec", "tai-loc", "tinh-duyen"]),
  name: z.string(),
  palace: z.string(),
  insights: z
    .array(
      z.object({
        heading: z.string(),
        text: z.string(),
        evidence: z.array(evidence).check(z.minLength(1)),
      }),
    )
    .check(z.length(3)),
});
const chart = z.object({
  name: z.string(),
  solar: z.object(date),
  lunar: z.object({ ...date, leap: z.boolean() }),
  yearName: z.string(),
  monthName: z.string(),
  dayName: z.string(),
  hourName: z.string(),
  hourBranch: z.string(),
  polarity: z.string(),
  cuc: z.string(),
  destinyBranch: z.string(),
  bodyHouse: z.string(),
  viewYear: z.int(),
  age: z.int(),
  houses: z.array(house).check(z.length(12)),
  themes: z.array(theme),
});

export type Chart = z.infer<typeof chart>;
export type House = z.infer<typeof house>;
export type ThemeReading = z.infer<typeof theme>;
export type ThemeId = ThemeReading["id"];
export type Evidence = z.infer<typeof evidence>;

export function parseChart(value: unknown, birth: Birth): Chart | null {
  const parsed = chart.safeParse(value);
  if (!parsed.success) return null;
  const data = parsed.data;
  const { houses, themes } = data;
  const entered = data[birth.calendar];
  if (
    entered.year !== birth.year ||
    entered.month !== birth.month ||
    entered.day !== birth.day ||
    (birth.calendar === "lunar" && data.lunar.leap !== birth.leap) ||
    !hours[birth.hour]?.startsWith(data.hourBranch + " ·") ||
    !data.polarity.endsWith(birth.gender === "nam" ? " nam" : " nữ") ||
    data.name !== birth.name.trim() ||
    data.viewYear !== birth.viewYear ||
    !houses.some((h) => h.title === "Mệnh") ||
    new Set(houses.map((h) => h.title)).size !== 12 ||
    houses.filter((h) => h.yearly).length !== 1 ||
    (themes.length !== 0 &&
      (themes.length !== 3 || new Set(themes.map((t) => t.id)).size !== 3))
  )
    return null;

  for (const topic of themes) {
    for (const part of topic.insights) {
      for (const source of part.evidence) {
        const palace = houses.find((h) => h.title === source.palace);
        if (!palace || palace.branch !== source.branch) return null;
        const names = [
          ...palace.major,
          ...palace.minor,
          ...palace.transformations,
        ];
        if (!source.stars.every((star) => names.includes(star))) return null;
      }
    }
  }
  return data;
}

export async function requestChart(
  birth: Birth,
  signal: AbortSignal,
): Promise<Chart> {
  const response = await fetch("/api/la-so", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(birth),
    signal: AbortSignal.any([signal, AbortSignal.timeout(12000)]),
  });
  const data = await response.json();
  if (!response.ok || !data?.themes?.length) {
    throw new ChartError(
      typeof data?.error === "string" ? data.error : "Chưa lập được lá số.",
    );
  }
  const result = parseChart(data, birth);
  if (!result)
    throw new ChartError("Dữ liệu lá số chưa đầy đủ. Vui lòng thử lại.");
  return result;
}

export class ChartError extends Error {}
