import { completeStars } from "./chart-details";
import { parseChart } from "../chart";
import { formatDate, type Birth, type Chart } from "../types";
import { profileSchema, type Profile } from "./systems";

interface Engine {
  memory: WebAssembly.Memory;
  input(): number;
  compute(size: number, zone: number): number;
  output(): number;
}
let pending: Promise<Engine> | undefined;
async function loadEngine() {
  const response = await fetch("/tinh-ban.wasm");
  if (!response.ok)
    throw Error("Chưa tải được bộ tính. Hãy thử lại khi có mạng.");
  const { instance } = await WebAssembly.instantiate(
    await response.arrayBuffer(),
  );
  return instance.exports as unknown as Engine;
}
function run(engine: Engine, birth: Birth, zone: number) {
  const bytes = new TextEncoder().encode(JSON.stringify(birth));
  if (bytes.length > 8192) throw Error("Dữ liệu nhập quá dài.");
  new Uint8Array(engine.memory.buffer, engine.input(), bytes.length).set(bytes);
  const size = engine.compute(bytes.length, zone);
  const data = JSON.parse(
    new TextDecoder().decode(
      new Uint8Array(engine.memory.buffer, engine.output(), size),
    ),
  );
  if (data.error) throw Error(data.error);
  const chart = parseChart(data.chart, birth);
  if (!chart) throw Error("Bộ tính trả về lá số chưa đầy đủ.");
  return { chart, transformations: data.transformations as string[][] };
}
export type Result = {
  profile: Profile;
  dates: Pick<Chart, "solar" | "lunar" | "yearName" | "monthName" | "dayName">;
  chart: Chart | null;
  transformations: string[][];
  difference: string;
};
export async function calculate(input: Profile): Promise<Result> {
  const profile = profileSchema.parse(input);
  const zone = profile.calc_options.lunar_meridian === "utc8" ? 8 : 7;
  pending ??= loadEngine().catch((error) => {
    pending = undefined;
    throw error;
  });
  const engine = await pending;
  // For an unknown time, expose calendar fields only. Never use a substitute chart.
  const { birth } = profile;
  const { chart, transformations } = run(engine, birth, zone);
  const { solar, lunar, yearName, monthName, dayName } = chart;
  const label = (day: Chart["lunar"]) =>
    formatDate(day) + (day.leap ? " nhuận" : "");
  let difference = "";
  if (solar.year <= 2099) {
    const other = run(
      engine,
      { ...birth, ...solar, calendar: "solar", leap: false, viewYear: 2199 },
      15 - zone,
    ).chart.lunar;
    if (label(lunar) !== label(other)) {
      const [vn, cn] = zone === 7 ? [lunar, other] : [other, lunar];
      difference =
        "Lịch Việt Nam " +
        label(vn) +
        " · Lịch Trung Quốc " +
        label(cn) +
        ". Ngày âm dùng để an sao và lập quẻ thay đổi.";
    }
  }
  return {
    profile,
    dates: { solar, lunar, yearName, monthName, dayName },
    chart: profile.mode === "unknown" ? null : completeStars(chart, profile),
    transformations,
    difference,
  };
}
