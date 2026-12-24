import { CHI, type NenLaSo, type ThemLaSo } from "./la-so-them";
import { KHONG_LUAN, Y_CUNG } from "./palaces";
import { PHU_Y } from "./doc-cung-text";

type Nha = {
  title: string;
  branch: string;
  major: string[];
  minor: string[];
  transformations?: string[];
  periodStart: number;
  periodEnd: number;
  activePeriod?: boolean;
  yearly?: boolean;
};
type LaSo = { houses: Nha[]; viewYear: number };
type D = { nen: NenLaSo; them: ThemLaSo; namSinhAm: number } | null;

const mod = (n: number, m: number) => ((n % m) + m) % m;
const HOA = ["Hóa Lộc", "Hóa Quyền", "Hóa Khoa", "Hóa Kỵ"];
const chiOf = (h: Nha) => CHI.indexOf(h.branch);
const kl = (t: string) => KHONG_LUAN.includes(t);

export type ChangDv = {
  tuoi: [number, number];
  nam: [number, number] | null;
  cung: string;
  chi: string;
  chinh: string[];
  khongLuan: boolean;
  chieu: string;
  hoi: string[];
  hoa: { hoa: string; sao: string; cung: string | null }[];
  dangDi: boolean;
  loi: string;
};

/** Mười hai chặng đại vận theo thứ tự tuổi. */
export function docDaiVan(ls: LaSo, d: D): ChangDv[] {
  const houses = ls.houses;
  return houses
    .filter((h) => h.periodStart > 0)
    .sort((a, b) => a.periodStart - b.periodStart)
    .map((h) => {
      const chi = chiOf(h);
      const tim = (k: number) =>
        houses.find((x) => chiOf(x) === mod(chi + k, 12))!.title;
      const hoa = d
        ? (d.nen.bangTuHoa[d.nen.canCung[chi]] ?? []).map((sao, i) => {
            const c = d.nen.viTri[sao];
            return {
              hoa: HOA[i],
              sao,
              cung:
                c === undefined
                  ? null
                  : (houses.find((x) => chiOf(x) === c)?.title ?? null),
            };
          })
        : [];
      const nam: [number, number] | null = d
        ? [d.namSinhAm + h.periodStart - 1, d.namSinhAm + h.periodEnd - 1]
        : null;
      const loc = hoa.find((x) => x.hoa === "Hóa Lộc" && x.cung && !kl(x.cung));
      const ky = hoa.find((x) => x.hoa === "Hóa Kỵ" && x.cung && !kl(x.cung));
      const loi = kl(h.title)
        ? `Chặng đi qua cung ${h.title}, Tinh Bàn không luận cung này; đọc chặng qua cung đối diện ${tim(6)} và hai cung tam hợp.`
        : [
            `Mười năm này chuyện ${Y_CUNG[h.title] ?? h.title.toLowerCase()} được đặt lên trước.`,
            loc ? `Mảng ${Y_CUNG[loc.cung!]} dễ thuận hơn trong chặng.` : "",
            ky
              ? `Mảng ${Y_CUNG[ky.cung!]} là chỗ nên làm chậm và rõ ràng.`
              : "",
          ]
            .filter(Boolean)
            .join(" ");
      return {
        tuoi: [h.periodStart, h.periodEnd],
        nam,
        cung: h.title,
        chi: h.branch,
        chinh: h.major,
        khongLuan: kl(h.title),
        chieu: tim(6),
        hoi: [tim(4), tim(8)],
        hoa,
        dangDi: !!h.activePeriod,
        loi,
      };
    });
}

/* ---------------- Hóa giải ---------------- */

/** Việc nhỏ nên làm theo mảng đời sống của cung (lời LBS). */
const VIEC_CUNG: Record<string, string[]> = {
  Mệnh: [
    "Viết ra ba điều bạn muốn giữ cho mình trong năm, đọc lại mỗi tháng.",
    "Trước quyết định lớn, ngủ thêm một đêm rồi mới chốt.",
  ],
  "Phụ Mẫu": [
    "Hẹn một buổi nói chuyện thong thả với người dìu dắt mình.",
    "Sắp xếp lại giấy tờ quan trọng vào một chỗ dễ tìm.",
  ],
  "Phúc Đức": [
    "Giữ một khoảng lặng mỗi ngày: đi bộ, đọc, hoặc ngồi yên mười phút.",
    "Ghi lại điều làm bạn biết ơn trong tuần.",
  ],
  "Điền Trạch": [
    "Dọn một góc nhà bạn hay tránh nhìn tới.",
    "Ghi lại các khoản chi cho chỗ ở để thấy rõ hơn.",
  ],
  "Quan Lộc": [
    "Chia việc lớn thành chặng hai tuần, mỗi chặng có một kết quả nhìn thấy được.",
    "Hỏi một người đi trước về cách họ vượt qua giai đoạn tương tự.",
  ],
  "Nô Bộc": [
    "Nói rõ phần việc của từng người trước khi bắt đầu làm chung.",
    "Cảm ơn cụ thể một người đã giúp bạn gần đây.",
  ],
  "Thiên Di": [
    "Trước chuyến đi hay môi trường mới, chuẩn bị kỹ một danh sách việc cần mang và cần hỏi.",
    "Dành thời gian quan sát trước khi lên tiếng ở chỗ mới.",
  ],
  "Tài Bạch": [
    "Ghi chi tiêu trong một tháng để thấy thói quen của mình.",
    "Đặt một khoản dự phòng nhỏ, đều đặn. Đây không phải lời khuyên đầu tư.",
  ],
  "Phu Thê": [
    "Dành một buổi trong tuần chỉ để hai người trò chuyện, không bàn việc.",
    "Nói ra một điều bạn cần thay vì chờ người kia tự hiểu.",
  ],
  "Huynh Đệ": [
    "Gọi hỏi thăm một người anh chị em hay bạn ngang hàng lâu chưa liên lạc.",
    "Khi góp sức chung, thỏa thuận rõ từ đầu.",
  ],
};

/** Gợi ý theo dấu hiệu (lời LBS). */
const VIEC_DAU: Record<string, string> = {
  "Hóa Kỵ":
    "Làm chậm lại ở mảng này: nói rõ, ghi lại, hỏi thêm một người trước khi chốt.",
  Tuần: "Nét của mảng này đến chậm: đặt mốc thời gian dài hơn, đừng so với người khác.",
  Triệt:
    "Mảng này hay qua nhiều bước: chuẩn bị phương án hai, chia việc thành chặng ngắn.",
};

export type HoaGiai = {
  cung: string;
  /** "nam" = năm đang xem, "dai-van" = chặng đang đi, "goc" = lá số gốc. */
  lop: "nam" | "dai-van" | "goc";
  dau: string[];
  ly: string;
  viec: string[];
};

/** Danh sách chỗ nên để ý và việc nên làm; năm xem trước, rồi chặng đang đi, rồi lá số gốc. */
export function hoaGiai(ls: LaSo, d: D): HoaGiai[] {
  const out: HoaGiai[] = [];
  const houses = ls.houses;
  const them = d?.them ?? null;
  const daThem = new Set<string>();
  const add = (x: HoaGiai) => {
    const k = `${x.lop}:${x.cung}`;
    if (kl(x.cung) || daThem.has(k)) return;
    daThem.add(k);
    out.push(x);
  };
  const deY = (h: Nha) =>
    [...h.major, ...h.minor]
      .map((s) => s.replace(/\s*[·(].*$/, "").trim())
      .filter((s) => PHU_Y[s]?.nhom === "de-y");

  // Năm xem: cung tiểu hạn và cung có Hóa Kỵ lưu niên
  const th = houses.find((h) => h.yearly);
  if (th) {
    const dau = [...deY(th)];
    const chi = chiOf(th);
    const t = them?.cung[chi];
    if (t?.luu.some((x) => /Hóa Kỵ/.test(x))) dau.push("Hóa Kỵ lưu niên");
    add({
      cung: th.title,
      lop: "nam",
      dau,
      ly: `Năm ${ls.viewYear} tiểu hạn ở cung ${th.title}: chuyện ${Y_CUNG[th.title] ?? ""} được nhắc nhiều trong năm.${dau.length ? ` Cung có ${dau.join(", ")}.` : ""}`,
      viec: [
        ...(dau.includes("Hóa Kỵ lưu niên") ? [VIEC_DAU["Hóa Kỵ"]] : []),
        ...dau.filter((s) => PHU_Y[s]).map((s) => `${s}: ${PHU_Y[s].y}.`),
        ...(VIEC_CUNG[th.title] ?? []).slice(0, 1),
      ],
    });
  }
  if (them) {
    them.cung.forEach((c, chi) => {
      if (!c.luu.some((x) => /Hóa Kỵ/.test(x))) return;
      const h = houses.find((x) => chiOf(x) === chi)!;
      add({
        cung: h.title,
        lop: "nam",
        dau: ["Hóa Kỵ lưu niên"],
        ly: `Năm ${ls.viewYear}, Hóa Kỵ lưu niên rơi vào cung ${h.title}.`,
        viec: [VIEC_DAU["Hóa Kỵ"], ...(VIEC_CUNG[h.title] ?? []).slice(0, 1)],
      });
    });
  }
  // Chặng đang đi: Hóa Kỵ của đại vận
  const dv = houses.find((h) => h.activePeriod);
  if (dv && d) {
    const ky = docDaiVan(ls, d)
      .find((x) => x.dangDi)
      ?.hoa.find((x) => x.hoa === "Hóa Kỵ");
    if (ky?.cung)
      add({
        cung: ky.cung,
        lop: "dai-van",
        dau: ["Hóa Kỵ của đại vận"],
        ly: `Chặng ${dv.periodStart}–${dv.periodEnd} tuổi, Hóa Kỵ của chặng (${ky.sao}) rơi vào cung ${ky.cung}.`,
        viec: [VIEC_DAU["Hóa Kỵ"], ...(VIEC_CUNG[ky.cung] ?? []).slice(0, 1)],
      });
  }
  // Lá số gốc: Hóa Kỵ năm sinh, sao cần để ý, Tuần, Triệt
  houses.forEach((h) => {
    const chi = chiOf(h);
    const dau = deY(h);
    const ky = (h.transformations ?? []).filter((x) => /Hóa Kỵ/.test(x));
    const t = them?.cung[chi];
    const tt = [t?.tuan && "Tuần", t?.triet && "Triệt"].filter(
      Boolean,
    ) as string[];
    if (!ky.length && !dau.length && !tt.length) return;
    const viec = [
      ...(ky.length ? [VIEC_DAU["Hóa Kỵ"]] : []),
      ...tt.map((x) => VIEC_DAU[x]),
      ...dau.map((s) => `${s}: ${PHU_Y[s].y}.`),
      ...(VIEC_CUNG[h.title] ?? []).slice(0, 1),
    ];
    add({
      cung: h.title,
      lop: "goc",
      dau: [...ky.map((x) => x.replace(" · ", " ")), ...dau, ...tt],
      ly: `Lá số gốc: cung ${h.title} có ${[...ky.map((x) => x.replace(" · ", " ")), ...dau, ...tt].join(", ")}.`,
      viec: [...new Set(viec)].slice(0, 4),
    });
  });
  return out;
}

export const LOI_HOA_GIAI =
  "Hóa giải ở đây là gợi ý tự soi và việc nhỏ nên làm ở những chỗ lá số nhắc nên để ý. Không có lễ, vật phẩm hay lời phán. Không đoán sức khỏe, cưới hỏi, con cái, không chấm điểm. Tử Tức và Tật Ách không luận.";
