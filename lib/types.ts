export type Birth = {
  name: string;
  gender: "nam" | "nu";
  calendar: "solar" | "lunar";
  day: number;
  month: number;
  year: number;
  hour: number;
  leap: boolean;
  viewYear: number;
};
export type { House, Chart, ThemeId, Evidence, ThemeReading } from "./chart";

export const example: Birth = {
  name: "Lá số mẫu",
  gender: "nam",
  calendar: "solar",
  day: 15,
  month: 5,
  year: 1990,
  hour: 4,
  leap: false,
  viewYear: 2026,
};
export const hours = [
  "Tý · 23:00–00:59",
  "Sửu · 01:00–02:59",
  "Dần · 03:00–04:59",
  "Mão · 05:00–06:59",
  "Thìn · 07:00–08:59",
  "Tỵ · 09:00–10:59",
  "Ngọ · 11:00–12:59",
  "Mùi · 13:00–14:59",
  "Thân · 15:00–16:59",
  "Dậu · 17:00–18:59",
  "Tuất · 19:00–20:59",
  "Hợi · 21:00–22:59",
];
export const formatDate = (d: Pick<Birth, "day" | "month" | "year">) =>
  [
    String(d.day).padStart(2, "0"),
    String(d.month).padStart(2, "0"),
    d.year,
  ].join("/");
