import { tuDien, type MucTuDien, type NhomTuDien } from "./dictionary/tu-dien";
import {
  aiTheoMa,
  aiChoCachXem,
  danhSachAi,
  viPhamChuDe,
  type NhanSuAi,
} from "./staff";
import { VIEWS } from "./staff";
import { traits as PHAN_BAM_SINH } from "./systems";

export const DO_DAI_TOI_DA = 1200;
export const SO_AI_TOI_DA = 3;

export type TraLoiBot = { ai: NhanSuAi; ly: string; tra: string; mau: boolean };
export type KetQuaDieuPhoi = {
  doan: string;
  thuatNgu: MucTuDien[];
  boChon: NhanSuAi[];
  tomTat: string;
  canhBao: string | null;
  traLoi: TraLoiBot[];
};

const NHOM_TU_VI: NhomTuDien[] = [
  "cung",
  "chinh-tinh",
  "phu-tinh",
  "thai-tue",
  "tu-hoa",
  "do-sang",
  "trang-sinh",
  "ky-hieu",
];
const NHOM_TAY: NhomTuDien[] = ["hanh-tinh", "cung-hoang-dao", "nha"];

/** Mã AI phụ trách một nhóm thuật ngữ. */
export function aiChoNhom(m: MucTuDien): string {
  if (
    NHOM_TU_VI.includes(m.nhom) ||
    (m.nhom === "thuat-ngu" && m.he === "tu-vi")
  )
    return "AI-TV-01";
  if (m.nhom === "thap-than") return "AI-TT-01";
  if (m.nhom === "ngu-hanh") return "AI-NH-01";
  if (NHOM_TAY.includes(m.nhom)) return "AI-CT-01";
  return "AI-TD-01";
}

const thuong = (s: string) => s.normalize("NFC").toLowerCase();
/** Vị trí đầu tiên của một từ đứng riêng trong đoạn (-1 nếu không có). */
const viTri = (van: string, tu: string) => {
  const t = thuong(tu).replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const m = new RegExp(`(^|[^\\p{L}\\p{N}])${t}($|[^\\p{L}\\p{N}])`, "u").exec(
    van,
  );
  return m ? m.index + m[1].length : -1;
};
const coTu = (van: string, tu: string) => viTri(van, tu) >= 0;
const cauDau = (s: string) => (s.match(/^.*?[.!?](\s|$)/)?.[0] ?? s).trim();

/** Thuật ngữ trong đoạn (chữ có dấu, không phân biệt hoa thường, tên dài trước), tối đa 6. */
export function timThuatNgu(doan: string, toiDa = 6): MucTuDien[] {
  const van = thuong(doan);
  const ung: { m: MucTuDien; dai: number }[] = [];
  for (const m of tuDien()) {
    const ten = [m.ten, ...m.goi].filter((x) => x.length >= 3);
    const trung = ten
      .filter((x) => coTu(van, x))
      .sort((a, b) => b.length - a.length)[0];
    if (trung) ung.push({ m, dai: trung.length });
  }
  ung.sort((a, b) => b.dai - a.dai);
  const out: MucTuDien[] = [];
  for (const { m } of ung) {
    if (
      out.some((x) => x.id === m.id || (x.ten.includes(m.ten) && x.he === m.he))
    )
      continue;
    out.push(m);
    if (out.length >= toiDa) break;
  }
  return out;
}

const NGAY_TOT =
  /ngày tốt|hoàng đạo|hắc đạo|giờ tốt|xem ngày|thập nhị trực|hỷ thần|tài thần/u;
const MENH_THU = /mệnh thư/u;

/** Chọn AI: theo cách xem nhắc tới, theo thuật ngữ, theo trang đang xem; tối đa 3 AI chuyên môn, thêm AI Từ điển khi có thuật ngữ. */
export function chonBot(
  doan: string,
  thuatNgu: MucTuDien[],
  slugTrang?: string | null,
): { bo: NhanSuAi[]; ly: Map<string, string> } {
  const van = thuong(doan);
  const ung = new Map<string, { vi: string; pos: number }>();
  const them = (ma: string | undefined, vi: string, pos: number) => {
    if (!ma || pos < 0 || !aiTheoMa(ma)) return;
    const cu = ung.get(ma);
    if (!cu || pos < cu.pos) ung.set(ma, { vi, pos });
  };
  for (const v of VIEWS) {
    const pos =
      [viTri(van, v.short), viTri(van, v.label)]
        .filter((x) => x >= 0)
        .sort((a, b) => a - b)[0] ?? -1;
    them(aiChoCachXem(v.slug).ma, `đoạn nhắc tới ${v.short}`, pos);
  }
  for (const p of PHAN_BAM_SINH)
    them(
      danhSachAi().find((a) => a.ten === `AI ${p}`)?.ma,
      `đoạn nhắc tới ${p}`,
      viTri(van, p),
    );
  const ng = NGAY_TOT.exec(van);
  if (ng) them("AI-NG-01", "đoạn nói về chọn ngày, giờ", ng.index);
  const mt = MENH_THU.exec(van);
  if (mt) them("AI-MT-01", "đoạn nói về Mệnh thư", mt.index);
  for (const m of thuatNgu) {
    const ma = aiChoNhom(m);
    if (ma === "AI-TD-01") continue;
    const pos =
      [m.ten, ...m.goi]
        .map((x) => viTri(van, x))
        .filter((x) => x >= 0)
        .sort((a, b) => a - b)[0] ?? -1;
    them(ma, `có thuật ngữ ${m.ten}`, pos);
  }
  if (ung.size === 0 && slugTrang)
    them(aiChoCachXem(slugTrang).ma, "theo trang đang xem", 0);
  if (ung.size === 0) them("AI-TV-01", "mặc định theo lá số Tử Vi", 0);
  // Ai được nhắc trước trong đoạn thì đứng trước; tối đa SO_AI_TOI_DA AI chuyên môn.
  const chuyen = [...ung.entries()]
    .sort((a, b) => a[1].pos - b[1].pos)
    .slice(0, SO_AI_TOI_DA);
  const ly = new Map(chuyen.map(([ma, x]) => [ma, x.vi]));
  const bo = chuyen.map(([ma]) => aiTheoMa(ma)!);
  if (thuatNgu.length) {
    bo.push(aiTheoMa("AI-TD-01")!);
    ly.set("AI-TD-01", "giải nghĩa thuật ngữ");
  }
  return { bo, ly };
}

/** Trả lời mẫu (khi chưa có AI thật) cho một AI, chỉ dựng từ Từ điển và chuyên môn của AI đó. */
export function traLoiMau(
  ai: NhanSuAi,
  doan: string,
  thuatNgu: MucTuDien[],
): string {
  if (ai.ma === "AI-TD-01") {
    return thuatNgu
      .map(
        (m) =>
          `${m.ten}: ${m.khongLuan ? "Tinh Bàn không luận mục này." : cauDau(m.nghia)}`,
      )
      .join("\n");
  }
  const cuaToi = thuatNgu.filter((m) => aiChoNhom(m) === ai.ma);
  if (ai.ma === "AI-NG-01")
    return "Đoạn này nói về chọn ngày giờ. Bạn có thể tra trực, giờ hoàng đạo và tuổi xung trong mục Ngày tốt.";
  if (ai.ma === "AI-MT-01")
    return "Đoạn này thuộc Mệnh thư. Chọn một thuật ngữ để đọc nghĩa và đối chiếu với lá số.";
  if (cuaToi.length) {
    const y = cuaToi
      .map((m) => `${m.ten} (${cauDau(m.nghia).replace(/\.$/, "")})`)
      .join("; ");
    return `${ai.ten} · ${y}. Hãy đối chiếu với tình huống thực tế.`;
  }
  const ngan = doan.length > 80 ? doan.slice(0, 80) + "…" : doan;
  return `Chưa tìm thấy thuật ngữ phù hợp trong đoạn “${ngan}”. Hãy thử chọn tên sao hoặc cung.`;
}

/** Điều phối một đoạn bôi chọn. */
export function dieuPhoi(
  raw: string,
  slugTrang?: string | null,
): KetQuaDieuPhoi | null {
  const doan = raw.replace(/\s+/g, " ").trim().slice(0, DO_DAI_TOI_DA);
  if (doan.length < 2) return null;
  const thuatNgu = timThuatNgu(doan);
  const { bo, ly } = chonBot(doan, thuatNgu, slugTrang);
  const cam = viPhamChuDe(doan);
  const canhBao = cam
    ? "AI Kiểm duyệt an toàn: đoạn này chạm chủ đề Tinh Bàn không luận (sức khỏe, sinh con, cưới hỏi, đầu tư hay chấm điểm). Các AI chỉ giải nghĩa thuật ngữ, không đoán."
    : null;
  const tomTat = `AI Điều phối chuyển đoạn này cho ${bo.map((a) => a.ten).join(", ")}.`;
  const traLoi = bo.map((ai) => ({
    ai,
    ly: ly.get(ai.ma) ?? "",
    tra: traLoiMau(ai, doan, thuatNgu),
    mau: true,
  }));
  return { doan, thuatNgu, boChon: bo, tomTat, canhBao, traLoi };
}
