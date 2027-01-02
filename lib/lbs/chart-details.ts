import type { Chart } from "../types";
import type { Result } from "./compute";
import { stems, type Profile } from "./systems";
import { anPhuTinh } from "./dictionary/an-phu-tinh";
import { themLaSo, type NenLaSo } from "./dictionary/la-so-them";

function starInput(chart: Chart, profile: Profile) {
  const { lunar, houses } = chart;
  return {
    can: (lunar.year + 6) % 10,
    chi: (lunar.year + 8) % 12,
    thang: lunar.month,
    ngay: lunar.day,
    gio: profile.birth.hour,
    nam: profile.birth.gender === "nam",
    menh: houses.findIndex((h) => h.title === "Mệnh"),
    than: houses.findIndex((h) => h.body),
  };
}

// The Rust chart owns the original positions. Only add missing secondary stars.
export function completeStars(chart: Chart, profile: Profile): Chart {
  const extra = anPhuTinh(starInput(chart, profile));
  const known = new Set(chart.houses.flatMap((h) => h.minor));
  const houses = chart.houses.map((h, i) => ({
    ...h,
    minor: [...h.minor, ...extra[i].filter((star) => !known.has(star))],
  }));
  return { ...chart, houses };
}
export function chartBase(result: Result): NenLaSo | null {
  const { chart, profile } = result;
  if (!chart) return null;
  const { houses } = chart;
  const { can, chi, thang, gio, nam, menh } = starInput(chart, profile);
  const tuan = (chi - can + 22) % 12,
    triet = 8 - 2 * (can % 5);
  const active = houses.findIndex((h) => h.activePeriod);
  return {
    viTri: Object.fromEntries(
      houses.flatMap((h, i) =>
        [...h.major, ...h.minor].map((star) => [star, i]),
      ),
    ),
    menh,
    chiNam: chi,
    thang,
    gio,
    nam,
    canCung: houses.map((h) => stems.indexOf(h.stemBranch.split(" ")[0])),
    dvChi: active < 0 ? null : active,
    tuan: [tuan, tuan + 1],
    triet: [triet, triet + 1],
    bangTuHoa: result.transformations,
  };
}
export function detailsFor(result: Result) {
  const nen = chartBase(result);
  return nen
    ? {
        nen,
        them: themLaSo(nen, result.profile.birth.viewYear),
        namSinhAm: result.chart!.lunar.year,
      }
    : null;
}
export function adviceChart(result: Result) {
  const { chart } = result;
  if (!chart) return null;
  const tu_hoa = chart.houses.flatMap((h) =>
    h.transformations.map((mark) => {
      const [sao, hoa] = mark.split(" · ");
      return { sao, hoa, cung: h.title };
    }),
  );
  return { houses: chart.houses, tu_hoa };
}
