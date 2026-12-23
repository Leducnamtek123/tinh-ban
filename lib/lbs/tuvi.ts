import { majorStar } from "./stars";
import type { Chart, House } from "../types";
import type { Result } from "./compute";
import { branches, stems, topics } from "./systems";
import { overview, palaceReading, originPalace } from "./interpretation";
import { excluded } from "./ai-bridge";
export function changes(result: Result, stem: number) {
  const houses = result.chart?.houses || [];
  return result.transformations[stem].map((star, i) => {
    const target = houses.find(
      (h) => h.major.includes(star) || h.minor.includes(star),
    );
    return { star, mark: ["Lộc", "Quyền", "Khoa", "Kỵ"][i], target };
  });
}
export function schoolReading(result: Result, house: House) {
  const chart = result.chart!;
  const school = result.profile.calc_options.tuvi_school;
  const all = chart.houses;
  const i = all.indexOf(house);
  const opposite = (h: House) => all[(all.indexOf(h) + 6) % 12];
  if (school === "tam_hop") {
    return [house, all[(i + 4) % 12], all[(i + 8) % 12], opposite(house)].map(
      (h) =>
        h.title +
        " tại " +
        h.branch +
        " · " +
        (h.major.join(", ") || "Vô chính diệu"),
    );
  }
  if (school === "nam_phai" || school === "van_dang")
    return [
      "Nam phái và Vân Đằng dùng chung quy tắc an sao.",
      ...all.flatMap((h) => h.transformations.map((t) => h.title + " · " + t)),
    ];
  const origin = originPalace(chart);
  const source =
    school === "kham_thien" && origin
      ? ["Lai nhân cung " + origin.title + " · " + origin.stemBranch]
      : [];
  return [
    ...source,
    ...all.map((h) => {
      const stem = stems.indexOf(h.stemBranch.split(" ")[0]);
      const list = changes(result, stem).map(({ target, mark }) => {
        if (!target) return mark + " chưa tính";
        const relation =
          h === target
            ? school === "kham_thien"
              ? "ly tâm"
              : "tự hóa"
            : school === "kham_thien" && target === opposite(h)
              ? "hướng tâm"
              : target.title;
        return (
          mark +
          " → " +
          relation +
          (mark === "Kỵ" ? " (xung " + opposite(target).title + ")" : "")
        );
      });
      return h.title + " · " + list.join(", ");
    }),
  ];
}
export function topicText(chart: Chart, index: number) {
  const [, palace, prompt] = topics[index];
  const house = chart.houses.find((h) => h.title === palace)!;
  const theme = chart.themes[index];
  return [
    palace +
      " tại " +
      house.branch +
      " · " +
      (house.major.join(", ") || "Vô chính diệu"),
    ...(theme
      ? theme.insights.map((i) => i.heading + ". " + i.text)
      : palaceReading(chart, house)),
    prompt,
  ];
}
export function annual(result: Result, year: number) {
  const chart = result.chart!;
  const shift =
    (year - chart.viewYear) * (result.profile.birth.gender === "nam" ? 1 : -1);
  const palace =
    chart.houses[
      (chart.houses.findIndex((h) => h.yearly) + (shift % 12) + 12) % 12
    ];
  const stem = (year + 6) % 10;
  const branch = branches[(year + 8) % 12];
  const stars = changes(result, stem)
    .map((c) => c.star + " hóa " + c.mark)
    .join(", ");
  return (
    year +
    " · " +
    stems[stem] +
    " " +
    branch +
    " · Thái Tuế tại " +
    branch +
    " · Tiểu hạn tại " +
    palace.title +
    ". " +
    stars
  );
}
export const annualTopics = [
  [
    "Gắn bó và hôn nhân",
    ["Phu Thê", "Mệnh"],
    "Hai người cần nói rõ mong muốn nào trong năm này?",
  ],
  [
    "Công việc",
    ["Quan Lộc", "Thiên Di"],
    "Khi vai trò thay đổi, bạn cần thêm hỗ trợ nào từ bên ngoài?",
  ],
  [
    "Tiền và nhà",
    ["Tài Bạch", "Điền Trạch"],
    "Nhu cầu nào của không gian sống cần được ưu tiên khi bàn về chi tiêu?",
  ],
  [
    "Gia đình",
    ["Phụ Mẫu", "Phúc Đức"],
    "Nếp sinh hoạt nào giúp các thế hệ gần nhau hơn?",
  ],
] as const;
export function annualReading(result: Result, index: number) {
  const chart = result.chart!;
  const [, titles, question] = annualTopics[index];
  const annualChanges = changes(result, (chart.viewYear + 6) % 10);
  return [
    ...titles.map((title) => {
      const h = chart.houses.find((h) => h.title === title)!;
      const markers = annualChanges
        .filter((change) => change.target === h)
        .map((change) => change.star + " hóa " + change.mark);
      if (h.yearly) markers.push("tiểu hạn");
      if (h.activePeriod) markers.push("đại vận");
      return (
        title +
        " tại " +
        h.branch +
        " · " +
        (h.major.join(", ") || "Vô chính diệu") +
        ". " +
        (markers.length
          ? "Năm " + chart.viewYear + " có " + markers.join(", ") + ". "
          : "") +
        palaceReading(chart, h)[0]
      );
    }),
    question,
  ];
}
export function chapters(result: Result) {
  const chart = result.chart!;
  const period = [...chart.houses].sort(
    (a, b) => a.periodStart - b.periodStart,
  );
  const monthStart = (chart.viewYear + 8) % 12;
  return [
    {
      title: "Mệnh thư",
      lines: [
        chart.polarity + " · " + chart.yearName,
        chart.cuc,
        "Mệnh tại " + chart.destinyBranch + " · Thân cư " + chart.bodyHouse,
      ],
    },
    {
      title: "Lá số toàn cảnh",
      lines: chart.houses.flatMap((h) =>
        h.transformations.map((v) => h.title + " · " + v),
      ),
    },
    { title: "Tổng quan mệnh cục", lines: overview(chart) },
    ...chart.houses
      .filter((h) => !excluded.includes(h.title))
      .map((h) => ({
        title: h.title,
        lines: [
          h.stemBranch +
            " · " +
            (h.major
              .map((star) => majorStar(star, h.branch).label)
              .join(", ") || "Vô chính diệu"),
          ...palaceReading(chart, h),
          "Phụ tinh · " + h.minor.join(", "),
          ...h.transformations,
          "Đại vận theo tuổi âm",
          period
            .map((p) => {
              const distance = Math.abs(
                chart.houses.indexOf(h) - chart.houses.indexOf(p),
              );
              return (
                p.periodStart +
                "–" +
                p.periodEnd +
                " " +
                (distance === 0
                  ? "chính cung"
                  : distance === 6
                    ? "chiếu thẳng"
                    : [4, 8].includes(distance)
                      ? "hội về"
                      : "không chạm")
              );
            })
            .join(" · "),
        ],
      })),
    {
      title: "Đại vận",
      lines: period.map(
        (p) =>
          p.periodStart +
          "–" +
          p.periodEnd +
          " · " +
          p.title +
          " · " +
          changes(result, stems.indexOf(p.stemBranch.split(" ")[0]))
            .map((c) => c.star + " hóa " + c.mark)
            .join(", "),
      ),
    },
    {
      title: "Năm xem",
      lines: [
        annual(result, chart.viewYear),
        ...branches.map(
          (_, i) =>
            "Tháng " +
            (i + 1) +
            " âm · " +
            chart.houses[(monthStart + i) % 12].title,
        ),
      ],
    },
    {
      title: "Sáu trục đối cung",
      lines: chart.houses
        .slice(0, 6)
        .map(
          (h, i) =>
            h.title +
            " tại " +
            h.branch +
            " ↔ " +
            chart.houses[i + 6].title +
            " tại " +
            chart.houses[i + 6].branch,
        ),
    },
    ...annualTopics.map(([title], i) => ({
      title: title + " · " + chart.viewYear,
      lines: annualReading(result, i),
    })),
    ...topics.map(([title], i) => ({ title, lines: topicText(chart, i) })),
    {
      title: "Dữ liệu và phương pháp",
      lines: [
        "Tính tại máy, giờ sinh UTC+7. Lịch âm " +
          result.profile.calc_options.lunar_meridian +
          ".",
        "Đại vận là một chặng mười năm. Tiểu hạn chỉ cung ứng với năm xem. Nguyệt hạn khởi tháng Giêng tại Thái Tuế.",
        "Tam hợp gồm ba cung cách nhau bốn vị trí. Xung chiếu là cung đối diện. Các mô tả dùng để tự chiêm nghiệm.",
      ],
    },
  ];
}
export function annotations(result: Result, moving: boolean, foot: boolean) {
  const chart = result.chart!;
  const { houses, viewYear, lunar } = chart;
  const stem = (lunar.year + 6) % 10;
  const branch = (lunar.year + 8) % 12;
  const triet = 8 - 2 * (stem % 5);
  const tuan = (branch - stem + 22) % 12;
  const yearly = houses.findIndex((h) => h.yearly);
  const direction = result.profile.birth.gender === "nam" ? 1 : -1;
  const period = houses.find((h) => h.activePeriod);
  const periodStart = period ? houses.indexOf(period) : -1;
  const destiny = houses.findIndex((h) => h.title === "Mệnh");
  const relativeTitle = (i: number, start: number) =>
    houses[(destiny + i - start + 12) % 12].title;
  const annualStars = moving ? changes(result, (viewYear + 6) % 10) : [];
  const decade =
    moving && period
      ? changes(result, stems.indexOf(period.stemBranch.split(" ")[0]))
      : [];
  return houses.map((h, i) => {
    const lines: string[] = [];
    if (i === triet || i === triet + 1) lines.push("Triệt");
    if (i === tuan || i === tuan + 1) lines.push("Tuần");
    for (const star of annualStars)
      if (star.target === h) lines.push("L. " + star.mark);
    for (const star of decade)
      if (star.target === h) lines.push("ĐV. " + star.mark);
    if (foot) {
      const year = viewYear + (((i - yearly) * direction + 12) % 12);
      const month = ((i - ((viewYear + 8) % 12) + 12) % 12) + 1;
      lines.push("Năm " + year + " · th." + month);
      if (periodStart >= 0) lines.push("ĐV. " + relativeTitle(i, periodStart));
      lines.push("LN. " + relativeTitle(i, (viewYear + 8) % 12));
    }
    return lines;
  });
}
