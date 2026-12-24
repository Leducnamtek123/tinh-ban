import type { Chart, House } from "../types";
import { stems, branches, topics } from "./systems";
import { excluded } from "./ai-bridge";
import { yearElement } from "./readings";

// Indices follow the board's Tý through Hợi order.
function stars(h: House) {
  return h.major.join(", ") || "Vô chính diệu";
}
function locationOf(h: House) {
  return h.title + " tại " + h.branch + " · " + stars(h);
}
export function originPalace(chart: Chart) {
  const stem = chart.yearName.split(" ")[0];
  // Starting at Dần avoids picking Tý or Sửu when the stem repeats.
  return chart.houses.slice(2).find((h) => h.stemBranch.split(" ")[0] === stem);
}
const strengths: Record<string, string> = {
  "Tả Phù": "phân chia công việc",
  "Hữu Bật": "tìm sự hỗ trợ",
  "Văn Xương": "viết và trình bày",
  "Văn Khúc": "diễn đạt cảm xúc",
  "Lộc Tồn": "giữ gìn nguồn lực",
  "Thiên Mã": "thích nghi với thay đổi",
};
const cautions: Record<string, string> = {
  "Kình Dương": "chừa thời gian trước khi phản ứng",
  "Đà La": "tính đến trở ngại kéo dài",
  "Địa Không": "kiểm tra lại giả định",
  "Địa Kiếp": "chuẩn bị phương án thay thế",
};
function describe(h: House, group: Record<string, string>) {
  return h.minor
    .filter((s) => group[s])
    .map((s) => s + " gợi việc " + group[s])
    .join(". ");
}
export function palaceReading(chart: Chart, h: House) {
  if (excluded.includes(h.title)) return ["Cung này chỉ hiển thị vị trí sao."];
  const i = chart.houses.indexOf(h);
  const opposite = chart.houses[(i + 6) % 12];
  const trine = [chart.houses[(i + 4) % 12], chart.houses[(i + 8) % 12]].filter(
    (x) => !excluded.includes(x.title),
  );
  const help = describe(h, strengths),
    watch = describe(h, cautions);
  const lines = [
    h.major.length
      ? h.reading
      : "Cung này vô chính diệu. Đọc các sao hội chiếu cùng bối cảnh của cung.",
  ];
  if (help) lines.push("Điểm hỗ trợ · " + help + ".");
  if (watch) lines.push("Điều cần để ý · " + watch + ".");
  if (trine.length)
    lines.push("Tam hợp · " + trine.map(locationOf).join(" và ") + ".");
  if (!excluded.includes(opposite.title)) {
    lines.push("Xung chiếu · " + locationOf(opposite) + ".");
    if (!h.major.length && opposite.major.length) lines.push(opposite.reading);
  }
  return lines;
}
export function overview(chart: Chart) {
  const destiny = chart.houses.find((h) => h.title === "Mệnh")!;
  const origin = originPalace(chart);
  const element = yearElement(chart.lunar.year);
  const phases = ["Mộc", "Hỏa", "Thổ", "Kim", "Thủy"];
  const from = phases.indexOf(element.split(" ").at(-1)!);
  const to = phases.indexOf(chart.cuc.split(" ")[0]);
  const relation = [
    "Mệnh và cục cùng hành",
    "Mệnh sinh cục",
    "Mệnh khắc cục",
    "Cục khắc mệnh",
    "Cục sinh mệnh",
  ][(to - from + 5) % 5];
  const { year, lord, bodyLord } = chartLords(chart);
  return [
    "Nạp âm " + element + " · " + chart.cuc + ". " + relation + ".",
    "Theo chi năm sinh " +
      branches[year] +
      ", chủ mệnh là " +
      lord +
      ", chủ thân là " +
      bodyLord +
      ". Đây là hai ký hiệu theo năm sinh, được đọc riêng với chính tinh tọa thủ.",
    "Thân cư " +
      chart.bodyHouse +
      ". " +
      (origin
        ? "Lai nhân cung " +
          origin.title +
          " trùng can " +
          stems[(chart.lunar.year + 6) % 10] +
          " với năm sinh."
        : "Lai nhân cung chưa tính."),
    locationOf(destiny),
    ...palaceReading(chart, destiny),
  ];
}
export function relationText(charts: Chart[], topic: number) {
  const [title, palace, question] = topics[topic];
  const selected = charts.map((c) => c.houses.find((h) => h.title === palace)!);
  const common =
    selected[0]?.major.filter((star) =>
      selected.every((h) => h.major.includes(star)),
    ) || [];
  const prompts = [
    "Lần tới khi chia việc, mỗi người hãy nêu phần mình muốn chủ động và phần cần người khác hỗ trợ.",
    "Thử kể một lần hai bên ưu tiên những nhu cầu khác nhau và cách hai bên thống nhất.",
    "Mỗi người chọn một hành động cụ thể để diễn tả sự quan tâm.",
    "Hãy lần lượt kể lại ý của người kia trước khi trình bày điểm bất đồng.",
    "Thử phân biệt lúc bạn muốn nhận lời khuyên với lúc bạn chỉ cần người nghe.",
    "Chọn một việc chung trong gia đình và hỏi từng người muốn đảm nhận phần nào.",
    "Mỗi người kể một trường hợp thực tế trùng hoặc khác với mô tả bên dưới.",
  ];
  if (charts.length < 2) return question;
  const allEmpty = selected.every((h) => !h.major.length);
  return (
    (allEmpty
      ? "Cung " + palace + " của các lá số đều vô chính diệu. "
      : common.length
        ? "Ở cung " +
          palace +
          ", các lá số cùng có " +
          common.join(" và ") +
          ". "
        : "Chính tinh tại cung " + palace + " của các lá số khác nhau. ") +
    "Khi trao đổi về " +
    title.toLowerCase() +
    ", hãy đối chiếu từ trải nghiệm thực tế. " +
    prompts[topic]
  );
}
export function chartLords(chart: Chart) {
  const year = branches.indexOf(chart.yearName.split(" ")[1]);
  const lord = [
    "Tham Lang",
    "Cự Môn",
    "Lộc Tồn",
    "Văn Khúc",
    "Liêm Trinh",
    "Vũ Khúc",
    "Phá Quân",
    "Vũ Khúc",
    "Liêm Trinh",
    "Văn Khúc",
    "Lộc Tồn",
    "Cự Môn",
  ][year];
  const bodyLord = [
    "Hỏa Tinh",
    "Thiên Tướng",
    "Thiên Lương",
    "Thiên Đồng",
    "Văn Xương",
    "Thiên Cơ",
  ][year % 6];
  return { year, lord, bodyLord };
}
