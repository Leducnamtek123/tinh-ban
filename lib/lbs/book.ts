import { chapters } from "./tuvi";
import { THUAT_NGU } from "./dictionary/glossary-text";
import { reflectionFor } from "./reflection";
import { systems, topics } from "./systems";
import type { Result } from "./compute";
import { docDaiVan, hoaGiai } from "./dictionary/dai-van-hoa-giai";
import { detailsFor } from "./chart-details";
import { excluded } from "./ai-bridge";
export type Page = { title: string; lines: string[]; points?: number[] };
const letter = {
  title: "Thư mở đầu",
  lines: [
    "Hãy bắt đầu từ điều bạn muốn hiểu về mình. Đọc toàn cảnh trước, chọn một chương trong mục lục hoặc đi lần lượt hết cuốn.",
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
  pages.splice(2, 0, letter);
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
  return [...pages, notes];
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
    { title: "Mệnh thư · " + title, lines: [] },
    letter,
    { title: "Toàn cảnh", lines: facts },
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
