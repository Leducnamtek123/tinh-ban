import { anPhuTinh, HANH_PHU_THEM, type DauVaoPhuTinh } from "./an-phu-tinh";

import { branches as CHI, stems as CAN } from "../systems";
import { majorStar } from "../stars";
export { CHI, CAN };
export const CUNG = [
  "Mệnh",
  "Phụ Mẫu",
  "Phúc Đức",
  "Điền Trạch",
  "Quan Lộc",
  "Nô Bộc",
  "Thiên Di",
  "Tật Ách",
  "Tài Bạch",
  "Tử Tức",
  "Phu Thê",
  "Huynh Đệ",
];
const mod = (n: number, m: number) => ((n % m) + m) % m;

export type DoSang = "M" | "V" | "Đ" | "B" | "H";
export const TEN_DO_SANG: Record<DoSang, string> = {
  M: "Miếu",
  V: "Vượng",
  Đ: "Đắc",
  B: "Bình",
  H: "Hãm",
};

/** Độ sáng 14 chính tinh theo địa chi Tý → Hợi (bảng Miếu, Vượng, Đắc, Bình, Hãm thông dụng của Nam phái). */
export function doSang(sao: string, chi: number) {
  return majorStar(sao, CHI[chi]).code ?? null;
}
export type Hanh = "kim" | "moc" | "thuy" | "hoa" | "tho";
export const TEN_HANH: Record<Hanh, string> = {
  kim: "Kim",
  moc: "Mộc",
  thuy: "Thủy",
  hoa: "Hỏa",
  tho: "Thổ",
};
/** Ngũ hành của sao (theo hành chính hay gặp), để tô màu chữ trên thiên bàn. Sao không có ở đây giữ màu thường. */
const HANH_SAO: Record<string, Hanh> = {
  "Tử Vi": "tho",
  "Thiên Cơ": "moc",
  "Thái Dương": "hoa",
  "Vũ Khúc": "kim",
  "Thiên Đồng": "thuy",
  "Liêm Trinh": "hoa",
  "Thiên Phủ": "tho",
  "Thái Âm": "thuy",
  "Tham Lang": "thuy",
  "Cự Môn": "thuy",
  "Thiên Tướng": "thuy",
  "Thiên Lương": "moc",
  "Thất Sát": "kim",
  "Phá Quân": "thuy",
  "Văn Xương": "kim",
  "Văn Khúc": "thuy",
  "Tả Phù": "tho",
  "Hữu Bật": "thuy",
  "Thiên Khôi": "hoa",
  "Thiên Việt": "hoa",
  "Lộc Tồn": "tho",
  "Kình Dương": "kim",
  "Đà La": "kim",
  "Hỏa Tinh": "hoa",
  "Linh Tinh": "hoa",
  "Địa Không": "hoa",
  "Địa Kiếp": "hoa",
  "Thiên Mã": "hoa",
  "Thái Tuế": "hoa",
  "Tang Môn": "moc",
  "Bạch Hổ": "kim",
  "Thiếu Dương": "hoa",
  "Thiếu Âm": "thuy",
  "Quan Phù": "hoa",
  "Tử Phù": "kim",
  "Tuế Phá": "hoa",
  "Long Đức": "thuy",
  "Phúc Đức": "tho",
  "Điếu Khách": "hoa",
  "Trực Phù": "kim",
};
export const hanhSao = (s: string): Hanh | null => {
  const k = s.replace(/\s*[·(].*$/, "").trim();
  return HANH_SAO[k] ?? HANH_PHU_THEM[k] ?? null;
};

const LOC_TON = [2, 3, 5, 6, 5, 6, 8, 9, 11, 0];
const KHOI_VIET = [
  [1, 7],
  [0, 8],
  [11, 9],
  [11, 9],
  [1, 7],
  [0, 8],
  [6, 2],
  [6, 2],
  [3, 5],
  [3, 5],
];
/** Văn Xương, Văn Khúc lưu theo can (Giáp → Quý). */
const XUONG_KHUC = [
  [5, 9],
  [6, 8],
  [8, 6],
  [9, 5],
  [8, 6],
  [9, 5],
  [11, 3],
  [0, 2],
  [2, 0],
  [3, 11],
];
const MA = [2, 11, 8, 5]; // theo chi % 4
const HOA = ["Hóa Lộc", "Hóa Quyền", "Hóa Khoa", "Hóa Kỵ"];

export type ThemCung = {
  chi: number;
  sang: Record<string, DoSang>;
  luu: string[];
  dv: string[];
  /** Năm (địa chi) có tiểu hạn ở cung này. */
  nam: string;
  /** Tháng âm có nguyệt hạn ở cung này trong năm xem. */
  thang: number;
  /** Tên cung khi lấy cung đại vận hiện tại làm Mệnh. */
  tenDv: string | null;
  /** Tên cung khi lấy cung lưu niên (Thái Tuế năm xem) làm Mệnh. */
  tenLn: string;
  tuan: boolean;
  triet: boolean;
  /** Đợt 22: đủ bộ phụ tinh như lá số in (vòng Bác Sĩ, Thái Tuế, sao theo năm tháng ngày giờ). Rỗng khi thiếu ngày âm. */
  phuDu: string[];
};

export type ThemLaSo = {
  cung: ThemCung[]; // theo địa chi Tý → Hợi
  namXem: number;
  canChiNam: string;
  dvChi: number | null;
  lnChi: number;
  thangMotChi: number;
};

export type NenLaSo = {
  /** Địa chi của sao theo tên, trên thiên bàn gốc. */
  viTri: Record<string, number>;
  /** Chi cung Mệnh. */
  menh: number;
  /** Chi của năm sinh âm lịch. */
  chiNam: number;
  /** Tháng sinh âm lịch (đã xử lý tháng nhuận) và chi giờ sinh. */
  thang: number;
  gio: number;
  nam: boolean;
  /** Can của từng cung theo chi. */
  canCung: number[];
  /** Chi cung đại vận đang đi trong năm xem, nếu có. */
  dvChi: number | null;
  tuan: number[];
  triet: number[];
  bangTuHoa: string[][];
  /** Đợt 22: đầu vào để an đủ phụ tinh (cần ngày âm và can năm). */
  phu?: DauVaoPhuTinh;
};

function saoLuu(
  nen: NenLaSo,
  can: number,
  chi: number,
  tienTo: string,
  thaiTue: boolean,
): Map<number, string[]> {
  const out = new Map<number, string[]>();
  const put = (c: number, s: string) => {
    const k = mod(c, 12);
    out.set(k, [...(out.get(k) ?? []), `${tienTo} ${s}`]);
  };
  if (thaiTue) {
    put(chi, "Thái Tuế");
    put(chi + 2, "Tang Môn");
    put(chi + 8, "Bạch Hổ");
  }
  const lt = LOC_TON[can];
  put(lt, "Lộc Tồn");
  put(lt + 1, "Kình Dương");
  put(lt - 1, "Đà La");
  put(MA[chi % 4], "Thiên Mã");
  put(KHOI_VIET[can][0], "Thiên Khôi");
  put(KHOI_VIET[can][1], "Thiên Việt");
  put(XUONG_KHUC[can][0], "Văn Xương");
  put(XUONG_KHUC[can][1], "Văn Khúc");
  (nen.bangTuHoa[can] ?? []).forEach((sao, i) => {
    const c = nen.viTri[sao];
    if (c !== undefined) put(c, `${HOA[i]} (${sao})`);
  });
  return out;
}

/** Tính phần thêm của thiên bàn cho năm xem. */
export function themLaSo(nen: NenLaSo, namXem: number): ThemLaSo {
  const canN = mod(namXem + 6, 10);
  const chiN = mod(namXem + 8, 12);
  const luu = saoLuu(nen, canN, chiN, "L.", true);
  const dv =
    nen.dvChi === null
      ? new Map<number, string[]>()
      : saoLuu(nen, nen.canCung[nen.dvChi], nen.dvChi, "ĐV.", false);
  // Tiểu hạn: năm sinh ở cung khởi theo tam hợp của chi năm sinh; nam đi thuận, nữ đi nghịch.
  const khoi = [10, 7, 4, 1][nen.chiNam % 4];
  const huong = nen.nam ? 1 : -1;
  // Nguyệt hạn (Đẩu Quân): từ cung Thái Tuế năm xem đếm ngược đến tháng sinh, rồi đếm thuận đến giờ sinh là tháng Giêng.
  const thangMot = mod(chiN - (nen.thang - 1) + nen.gio, 12);
  const phuDu = nen.phu ? anPhuTinh(nen.phu) : null;
  const cung: ThemCung[] = CHI.map((_, chi) => {
    const sang: Record<string, DoSang> = {};
    for (const [s, c] of Object.entries(nen.viTri))
      if (c === chi) {
        const d = doSang(s, chi);
        if (d) sang[s] = d;
      }
    return {
      chi,
      sang,
      luu: luu.get(chi) ?? [],
      dv: dv.get(chi) ?? [],
      nam: CHI[mod(nen.chiNam + (chi - khoi) * huong, 12)],
      thang: mod(chi - thangMot, 12) + 1,
      tenDv: nen.dvChi === null ? null : CUNG[mod(chi - nen.dvChi, 12)],
      tenLn: CUNG[mod(chi - chiN, 12)],
      tuan: nen.tuan.includes(chi),
      triet: nen.triet.includes(chi),
      phuDu: phuDu?.[chi] ?? [],
    };
  });
  return {
    cung,
    namXem,
    canChiNam: `${CAN[canN]} ${CHI[chiN]}`,
    dvChi: nen.dvChi,
    lnChi: chiN,
    thangMotChi: thangMot,
  };
}

export const tenNam = (y: number) =>
  `${CAN[mod(y + 6, 10)]} ${CHI[mod(y + 8, 12)]}`;

const HANH = ["Kim", "Thủy", "Mộc", "Hỏa", "Thổ"] as const; // Kim sinh Thủy sinh Mộc sinh Hỏa sinh Thổ sinh Kim
/** Quan hệ ngũ hành giữa Cục và Mệnh nạp âm, chỉ mô tả (sinh, khắc, cùng hành), không chấm điểm. */
export function cucMenh(cuc: string, napAm: string): string | null {
  const c = HANH.find((h) => cuc.includes(h));
  const m = HANH.find((h) => napAm.trim().endsWith(h));
  if (!c || !m) return null;
  const i = HANH.indexOf(c);
  const j = HANH.indexOf(m);
  if (i === j) return `Cục ${c} và Mệnh ${m} cùng hành`;
  if ((i + 1) % 5 === j) return `Cục ${c} sinh Mệnh ${m}`;
  if ((j + 1) % 5 === i) return `Mệnh ${m} sinh Cục ${c}`;
  if ((i + 2) % 5 === j) return `Cục ${c} khắc Mệnh ${m}`;
  return `Mệnh ${m} khắc Cục ${c}`;
}
