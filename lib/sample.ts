import "server-only";
import { execFileSync } from "node:child_process";
import path from "node:path";
import { parseChart } from "./chart";
import { example, type Chart } from "./types";
export function sampleChart(): Chart {
  const binary = path.join(
    process.cwd(),
    "engine",
    "target",
    "release",
    process.platform === "win32" ? "tinh-ban-engine.exe" : "tinh-ban-engine",
  );
  const data = JSON.parse(
    execFileSync(binary, {
      input: JSON.stringify(example),
      encoding: "utf8",
      windowsHide: true,
      timeout: 4000,
    }),
  );
  const chart = parseChart(data, example);
  if (!chart?.themes.length) throw new Error("Dữ liệu lá số mẫu không hợp lệ.");
  return chart;
}
