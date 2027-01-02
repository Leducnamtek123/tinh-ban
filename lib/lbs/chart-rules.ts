import { formatDate, type Chart } from "../types";
import { branches, ziPeriod, schools, type Profile } from "./systems";
import type { Result } from "./compute";
import { capSao } from "./dictionary/tu-dien-chi-tiet";
import { excluded } from "./ai-bridge";
import { chartLords } from "./interpretation";
import { majorStar } from "./stars";

export const ziLabels = {
  unknown: "Chưa rõ đầu hay cuối ngày",
  early: "Tý sớm · 00:00–00:59",
  late: "Tý muộn · 23:00–23:59",
};

export function hourLabel(profile: Profile) {
  if (profile.mode === "unknown") return "Chưa biết giờ sinh";
  if (profile.mode === "exact") return profile.time;
  const period = ziPeriod(profile);
  if (period === "unknown") return "Tý · chưa rõ đầu hay cuối ngày";
  if (period) return ziLabels[period];
  return branches[profile.birth.hour];
}

export function lunarLabel(chart: Chart) {
  return formatDate(chart.lunar) + (chart.lunar.leap ? " nhuận" : "");
}
export function calculationNote(result: Result, hidden: boolean) {
  const { profile, chart, dates } = result;
  if (!chart) return "";
  const rule =
    "Tử Vi đổi ngày lúc " + profile.calc_options.tuvi_day_start + ".";
  if (hidden) return rule;
  const shifted = formatDate(dates.solar) !== formatDate(chart.solar);
  const reason =
    ziPeriod(profile) === "unknown"
      ? "Chưa rõ đầu hay cuối giờ Tý. Tạm dùng ngày đã nhập. "
      : shifted
        ? "Tý muộn, chuyển sang ngày kế tiếp. "
        : "";
  return (
    rule +
    " " +
    reason +
    "Ngày an sao " +
    formatDate(chart.solar) +
    " · " +
    lunarLabel(chart) +
    " âm."
  );
}

// Only describe placements that can be checked against the displayed chart.
export function chartPatterns(chart: Chart) {
  const patterns: string[] = [];
  for (const house of chart.houses) {
    if (excluded.includes(house.title)) continue;
    const [a, b] = house.major;
    const description = b && capSao(a, b);
    if (description)
      patterns.push(
        house.title +
          " tại " +
          house.branch +
          " · " +
          a +
          " và " +
          b +
          " đồng cung. " +
          description,
      );
  }
  const destiny = chart.houses.find((h) => h.title === "Mệnh")!;
  if (!destiny.major.length)
    patterns.push(
      "Mệnh vô chính diệu · Cung Mệnh tại " +
        destiny.branch +
        " không có chính tinh.",
    );
  const trine = chart.houses.filter((h) =>
    ["Mệnh", "Tài Bạch", "Quan Lộc"].includes(h.title),
  );
  const groups = [
    ["Sát Phá Tham", ["Thất Sát", "Phá Quân", "Tham Lang"]],
    [
      "Cơ Nguyệt Đồng Lương",
      ["Thiên Cơ", "Thái Âm", "Thiên Đồng", "Thiên Lương"],
    ],
    ["Tử Phủ Vũ Tướng", ["Tử Vi", "Thiên Phủ", "Vũ Khúc", "Thiên Tướng"]],
  ] as const;
  for (const [name, stars] of groups) {
    const found = stars.map(
      (star) => trine.find((h) => h.major.includes(star))?.title,
    );
    if (found.every(Boolean))
      patterns.push(
        name +
          " trong tam hợp Mệnh · " +
          stars.map((star, i) => star + " ở " + found[i]).join(", ") +
          ".",
      );
  }
  return patterns;
}

export function compareCharts(first: Result, second: Result) {
  const rows: [string, string, string][] = [];
  function add(label: string, read: (r: Result) => string) {
    rows.push([label, read(first), read(second)]);
  }
  add("Giờ sinh", (r) => hourLabel(r.profile));
  add("Đổi ngày", (r) => r.profile.calc_options.tuvi_day_start);
  add("Lịch", (r) =>
    r.profile.calc_options.lunar_meridian === "utc7"
      ? "Việt Nam"
      : "Trung Quốc",
  );
  add("Trường phái", (r) => schools[r.profile.calc_options.tuvi_school]);
  add("Âm lịch an sao", (r) => lunarLabel(r.chart!));
  add("Mệnh tại", (r) => r.chart!.destinyBranch);
  add("Thân cư", (r) => r.chart!.bodyHouse);
  add("Cục", (r) => r.chart!.cuc);
  add("Chủ Mệnh", (r) => chartLords(r.chart!).lord);
  add("Tứ Hóa năm sinh", (r) =>
    r
      .chart!.houses.flatMap((h) =>
        h.transformations.map(
          (t) => t + " · " + h.title + " (" + h.branch + ")",
        ),
      )
      .join("\n"),
  );
  for (const house of first.chart!.houses) {
    add(house.title, (r) => {
      const h = r.chart!.houses.find((x) => x.title === house.title)!;
      return (
        h.branch +
        " · " +
        (h.major.map((star) => majorStar(star, h.branch).label).join(", ") ||
          "Vô chính diệu")
      );
    });
  }
  return rows;
}
