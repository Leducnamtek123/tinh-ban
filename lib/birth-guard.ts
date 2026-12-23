import type { Birth } from "./types";

export const birthLimits = {
  year: [1900, 2099],
  viewYear: [1900, 2199],
  month: [1, 12],
  hour: [0, 11],
  name: 80,
} as const;

export function daysInMonth(
  calendar: Birth["calendar"],
  year: number,
  month: number,
) {
  if (calendar === "lunar") return 30;
  return new Date(Date.UTC(year, month, 0)).getUTCDate();
}

function within(
  value: unknown,
  [min, max]: readonly [number, number],
): value is number {
  return (
    typeof value === "number" &&
    Number.isInteger(value) &&
    value >= min &&
    value <= max
  );
}

export function isBirth(value: unknown): value is Birth {
  if (!value || typeof value !== "object" || Array.isArray(value)) return false;
  const fields = value as Record<string, unknown>;
  const { name, gender, calendar, day, month, year, hour, leap, viewYear } =
    fields;
  return (
    Object.keys(fields).length === 9 &&
    typeof name === "string" &&
    // Rust strings require Unicode scalar values. A complete pair is one
    // code point in Unicode mode, so this only matches unpaired surrogates.
    !/[\uD800-\uDFFF]/u.test(name) &&
    Array.from(name).length <= birthLimits.name &&
    (gender === "nam" || gender === "nu") &&
    (calendar === "solar" || calendar === "lunar") &&
    typeof leap === "boolean" &&
    (!leap || calendar === "lunar") &&
    within(year, birthLimits.year) &&
    within(viewYear, birthLimits.viewYear) &&
    within(hour, birthLimits.hour) &&
    within(month, birthLimits.month) &&
    within(day, [1, daysInMonth(calendar, year, month)])
  );
}
