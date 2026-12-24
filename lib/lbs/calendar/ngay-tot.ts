import { leLichRieng, phucSinh, TEN_DAO, type Dao } from "./lich-ton-giao";
import * as calendar from "./calendar";
import * as astro from "./astro";
export { phucSinh, TEN_DAO };

export const CAN = [
  "Giáp",
  "Ất",
  "Bính",
  "Đinh",
  "Mậu",
  "Kỷ",
  "Canh",
  "Tân",
  "Nhâm",
  "Quý",
];
export const CHI = [
  "Tý",
  "Sửu",
  "Dần",
  "Mão",
  "Thìn",
  "Tỵ",
  "Ngọ",
  "Mùi",
  "Thân",
  "Dậu",
  "Tuất",
  "Hợi",
];
const mod = (n: number, m: number) => ((n % m) + m) % m;

/** 12 trực, Kiến rơi vào ngày có chi trùng chi tháng (theo tiết khí). */
export const TRUC = [
  "Kiến",
  "Trừ",
  "Mãn",
  "Bình",
  "Định",
  "Chấp",
  "Phá",
  "Nguy",
  "Thành",
  "Thâu",
  "Khai",
  "Bế",
];
const TRUC_Y: Record<string, string> = {
  Kiến: "khởi đầu, dựng nền; lối xưa dè dặt việc đào đất",
  Trừ: "dọn bỏ cái cũ, sửa sang",
  Mãn: "đầy đủ, hợp cầu tài, mở hàng",
  Bình: "bằng phẳng, hợp việc thường ngày",
  Định: "yên định, hợp ký kết, nhập trạch",
  Chấp: "giữ gìn, hợp lưu trữ, sửa nhỏ",
  Phá: "phá bỏ; lối xưa tránh việc lớn",
  Nguy: "chênh vênh; lối xưa tránh việc mạo hiểm",
  Thành: "thành tựu, hợp khởi sự nhiều việc",
  Thâu: "thu về, hợp thu hoạch, gom góp",
  Khai: "mở ra, hợp khai trương, xuất hành",
  Bế: "đóng lại; hợp nghỉ ngơi, lối xưa tránh mở việc mới",
};
const TRUC_THUAN = new Set(["Trừ", "Mãn", "Bình", "Định", "Thành", "Khai"]);
const TRUC_TRANH = new Set(["Phá", "Nguy", "Bế"]);

/** 12 thần trực nhật; 6 thần Hoàng đạo, 6 thần Hắc đạo. */
export const THAN = [
  "Thanh Long",
  "Minh Đường",
  "Thiên Hình",
  "Chu Tước",
  "Kim Quỹ",
  "Bảo Quang",
  "Bạch Hổ",
  "Ngọc Đường",
  "Thiên Lao",
  "Huyền Vũ",
  "Tư Mệnh",
  "Câu Trận",
];
export const HOANG_DAO = new Set([
  "Thanh Long",
  "Minh Đường",
  "Kim Quỹ",
  "Bảo Quang",
  "Ngọc Đường",
  "Tư Mệnh",
]);
/** Vị trí khởi Thanh Long theo chi tháng (ngày) hoặc chi ngày (giờ): Dần, Thân → Tý; Mão, Dậu → Dần; … */
const khoiThanhLong = (chi: number) => mod(chi - 2, 6) * 2;
export const thanCua = (chiGoc: number, chi: number) =>
  THAN[mod(chi - khoiThanhLong(chiGoc), 12)];

/** Hướng xuất hành theo can ngày (bảng thông dụng). */
const HY_THAN = [
  "Đông Bắc",
  "Tây Bắc",
  "Tây Nam",
  "Chính Nam",
  "Đông Nam",
  "Đông Bắc",
  "Tây Bắc",
  "Tây Nam",
  "Chính Nam",
  "Đông Nam",
];
const TAI_THAN = [
  "Đông Nam",
  "Đông Nam",
  "Chính Đông",
  "Chính Đông",
  "Chính Bắc",
  "Chính Nam",
  "Tây Nam",
  "Tây Nam",
  "Chính Tây",
  "Tây Bắc",
];

/** Ngày kỵ theo âm lịch. */
const TAM_NUONG = [3, 7, 13, 18, 22, 27];
const NGUYET_KY = [5, 14, 23];
const DUONG_CONG: [number, number][] = [
  [1, 13],
  [2, 11],
  [3, 9],
  [4, 7],
  [5, 5],
  [6, 3],
  [7, 8],
  [7, 29],
  [8, 27],
  [9, 25],
  [10, 23],
  [11, 21],
  [12, 19],
];

const TAM_HOP = [
  [8, 0, 4],
  [2, 6, 10],
  [5, 9, 1],
  [11, 3, 7],
];
const LUC_HOP: [number, number][] = [
  [0, 1],
  [2, 11],
  [3, 10],
  [4, 9],
  [5, 8],
  [6, 7],
];

export const GIO_KHUNG = [
  "23:00–00:59",
  "01:00–02:59",
  "03:00–04:59",
  "05:00–06:59",
  "07:00–08:59",
  "09:00–10:59",
  "11:00–12:59",
  "13:00–14:59",
  "15:00–16:59",
  "17:00–18:59",
  "19:00–20:59",
  "21:00–22:59",
];

/** Việc người dùng chọn để lọc ngày; không có việc về sức khỏe, chữa bệnh hay cưới hỏi. */
export const VIEC: { id: string; ten: string; truc: string[] }[] = [
  {
    id: "khai-truong",
    ten: "Khai trương, mở hàng",
    truc: ["Mãn", "Thành", "Khai"],
  },
  { id: "dong-tho", ten: "Động thổ, sửa nhà", truc: ["Trừ", "Định", "Thành"] },
  {
    id: "nhap-trach",
    ten: "Nhập trạch, về nhà mới",
    truc: ["Định", "Thành", "Khai"],
  },
  { id: "xuat-hanh", ten: "Xuất hành, đi xa", truc: ["Bình", "Thành", "Khai"] },
  {
    id: "ky-ket",
    ten: "Ký kết, giao dịch",
    truc: ["Định", "Thành", "Khai", "Mãn"],
  },
  {
    id: "tho-cung",
    ten: "Thờ cúng, lễ bái",
    truc: ["Trừ", "Bình", "Định", "Thành", "Khai"],
  },
];

export type Le = { ten: string; dao: Dao; ghi?: string };

/** Lễ theo âm lịch Việt Nam (tháng, ngày): lễ Tết dân gian, Phật giáo, Cao Đài, Phật giáo Hòa Hảo. */
const LE_AM: { t: number; n: number; le: Le }[] = [
  { t: 1, n: 1, le: { ten: "Tết Nguyên Đán", dao: "dan-gian" } },
  { t: 1, n: 9, le: { ten: "Đại lễ Đức Chí Tôn", dao: "cao-dai" } },
  {
    t: 1,
    n: 15,
    le: { ten: "Rằm tháng Giêng (Tết Nguyên Tiêu)", dao: "dan-gian" },
  },
  {
    t: 2,
    n: 25,
    le: { ten: "Lễ tưởng niệm Đức Huỳnh Giáo chủ", dao: "hoa-hao" },
  },
  { t: 2, n: 8, le: { ten: "Lễ Phật xuất gia", dao: "phat" } },
  { t: 2, n: 15, le: { ten: "Lễ Phật nhập Niết bàn", dao: "phat" } },
  { t: 2, n: 19, le: { ten: "Vía Quán Thế Âm Bồ Tát đản sinh", dao: "phat" } },
  { t: 3, n: 3, le: { ten: "Tết Hàn thực", dao: "dan-gian" } },
  { t: 3, n: 10, le: { ten: "Giỗ Tổ Hùng Vương", dao: "dan-gian" } },
  { t: 4, n: 15, le: { ten: "Lễ Phật Đản", dao: "phat" } },
  { t: 5, n: 5, le: { ten: "Tết Đoan Ngọ", dao: "dan-gian" } },
  {
    t: 5,
    n: 18,
    le: { ten: "Đại lễ Khai đạo Phật giáo Hòa Hảo", dao: "hoa-hao" },
  },
  { t: 6, n: 19, le: { ten: "Vía Quán Thế Âm Bồ Tát thành đạo", dao: "phat" } },
  { t: 7, n: 15, le: { ten: "Lễ Vu Lan, Rằm tháng Bảy", dao: "phat" } },
  { t: 8, n: 15, le: { ten: "Tết Trung Thu", dao: "dan-gian" } },
  { t: 8, n: 15, le: { ten: "Hội Yến Diêu Trì Cung", dao: "cao-dai" } },
  { t: 9, n: 19, le: { ten: "Vía Quán Thế Âm Bồ Tát xuất gia", dao: "phat" } },
  {
    t: 10,
    n: 15,
    le: { ten: "Lễ Hạ ngươn, Kỷ niệm Khai Đạo", dao: "cao-dai" },
  },
  { t: 11, n: 17, le: { ten: "Vía Phật A Di Đà", dao: "phat" } },
  {
    t: 11,
    n: 25,
    le: { ten: "Lễ Đức Huỳnh Giáo chủ đản sanh", dao: "hoa-hao" },
  },
  { t: 12, n: 8, le: { ten: "Lễ Phật thành đạo", dao: "phat" } },
  { t: 12, n: 23, le: { ten: "Ông Công Ông Táo", dao: "dan-gian" } },
];
export type NguoiXem = {
  ten: string;
  chiNam: number;
  canNam: number;
  namAm: number;
} | null;

export type NgayXem = {
  duong: { d: number; m: number; y: number; thu: number };
  am: { d: number; m: number; y: number; nhuan: boolean };
  amTQ: { d: number; m: number; y: number; nhuan: boolean } | null;
  canChiNgay: string;
  canChiThang: string;
  canChiNam: string;
  tiet: string;
  truc: string;
  trucY: string;
  than: string;
  hoangDao: boolean;
  gioHoangDao: { chi: string; khung: string; than: string }[];
  huong: { hyThan: string; taiThan: string };
  ky: string[];
  tuoiXung: string;
  voiNguoi: string | null;
  viecHop: string[];
  le: Le[];
  tom: string;
};

export function xemNgay(
  y: number,
  m: number,
  d: number,
  nguoi: NguoiXem = null,
): NgayXem {
  const C = calendar;
  const am = C.solarToLunar(d, m, y, 7);
  const tq = C.solarToLunar(d, m, y, 8);
  const jd = C.jdFromDate(d, m, y);
  const ngay = C.dayCanChi(jd);
  const thang = C.lunarMonthCanChi(am.month, am.year);
  const nam = C.yearCanChi(am.year);
  // Chi tháng theo tiết khí (Lập Xuân mở tháng Dần), dùng cho 12 trực.
  const lon = astro.sunApparentLongitude(jd - 0.5 + 12 / 24 - 7 / 24);
  const chiThangTiet = mod(Math.floor(mod(lon - 315, 360) / 30) + 2, 12);
  const tiet = astro.TIET_KHI[Math.floor(lon / 15) % 24];
  const truc = TRUC[mod(ngay.chiIdx - chiThangTiet, 12)];
  // Thần trực nhật theo chi tháng âm (lối dùng phổ biến ở Việt Nam).
  const chiThangAm = mod(am.month + 1, 12);
  const than = thanCua(chiThangAm, ngay.chiIdx);
  const gio = CHI.map((c, i) => ({
    chi: c,
    khung: GIO_KHUNG[i],
    than: thanCua(ngay.chiIdx, i),
  })).filter((g) => HOANG_DAO.has(g.than));
  const ky: string[] = [];
  if (TAM_NUONG.includes(am.day)) ky.push("Tam nương");
  if (NGUYET_KY.includes(am.day)) ky.push("Nguyệt kỵ");
  if (DUONG_CONG.some(([t, n]) => t === am.month && n === am.day && !am.leap))
    ky.push("Dương công kỵ nhật");
  const chiXung = mod(ngay.chiIdx + 6, 12);
  let voiNguoi: string | null = null;
  let xungNguoi = false;
  if (nguoi) {
    const c = nguoi.chiNam;
    if (c === chiXung) {
      voiNguoi = `Ngày ${ngay.chi} xung tuổi ${CHI[c]} của ${nguoi.ten}: lối xưa khuyên cân nhắc việc lớn.`;
      xungNguoi = true;
    } else if (
      TAM_HOP.some((g) => g.includes(c) && g.includes(ngay.chiIdx)) &&
      c !== ngay.chiIdx
    )
      voiNguoi = `Ngày ${ngay.chi} tam hợp với tuổi ${CHI[c]} của ${nguoi.ten}.`;
    else if (
      LUC_HOP.some(
        ([a, b]) =>
          (a === c && b === ngay.chiIdx) || (b === c && a === ngay.chiIdx),
      )
    )
      voiNguoi = `Ngày ${ngay.chi} lục hợp với tuổi ${CHI[c]} của ${nguoi.ten}.`;
    else if (c === ngay.chiIdx)
      voiNguoi = `Ngày trùng chi tuổi ${CHI[c]} của ${nguoi.ten}.`;
  }
  const hoangDao = HOANG_DAO.has(than);
  const viecHop =
    hoangDao && !ky.length && !xungNguoi && !TRUC_TRANH.has(truc)
      ? VIEC.filter((v) => v.truc.includes(truc)).map((v) => v.ten)
      : [];
  const le: Le[] = [
    ...(am.leap
      ? []
      : LE_AM.filter((x) => x.t === am.month && x.n === am.day).map(
          (x) => x.le,
        )),
    ...leLichRieng(y, m, d),
  ];
  if (
    !am.leap &&
    (am.day === 1 || am.day === 15) &&
    !le.some((x) => x.dao === "dan-gian" || x.dao === "phat")
  )
    le.push({
      ten: am.day === 1 ? "Mùng một, ngày thờ cúng" : "Ngày rằm, ngày thờ cúng",
      dao: "dan-gian",
    });
  const tom = [
    `${hoangDao ? "Ngày Hoàng đạo" : "Ngày Hắc đạo"} (${than}), trực ${truc}.`,
    ky.length ? `Rơi vào ${ky.join(", ")}.` : "",
    viecHop.length ? `Hợp: ${viecHop.join(", ").toLowerCase()}.` : "",
  ]
    .filter(Boolean)
    .join(" ");
  return {
    duong: { d, m, y, thu: new Date(Date.UTC(y, m - 1, d)).getUTCDay() },
    am: { d: am.day, m: am.month, y: am.year, nhuan: am.leap },
    amTQ:
      tq.day !== am.day || tq.month !== am.month || tq.leap !== am.leap
        ? { d: tq.day, m: tq.month, y: tq.year, nhuan: tq.leap }
        : null,
    canChiNgay: ngay.text,
    canChiThang: thang.text,
    canChiNam: nam.text,
    tiet,
    truc,
    trucY: TRUC_Y[truc],
    than,
    hoangDao,
    gioHoangDao: gio,
    huong: { hyThan: HY_THAN[ngay.canIdx], taiThan: TAI_THAN[ngay.canIdx] },
    ky,
    tuoiXung: CHI[chiXung],
    voiNguoi,
    viecHop,
    le,
    tom,
  };
}

/** Lịch một tháng dương. */
export function xemThang(
  y: number,
  m: number,
  nguoi: NguoiXem = null,
): NgayXem[] {
  const so = new Date(Date.UTC(y, m, 0)).getUTCDate();
  return Array.from({ length: so }, (_, i) => xemNgay(y, m, i + 1, nguoi));
}

/** Các ngày hợp một việc trong khoảng ngày tới (mặc định 60 ngày). */
export function timNgayHop(
  tu: { y: number; m: number; d: number },
  viec: string,
  nguoi: NguoiXem = null,
  soNgay = 60,
): NgayXem[] {
  const v = VIEC.find((x) => x.id === viec);
  if (!v) return [];
  const out: NgayXem[] = [];
  const goc = Date.UTC(tu.y, tu.m - 1, tu.d);
  for (let i = 0; i < soNgay; i++) {
    const x = new Date(goc + i * 86400000);
    const n = xemNgay(
      x.getUTCFullYear(),
      x.getUTCMonth() + 1,
      x.getUTCDate(),
      nguoi,
    );
    if (n.viecHop.includes(v.ten)) out.push(n);
  }
  return out;
}

/** Lễ sắp tới trong khoảng ngày tới. */
export function leSapToi(
  tu: { y: number; m: number; d: number },
  soNgay = 120,
  dao?: Le["dao"][],
): { ngay: NgayXem; le: Le }[] {
  const out: { ngay: NgayXem; le: Le }[] = [];
  const goc = Date.UTC(tu.y, tu.m - 1, tu.d);
  for (let i = 0; i < soNgay; i++) {
    const x = new Date(goc + i * 86400000);
    const n = xemNgay(x.getUTCFullYear(), x.getUTCMonth() + 1, x.getUTCDate());
    for (const le of n.le)
      if (!dao || dao.includes(le.dao))
        if (!/^Mùng một|^Ngày rằm/.test(le.ten)) out.push({ ngay: n, le });
  }
  return out;
}

export const THU = [
  "Chủ nhật",
  "Thứ hai",
  "Thứ ba",
  "Thứ tư",
  "Thứ năm",
  "Thứ sáu",
  "Thứ bảy",
];
export const LOI_NGAY_TOT =
  "Xem theo lối truyền thống (ngày Hoàng đạo, 12 trực, giờ Hoàng đạo, hướng xuất hành, ngày kỵ, tuổi xung) để tham khảo khi sắp xếp việc. Không chấm điểm, không phán; quyết định là của bạn.";
