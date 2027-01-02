import { majorStar } from "./stars";
import { formatDate } from "../types";
import type { Result } from "./compute";
import { hourLabel, lunarLabel } from "./chart-rules";
import { position } from "../../components/board";

export function downloadBoard(
  result: Result,
  hidden: boolean,
  notes: string[][],
) {
  const chart = result.chart!;
  const canvas = document.createElement("canvas");
  canvas.width = 1600;
  canvas.height = 2000;
  const ctx = canvas.getContext("2d");
  if (!ctx) throw Error("Trình duyệt không hỗ trợ vẽ ảnh.");
  ctx.fillStyle = "#fcf4df";
  ctx.fillRect(0, 0, 1600, 2000);
  ctx.strokeStyle = "#92754d";
  ctx.lineWidth = 2;
  chart.houses.forEach((h, i) => {
    const [row, col] = position[i];
    const x = (col - 1) * 400,
      y = (row - 1) * 500;
    ctx.strokeRect(x, y, 400, 500);
    ctx.fillStyle = "#164c3c";
    ctx.font = "bold 32px serif";
    ctx.fillText(h.title + (h.body ? " · Thân" : ""), x + 18, y + 48, 360);
    ctx.font = "22px sans-serif";
    ctx.fillText(
      h.stemBranch + " · ĐV " + h.periodStart + "–" + h.periodEnd,
      x + 18,
      y + 86,
      360,
    );
    const lines = [
      h.major.map((s) => majorStar(s, h.branch).label).join(" · ") ||
        "Vô chính diệu",
    ];
    for (let n = 0; n < h.minor.length; n += 2)
      lines.push(h.minor.slice(n, n + 2).join(" · "));
    lines.push(...h.transformations, ...notes[i]);
    lines.forEach((line, j) => {
      ctx.fillStyle = j === 0 ? "#85391f" : "#244d53";
      ctx.fillText(
        line,
        x + 18,
        y + 130 + j * Math.min(39, 320 / lines.length),
        360,
      );
    });
    ctx.fillText(
      h.phase + (h.yearly ? " · Tiểu hạn" : ""),
      x + 18,
      y + 473,
      360,
    );
  });
  ctx.textAlign = "center";
  ctx.fillStyle = "#164c3c";
  ctx.font = "bold 78px serif";
  ctx.fillText("Tinh Bàn", 800, 790);
  ctx.font = "36px serif";
  const details = hidden
    ? []
    : [
        chart.name,
        formatDate(result.dates.solar) + " · " + hourLabel(result.profile),
        "An sao " + lunarLabel(chart) + " âm · " + chart.hourName,
      ];
  details.push(
    "Đổi ngày lúc " + result.profile.calc_options.tuvi_day_start,
    chart.polarity + " · " + chart.cuc,
    "Mệnh tại " + chart.destinyBranch + " · Thân cư " + chart.bodyHouse,
    "Năm xem " + chart.viewYear,
  );
  details.forEach((line, i) => ctx.fillText(line, 800, 890 + i * 69, 730));
  const link = document.createElement("a");
  link.download = "la-so.png";
  link.href = canvas.toDataURL("image/png");
  link.click();
}
