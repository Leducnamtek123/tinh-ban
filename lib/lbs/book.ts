import { majorStar } from "./stars";
import { chapters } from "./tuvi";
import { THUAT_NGU } from "./dictionary/glossary-text";
import { reflectionFor } from "./reflection";
import { systems, topics } from "./systems";
import type { Result } from "./compute";
import { docDaiVan, hoaGiai } from "./dictionary/dai-van-hoa-giai";
import { detailsFor } from "./chart-details";
import { excluded } from "./ai-bridge";
export type Page = {
  title: string;
  lines: string[];
  points?: number[];
  labels?: string[];
  cover?: string;
};
const letter = {
  title: "Thư mở đầu",
  lines: [
    "Đọc trong mười phút · Bắt đầu từ toàn cảnh, chọn một dấu hiệu nổi bật rồi đọc phần tổng kết.",
    "Đọc theo câu hỏi · Mở mục lục, tìm chủ đề bạn quan tâm và đối chiếu với một chuyện vừa xảy ra.",
    "Đọc trọn cuốn · Theo thứ tự từng phần. Khi gặp một từ mới, tra phụ lục và ghi lại ý nghĩa bằng lời của bạn.",
    "Ghi lại một điểm đúng với trải nghiệm và một điểm bạn muốn kiểm chứng.",
  ],
};
const notes = {
  title: "Ghi chú",
  lines: [
    "Một điều tôi nhận ra",
    "Một tình huống thực tế",
    "Việc nhỏ tôi muốn thử",
  ],
};
export function chartPages(result: Result): Page[] {
  const chart = result.chart!;
  const data = detailsFor(result);
  const pages: Page[] = chapters(result);
  const { houses } = chart;
  const { nen, them } = data!;
  const body = houses.findIndex((h) => h.body);
  const active = houses.findIndex((h) => h.yearly);
  const branchLabels = houses.map((h) => h.branch);
  const axisPages = houses.slice(0, 6).map((h, i) => ({
    title: "Trục " + h.title + " · " + houses[i + 6].title,
    points: [i, i + 6],
    lines: [h, houses[i + 6]].map(
      (x) =>
        x.title +
        " tại " +
        x.branch +
        " · " +
        (excluded.includes(x.title)
          ? "Chỉ ghi vị trí"
          : x.major.join(", ") || "Vô chính diệu"),
    ),
  }));
  pages.splice(
    2,
    0,
    letter,
    {
      title: "Mệnh và Thân",
      points: [nen.menh, body].filter((i) => i >= 0),
      lines: [
        "Mệnh tại " + chart.destinyBranch + " · Thân cư " + chart.bodyHouse,
        "Hãy đối chiếu những điều mình coi trọng với việc mình thực sự dành thời gian mỗi ngày.",
      ],
    },
    {
      title: "Vị trí Tuần và Triệt",
      labels: them.cung.map(
        (slot) =>
          [slot.tuan && "Tuần", slot.triet && "Triệt"]
            .filter(Boolean)
            .join(" · ") || "—",
      ),
      lines: [
        "Tuần · " + nen.tuan.map((i) => houses[i].title).join(", "),
        "Triệt · " + nen.triet.map((i) => houses[i].title).join(", "),
        "Đọc hai ký hiệu này cùng nhóm sao trong từng cung.",
      ],
    },
    {
      title: "Độ sáng chính tinh",
      labels: houses.map(
        (h) =>
          h.major
            .map((star) => majorStar(star, h.branch).code || "–")
            .join(" · ") || "—",
      ),
      lines: [
        "M · Miếu, V · Vượng, Đ · Đắc, B · Bình, H · Hãm.",
        "Ký hiệu ghi theo thứ tự chính tinh trên thiên bàn. Dấu gạch ngang chỉ vị trí chưa có ký hiệu.",
      ],
    },
    ...axisPages,
  );
  pages.push(
    {
      title: "Dòng thời gian đại vận",
      labels: houses.map((h) => h.periodStart + "–" + h.periodEnd),
      lines: [
        "Mỗi khoảng ghi tuổi mụ theo cung. " +
          (nen.dvChi === null
            ? "Năm xem nằm ngoài các chặng đã tính."
            : "Chặng đang đi qua " + houses[nen.dvChi].title + "."),
      ],
    },
    {
      title: "Tiểu hạn và nguyệt hạn",
      labels: them.cung.map(
        (slot, i) => (i === active ? "TH · " : "") + "Th. " + slot.thang,
      ),
      lines: [
        "Tiểu hạn năm " +
          chart.viewYear +
          " · " +
          (houses[active]?.title ?? "Chưa tính"),
        "Tháng Giêng tại " +
          branchLabels[them.thangMotChi] +
          ". Các tháng đánh số theo lịch âm.",
      ],
    },
    {
      title: "Sao lưu năm " + chart.viewYear,
      labels: them.cung.map((slot) =>
        slot.luu.length ? slot.luu.length + " sao lưu" : "—",
      ),
      lines: them.cung.flatMap((slot, i) =>
        slot.luu.map((v) => branchLabels[i] + " · " + v),
      ),
    },
  );
  chart.houses.forEach((house, i) => {
    if (excluded.includes(house.title)) return;
    const points = [i, (i + 4) % 12, (i + 8) % 12, (i + 6) % 12];
    pages.push({
      title: "Tam phương · " + house.title,
      points,
      lines: points.map((p, n) => {
        const h = chart.houses[p];
        return (
          ["Tọa thủ", "Hội về", "Hội về", "Chiếu thẳng"][n] +
          " · " +
          h.title +
          " tại " +
          h.branch +
          " · " +
          (h.major.join(", ") || "Vô chính diệu")
        );
      }),
    });
  });
  for (const p of docDaiVan(chart, data)) {
    const i = chart.houses.findIndex((h) => h.branch === p.chi);
    pages.push({
      title: "Đại vận " + p.tuoi.join("–") + " tuổi",
      points: [i, (i + 6) % 12],
      lines: [
        p.nam!.join("–") + " · " + p.cung,
        p.loi,
        ...p.hoa.map(
          (mark) =>
            mark.hoa + " · " + mark.sao + " · " + (mark.cung ?? "chưa tính"),
        ),
      ],
    });
  }
  for (const item of hoaGiai(chart, data))
    pages.push({
      title: "Điểm cần lưu ý · " + item.cung,
      lines: [item.ly, ...item.viec],
    });
  return [
    ...pages,
    {
      title: "Tổng kết",
      lines: [
        "Mệnh tại " + chart.destinyBranch + " · Thân cư " + chart.bodyHouse,
        "Đối chiếu cung Mệnh với Thiên Di và tình huống bạn đang quan tâm. Ghi lại điều cần kiểm chứng trong năm " +
          chart.viewYear +
          ".",
      ],
    },
    notes,
    {
      title: "Phụ lục thuật ngữ",
      lines: (
        THUAT_NGU["tu-vi"] ?? [
          ["Đại vận", "Chặng mười năm theo tuổi mụ."],
          ["Tiểu hạn", "Cung ứng với năm đang xem."],
          ["Tam hợp", "Ba cung cách nhau bốn vị trí."],
          ["Đối cung", "Hai cung cách nhau sáu vị trí trên thiên bàn."],
        ]
      )
        .slice(0, 7)
        .map(([name, meaning]) => name + " · " + meaning),
    },
  ];
}
export function otherPages(title: string, lines: string[]): Page[] {
  const facts = lines.filter((line) => !!line && !line.startsWith("Âm lịch ·"));
  const id = systems.find((item) => item[1] === title)?.[0];
  const terms = id ? THUAT_NGU[id] : undefined;
  const [tryIt, avoid] = reflectionFor(title);
  const observations = facts.filter((line) => !line.endsWith("Chưa chọn"));
  const questions = [
    "Bạn đã thử phân chia công việc theo sở trường ra sao?",
    "Bạn dành phần lớn thời gian cho việc gì?",
    "Điều gì giúp bạn chủ động bày tỏ mong muốn?",
    "Lần gần nhất bất đồng, bạn đã phản ứng ra sao?",
    "Ai thường giúp bạn nhìn một vấn đề từ phía khác?",
    "Bạn muốn thay đổi thói quen nào ở nhà?",
    "Khi ở một mình, bạn dễ tập trung vào việc gì?",
  ];
  return [
    {
      title: "Mệnh thư · " + title,
      lines: [],
      cover: systems.find((item) => item[0] === id)?.[2] ?? "Bẩm sinh",
    },
    letter,
    ...Array.from(
      { length: Math.max(1, Math.ceil(facts.length / 7)) },
      (_, i) => ({
        title: i ? "Toàn cảnh · " + (i + 1) : "Toàn cảnh",
        lines: facts.slice(i * 7, i * 7 + 7),
      }),
    ),
    { title: "Cách đối chiếu", lines: [tryIt, "Điều cần tránh · " + avoid] },
    ...(terms ?? []).map(([term, definition]) => ({
      title: term,
      lines: [
        definition,
        ...observations.filter((s) =>
          s.toLowerCase().includes(term.toLowerCase()),
        ),
      ],
    })),
    ...topics.map(([name, , question], i) => ({
      title: name,
      lines: [
        ...(observations.length ? [observations[i % observations.length]] : []),
        questions[i],
        question,
        "Ghi một ví dụ bạn từng trải qua và điều bạn muốn thử lần sau.",
      ],
    })),
    {
      title: "Điều cần kiểm chứng",
      lines: [
        observations[0] ?? "Chưa có lựa chọn để đối chiếu.",
        "Chi tiết nào chưa khớp với trải nghiệm của bạn? Hoàn cảnh lúc ấy có gì khác?",
      ],
    },
    {
      title: "Tổng kết",
      lines: observations.length
        ? observations.slice(0, 3)
        : ["Hãy trở lại Tự soi để chọn đặc điểm muốn tìm hiểu."],
    },
    {
      title: "Hóa giải",
      lines: [
        tryIt,
        "Thử trong một tuần rồi ghi lại điều gì hữu ích và điều gì có thể bỏ qua.",
      ],
    },
    notes,
    {
      title: "Dữ liệu và phương pháp",
      lines: [
        title +
          " · " +
          (id
            ? "Tính từ thông tin sinh trên máy."
            : "Sách tướng xưa cho rằng hình dáng gợi một số nét để chiêm nghiệm. Bản đọc dùng các lựa chọn bằng chữ."),
        avoid,
      ],
    },
  ];
}
