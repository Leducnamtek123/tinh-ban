import * as calendar from "./calendar";
import * as astro from "./astro";

const mod = (n: number, m: number) => ((n % m) + m) % m;

/* ---------- Ngày Julius (nửa đêm UT là x,5) ---------- */

export function jdNuaDem(y: number, m: number, d: number): number {
  if (m <= 2) {
    y -= 1;
    m += 12;
  }
  const A = Math.floor(y / 100);
  const B = 2 - A + Math.floor(A / 4);
  return (
    Math.floor(365.25 * (y + 4716)) +
    Math.floor(30.6001 * (m + 1)) +
    d +
    B -
    1524.5
  );
}

const congNgay = (y: number, m: number, d: number, n: number) => {
  const x = new Date(Date.UTC(y, m - 1, d + n));
  return { y: x.getUTCFullYear(), m: x.getUTCMonth() + 1, d: x.getUTCDate() };
};
const khoa = (o: { y: number; m: number; d: number }) => `${o.y}-${o.m}-${o.d}`;
const thuCua = (y: number, m: number, d: number) =>
  new Date(Date.UTC(y, m - 1, d)).getUTCDay();

/* ---------- Hồi giáo (Hijri dạng bảng) ---------- */

const HIJRI_GOC = 1948439.5;
export const THANG_HIJRI = [
  "Muharram",
  "Safar",
  "Rabi' al-Awwal",
  "Rabi' al-Thani",
  "Jumada al-Ula",
  "Jumada al-Akhirah",
  "Rajab",
  "Sha'ban",
  "Ramadan",
  "Shawwal",
  "Dhu al-Qa'dah",
  "Dhu al-Hijjah",
];
const hijriSangJd = (y: number, m: number, d: number) =>
  d +
  Math.ceil(29.5 * (m - 1)) +
  (y - 1) * 354 +
  Math.floor((3 + 11 * y) / 30) +
  HIJRI_GOC -
  1;

export function hijri(
  y: number,
  m: number,
  d: number,
): { y: number; m: number; d: number; tenThang: string } {
  const jd = jdNuaDem(y, m, d);
  const nam = Math.floor((30 * (jd - HIJRI_GOC) + 10646) / 10631);
  const thang = Math.min(
    12,
    Math.ceil((jd - (29 + hijriSangJd(nam, 1, 1))) / 29.5) + 1,
  );
  const ngay = jd - hijriSangJd(nam, thang, 1) + 1;
  return {
    y: nam,
    m: thang,
    d: Math.round(ngay),
    tenThang: THANG_HIJRI[thang - 1],
  };
}

const LE_HIJRI: { t: number; n: number; ten: string; ghi?: string }[] = [
  { t: 1, n: 1, ten: "Năm mới Hồi giáo (1 Muharram)" },
  { t: 1, n: 10, ten: "Ngày Ashura" },
  {
    t: 3,
    n: 12,
    ten: "Mawlid, ngày sinh Nhà tiên tri",
    ghi: "không phải mọi cộng đồng đều cử hành",
  },
  { t: 7, n: 27, ten: "Isra và Mi'raj (đêm hành trình)" },
  { t: 9, n: 1, ten: "Bắt đầu tháng chay Ramadan" },
  { t: 9, n: 27, ten: "Laylat al-Qadr (đêm định mệnh, thường đón đêm 27)" },
  { t: 10, n: 1, ten: "Lễ Eid al-Fitr (kết thúc tháng chay)" },
  { t: 12, n: 9, ten: "Ngày Arafah" },
  { t: 12, n: 10, ten: "Lễ Eid al-Adha (lễ hiến sinh)" },
];

/* ---------- Thiên Chúa giáo (lịch phụng vụ Rôma) ---------- */

/** Ngày Phục Sinh theo công thức Tây phương (thuật toán Gregory ẩn danh). Trả [ngày, tháng]. */
export function phucSinh(y: number): [number, number] {
  const a = y % 19,
    b = Math.floor(y / 100),
    c = y % 100,
    d = Math.floor(b / 4),
    e = b % 4;
  const f = Math.floor((b + 8) / 25),
    g = Math.floor((b - f + 1) / 3),
    h = (19 * a + b - d - g + 15) % 30;
  const i = Math.floor(c / 4),
    k = c % 4,
    l = (32 + 2 * e + 2 * i - h - k) % 7,
    m = Math.floor((a + 11 * h + 22 * l) / 451);
  const thang = Math.floor((h + l - 7 * m + 114) / 31),
    ngay = ((h + l - 7 * m + 114) % 31) + 1;
  return [ngay, thang];
}
const sangNgay = (y: number, m: number, d: number) =>
  Date.UTC(y, m - 1, d) / 86400000;
const phucSinhSo = (y: number) => {
  const [d, m] = phucSinh(y);
  return sangNgay(y, m, d);
};
/** Chúa nhật I Mùa Vọng: Chúa nhật thứ tư trước Giáng Sinh (27/11 đến 3/12). */
export const vongI = (y: number) => {
  const w = thuCua(y, 12, 25);
  return sangNgay(y, 12, 25) - (w === 0 ? 7 : w) - 21;
};
/** Lễ Chúa Giêsu chịu phép rửa: Chúa nhật sau 6/1 (cách tính đơn giản). */
const chiuPhepRua = (y: number) => {
  const w = thuCua(y, 1, 6);
  return sangNgay(y, 1, 6) + (w === 0 ? 7 : 7 - w);
};

export type MuaPhungVu = {
  mua: string;
  tuan: number | null;
  mau: string;
  namABC: "A" | "B" | "C";
  namChanLe: "I" | "II";
};

export function phungVu(y: number, m: number, d: number): MuaPhungVu {
  const t = sangNgay(y, m, d);
  const E = phucSinhSo(y);
  const tro = E - 46;
  const vong = vongI(y);
  const namKet = t >= vong ? y + 1 : y;
  const namABC = (["C", "A", "B"] as const)[namKet % 3];
  const namChanLe: "I" | "II" = namKet % 2 === 1 ? "I" : "II";
  const tuanTu = (goc: number) => Math.floor((t - goc) / 7) + 1;
  let mua: string,
    mau: string,
    tuan: number | null = null;
  if (t >= vong && t < sangNgay(y, 12, 25)) {
    mua = "Mùa Vọng";
    mau = "tím";
    tuan = tuanTu(vong);
  } else if (t >= sangNgay(y, 12, 25) || t <= chiuPhepRua(y)) {
    mua = "Mùa Giáng Sinh";
    mau = "trắng";
  } else if (t < tro) {
    mua = "Mùa Thường niên";
    mau = "xanh lá";
    tuan = Math.floor((t - chiuPhepRua(y)) / 7) + 1;
  } else if (t < E - 3) {
    mua = "Mùa Chay";
    mau = "tím";
    tuan = t < tro + 4 ? null : Math.floor((t - (tro + 4)) / 7) + 1;
  } else if (t < E) {
    mua = "Tam Nhật Vượt Qua";
    mau = "trắng, đỏ";
  } else if (t <= E + 49) {
    mua = "Mùa Phục Sinh";
    mau = "trắng";
    tuan = tuanTu(E);
  } else {
    mua = "Mùa Thường niên";
    mau = "xanh lá";
    // Đếm ngược từ Chúa nhật Chúa Kitô Vua (tuần 34).
    tuan = 34 - Math.floor((vongI(y) - 1 - t) / 7);
  }
  return { mua, tuan, mau, namABC, namChanLe };
}

function leThienChua(
  y: number,
  m: number,
  d: number,
): { ten: string; ghi?: string }[] {
  const t = sangNgay(y, m, d);
  const E = phucSinhSo(y);
  const out: { ten: string; ghi?: string }[] = [];
  const co = (n: number, ten: string, ghi?: string) => {
    if (t === n) out.push(ghi ? { ten, ghi } : { ten });
  };
  co(sangNgay(y, 1, 1), "Lễ Đức Maria Mẹ Thiên Chúa, Tết Dương lịch");
  co(
    sangNgay(y, 1, 6),
    "Lễ Hiển Linh",
    "Việt Nam cử hành vào Chúa nhật từ 2 đến 8/1",
  );
  co(E - 46, "Thứ Tư Lễ Tro, bắt đầu Mùa Chay");
  co(E - 7, "Chúa nhật Lễ Lá");
  co(E - 3, "Thứ Năm Tuần Thánh");
  co(E - 2, "Thứ Sáu Tuần Thánh");
  co(E, "Lễ Phục Sinh");
  co(E + 39, "Lễ Chúa Thăng Thiên", "nhiều nơi cử hành vào Chúa nhật kế tiếp");
  co(E + 49, "Lễ Chúa Thánh Thần Hiện Xuống");
  co(sangNgay(y, 8, 15), "Lễ Đức Mẹ Lên Trời");
  co(sangNgay(y, 11, 1), "Lễ Các Thánh");
  co(sangNgay(y, 11, 2), "Lễ Cầu cho các tín hữu đã qua đời");
  co(vongI(y) - 7, "Lễ Chúa Kitô Vua");
  co(vongI(y), "Chúa nhật I Mùa Vọng, đầu năm phụng vụ");
  co(sangNgay(y, 12, 8), "Lễ Đức Mẹ Vô Nhiễm Nguyên Tội");
  co(sangNgay(y, 12, 24), "Đêm Giáng Sinh");
  co(sangNgay(y, 12, 25), "Lễ Giáng Sinh");
  return out;
}

/* ---------- Ấn Độ giáo (amanta, tithi) ---------- */

export const THANG_AN_DO = [
  "Chaitra",
  "Vaishakha",
  "Jyeshtha",
  "Ashadha",
  "Shravana",
  "Bhadrapada",
  "Ashvin",
  "Kartika",
  "Margashirsha",
  "Pausha",
  "Magha",
  "Phalguna",
];
export const TITHI = [
  "Pratipada",
  "Dvitiya",
  "Tritiya",
  "Chaturthi",
  "Panchami",
  "Shashthi",
  "Saptami",
  "Ashtami",
  "Navami",
  "Dashami",
  "Ekadashi",
  "Dvadashi",
  "Trayodashi",
  "Chaturdashi",
];
/** Ayanamsa Lahiri gần đúng (độ). */
const ayanamsa = (jd: number) => 23.853 + ((jd - 2451545) / 365.25) * 0.013969;
const IST = 5.5 / 24;

function tithiLuc(jdUt: number): number {
  const A = astro;
  const lech = mod(A.moonLongitude(jdUt) - A.sunApparentLongitude(jdUt), 360);
  return Math.floor(lech / 12) + 1;
}
const cungSaoLuc = (jdUt: number) =>
  Math.floor(mod(astro.sunApparentLongitude(jdUt) - ayanamsa(jdUt), 360) / 30);

/** Tháng amanta chứa thời điểm jdUt: tên theo cung Mặt Trời (sidereal) lúc trăng non mở tháng; tháng không có sankranti là tháng nhuận (adhika). */
function thangAnDo(jdUt: number): { idx: number; nhuan: boolean } {
  const C = calendar;
  let k = Math.floor((jdUt - 2415021.076998695) / 29.530588853);
  // newMoon trả ngày Julius của trăng non (giờ UT).
  while (C.newMoon(k + 1) <= jdUt) k++;
  while (C.newMoon(k) > jdUt) k--;
  const s = cungSaoLuc(C.newMoon(k));
  const s2 = cungSaoLuc(C.newMoon(k + 1));
  return { idx: mod(s + 1, 12), nhuan: s2 === s };
}

/** jd UT của một giờ IST trong ngày dương (y, m, d). */
const jdIst = (y: number, m: number, d: number, gio: number) =>
  jdNuaDem(y, m, d) + gio / 24 - IST;

export type NgayAnDo = {
  thang: string;
  nhuan: boolean;
  paksha: "Shukla" | "Krishna";
  tithi: number;
  tenTithi: string;
  vikram: number;
  shaka: number;
};

export function anDo(y: number, m: number, d: number): NgayAnDo {
  const jd = jdIst(y, m, d, 6); // lúc mặt trời mọc chừng 6 giờ IST
  const t = tithiLuc(jd);
  const th = thangAnDo(jd);
  const paksha = t <= 15 ? "Shukla" : "Krishna";
  const trongNua = t <= 15 ? t : t - 15;
  const tenTithi =
    t === 15
      ? "Purnima (rằm)"
      : t === 30
        ? "Amavasya (trăng non)"
        : TITHI[trongNua - 1];
  const vikram = (m >= 3 && th.idx <= 9) || m >= 11 ? y + 57 : y + 56;
  return {
    thang: THANG_AN_DO[th.idx],
    nhuan: th.nhuan,
    paksha,
    tithi: t,
    tenTithi,
    vikram,
    shaka: vikram - 135,
  };
}

/** Lễ Ấn Độ giáo: tháng amanta, tithi, giờ IST để xét tithi. */
const LE_AN_DO: {
  thang: number;
  tithi: number;
  gio: number;
  ten: string;
  sau?: number;
  ghi?: string;
}[] = [
  {
    thang: 10,
    tithi: 29,
    gio: 23.9,
    ten: "Maha Shivaratri (đêm lớn thờ thần Shiva)",
  },
  {
    thang: 11,
    tithi: 15,
    gio: 6,
    ten: "Holi (lễ hội sắc màu)",
    sau: 1,
    ghi: "đêm trước là Holika Dahan",
  },
  { thang: 0, tithi: 9, gio: 12, ten: "Rama Navami" },
  { thang: 4, tithi: 23, gio: 23.9, ten: "Krishna Janmashtami" },
  { thang: 5, tithi: 4, gio: 12, ten: "Ganesh Chaturthi" },
  { thang: 6, tithi: 1, gio: 6, ten: "Bắt đầu Navaratri" },
  { thang: 6, tithi: 10, gio: 14, ten: "Dussehra (Vijayadashami)" },
  {
    thang: 6,
    tithi: 30,
    gio: 18.5,
    ten: "Diwali (lễ hội ánh sáng, Lakshmi Puja)",
  },
];

function leAnDo(
  y: number,
  m: number,
  d: number,
): { ten: string; ghi?: string }[] {
  const out: { ten: string; ghi?: string }[] = [];
  for (const L of LE_AN_DO) {
    // Lễ "sau" một ngày: xét ngày hôm trước.
    const g = L.sau ? congNgay(y, m, d, -L.sau) : { y, m, d };
    const jd = jdIst(g.y, g.m, g.d, L.gio);
    const t = tithiLuc(jd);
    const truoc = congNgay(g.y, g.m, g.d, -1);
    const tT = tithiLuc(jdIst(truoc.y, truoc.m, truoc.d, L.gio));
    const lui = (x: number) => (x === 1 ? 30 : x - 1);
    // Ngày lễ: ngày đầu tiên tithi đúng lúc xét; nếu tithi đó bị "mất" (kshaya) thì lấy ngày tithi kế tiếp liền sau tithi trước nó.
    const trung = t === L.tithi && tT !== L.tithi;
    const mat = t === (L.tithi % 30) + 1 && tT === lui(L.tithi);
    if (!trung && !mat) continue;
    const th = thangAnDo(jd);
    if (th.idx !== L.thang || th.nhuan) continue;
    out.push({
      ten: L.ten,
      ghi: [L.ghi, "có thể lệch 1 ngày theo vùng"].filter(Boolean).join("; "),
    });
  }
  // Makar Sankranti: Mặt Trời (sidereal) vào cung Ma Kết trong ngày này, giờ Ấn Độ.
  const s0 = cungSaoLuc(jdIst(y, m, d, 0));
  const s1 = cungSaoLuc(jdIst(y, m, d, 24));
  if (s0 === 8 && s1 === 9)
    out.push({
      ten: "Makar Sankranti (Mặt Trời vào cung Ma Kết)",
      ghi: "có thể lệch 1 ngày theo vùng",
    });
  return out;
}

/* ---------- Phật lịch ---------- */

export function phatLich(
  y: number,
  m: number,
  d: number,
): {
  nam: number;
  am: { d: number; m: number; nhuan: boolean };
  ngayTu: string | null;
} {
  const C = calendar;
  const am = C.solarToLunar(d, m, y, 7);
  const [pd, pm, py] = C.lunarToSolar(15, 4, am.year, 0, 7)!;
  const sauPhatDan = sangNgay(y, m, d) >= sangNgay(py, pm, pd);
  // Năm Phật lịch theo năm âm: từ Phật Đản năm âm X là X + 544.
  const nam = am.year + (sauPhatDan ? 544 : 543);
  const ngayTu = am.leap
    ? null
    : am.day === 1
      ? "Mùng một: ngày sám hối, tụng giới"
      : am.day === 15
        ? "Ngày rằm: ngày sám hối, tụng giới"
        : am.day === 8 ||
            am.day === 23 ||
            am.day === 14 ||
            am.day === 29 ||
            am.day === 30
          ? "Ngày trai giới (lối lục trai)"
          : null;
  return { nam, am: { d: am.day, m: am.month, nhuan: am.leap }, ngayTu };
}

/* ---------- Danh mục tôn giáo và lịch ---------- */

export type Dao =
  | "dan-gian"
  | "phat"
  | "cong-giao"
  | "hoi-giao"
  | "an-do-giao"
  | "cao-dai"
  | "hoa-hao";
export const DAO_THE_GIOI: Dao[] = [
  "cong-giao",
  "hoi-giao",
  "an-do-giao",
  "phat",
];
export const TEN_DAO: Record<Dao, string> = {
  "dan-gian": "Lễ Tết, thờ cúng",
  phat: "Phật giáo",
  "cong-giao": "Thiên Chúa giáo",
  "hoi-giao": "Hồi giáo",
  "an-do-giao": "Ấn Độ giáo",
  "cao-dai": "Cao Đài",
  "hoa-hao": "Phật giáo Hòa Hảo",
};
export const DAO_KEY = "tinh-ban:ngay-tot-dao:v1";
export const DAO_MAC_DINH: Dao[] = [
  "dan-gian",
  "phat",
  "cong-giao",
  "hoi-giao",
  "an-do-giao",
  "cao-dai",
  "hoa-hao",
];

export function docDao(): Dao[] {
  try {
    const raw = globalThis.localStorage?.getItem(DAO_KEY);
    const x = raw
      ? (JSON.parse(raw) as string[]).filter((d): d is Dao =>
          Object.hasOwn(TEN_DAO, d),
        )
      : null;
    return x ?? [...DAO_MAC_DINH];
  } catch {
    return [...DAO_MAC_DINH];
  }
}
export function ghiDao(ds: Dao[]) {
  try {
    globalThis.localStorage?.setItem(DAO_KEY, JSON.stringify(ds));
  } catch {
    /* bỏ qua */
  }
}

export type LeTonGiao = { ten: string; dao: Dao; ghi?: string };

/** Lễ tính theo lịch riêng (Thiên Chúa giáo, Hồi giáo, Ấn Độ giáo) cho một ngày dương. Lễ theo âm lịch nằm ở ngay-tot.ts. */
export function leLichRieng(y: number, m: number, d: number): LeTonGiao[] {
  const h = hijri(y, m, d);
  return [
    ...leThienChua(y, m, d).map((x) => ({ ...x, dao: "cong-giao" as const })),
    ...LE_HIJRI.filter((x) => x.t === h.m && x.n === h.d).map((x) => ({
      ten: x.ten,
      dao: "hoi-giao" as const,
      ghi: [x.ghi, "theo lịch Hijri dạng bảng, thực tế có thể lệch 1 ngày"]
        .filter(Boolean)
        .join("; "),
    })),
    ...leAnDo(y, m, d).map((x) => ({ ...x, dao: "an-do-giao" as const })),
  ];
}

export type IdLich =
  | "am"
  | "duong"
  | "phat"
  | "thien-chua"
  | "hoi-giao"
  | "an-do";
export const LICH: {
  id: IdLich;
  ten: string;
  ngan: string;
  dao: Dao[];
  cachTinh: string;
}[] = [
  {
    id: "am",
    ten: "Âm lịch",
    ngan: "Âm lịch",
    dao: ["dan-gian"],
    cachTinh:
      "Âm lịch Việt Nam tính theo kinh tuyến UTC+7 (giờ Hà Nội); lịch Trung Quốc (UTC+8) hiện kèm khi khác ngày.",
  },
  {
    id: "duong",
    ten: "Dương lịch",
    ngan: "Dương lịch",
    dao: [],
    cachTinh: "Lịch Gregory, dùng chung toàn thế giới.",
  },
  {
    id: "phat",
    ten: "Phật lịch",
    ngan: "Phật lịch",
    dao: ["phat", "hoa-hao"],
    cachTinh:
      "Năm Phật lịch theo Giáo hội Phật giáo Việt Nam, tăng từ lễ Phật Đản (rằm tháng Tư âm lịch). Lễ Phật theo âm lịch Việt Nam. Nam tông có thể tính khác.",
  },
  {
    id: "thien-chua",
    ten: "Lịch Thiên Chúa giáo (phụng vụ)",
    ngan: "Thiên Chúa giáo",
    dao: ["cong-giao"],
    cachTinh:
      "Lịch phụng vụ Rôma: Mùa Vọng, Giáng Sinh, Thường niên, Chay, Phục Sinh. Phục Sinh theo công thức Tây phương; Chính Thống giáo có thể khác ngày.",
  },
  {
    id: "hoi-giao",
    ten: "Lịch Hồi giáo (Hijri)",
    ngan: "Hồi giáo",
    dao: ["hoi-giao"],
    cachTinh:
      "Lịch Hijri dạng bảng (chu kỳ 30 năm). Thực tế nhiều nơi bắt đầu tháng khi thấy trăng non nên có thể lệch 1 ngày.",
  },
  {
    id: "an-do",
    ten: "Lịch Ấn Độ giáo",
    ngan: "Ấn Độ giáo",
    dao: ["an-do-giao"],
    cachTinh:
      "Lịch âm dương kiểu amanta (tháng bắt đầu từ trăng non), tithi xét theo giờ Ấn Độ (UTC+5:30), ayanamsa Lahiri gần đúng. Ngày lễ có thể lệch 1 ngày theo vùng.",
  },
];
export const lichTheoId = (id: string) =>
  LICH.find((l) => l.id === id) ?? LICH[0];

const THU_TEN = [
  "Chủ nhật",
  "Thứ hai",
  "Thứ ba",
  "Thứ tư",
  "Thứ năm",
  "Thứ sáu",
  "Thứ bảy",
];

/** Ngày đang chọn đọc theo một lịch: tiêu đề và các dòng thông tin. */
export function xemTheoLich(
  id: IdLich,
  y: number,
  m: number,
  d: number,
): { tieuDe: string; dong: [string, string][] } {
  const C = calendar;
  switch (id) {
    case "am": {
      const am = C.solarToLunar(d, m, y, 7);
      const tq = C.solarToLunar(d, m, y, 8);
      return {
        tieuDe: `Ngày ${am.day} tháng ${am.month}${am.leap ? " nhuận" : ""} năm ${C.yearCanChi(am.year).text}`,
        dong: [
          ["Can chi ngày", C.dayCanChi(C.jdFromDate(d, m, y)).text],
          ["Tháng", C.lunarMonthCanChi(am.month, am.year).text],
          ...(tq.day !== am.day || tq.month !== am.month
            ? ([
                [
                  "Lịch Trung Quốc",
                  `${tq.day}/${tq.month}${tq.leap ? " nhuận" : ""}`,
                ],
              ] as [string, string][])
            : []),
        ],
      };
    }
    case "duong": {
      const dau = Date.UTC(y, 0, 1);
      const ngayThu = Math.round((Date.UTC(y, m - 1, d) - dau) / 86400000) + 1;
      const nhuan = (y % 4 === 0 && y % 100 !== 0) || y % 400 === 0;
      return {
        tieuDe: `${THU_TEN[thuCua(y, m, d)]}, ${d}/${m}/${y}`,
        dong: [
          ["Ngày thứ", `${ngayThu} trong năm (${nhuan ? 366 : 365} ngày)`],
          ["Quý", `Quý ${Math.ceil(m / 3)}`],
        ],
      };
    }
    case "phat": {
      const p = phatLich(y, m, d);
      return {
        tieuDe: `Phật lịch ${p.nam}`,
        dong: [
          ["Âm lịch", `${p.am.d}/${p.am.m}${p.am.nhuan ? " nhuận" : ""}`],
          ...(p.ngayTu ? ([["Ngày tu", p.ngayTu]] as [string, string][]) : []),
        ],
      };
    }
    case "thien-chua": {
      const v = phungVu(y, m, d);
      const cn = thuCua(y, m, d) === 0;
      return {
        tieuDe: `${v.mua}${v.tuan ? `, tuần ${v.tuan}` : ""}`,
        dong: [
          [
            "Năm phụng vụ",
            `Năm ${v.namABC} (Chúa nhật), năm ${v.namChanLe} (ngày thường)`,
          ],
          ["Màu áo lễ", v.mau],
          ...(cn
            ? ([["Hôm nay", "Chúa nhật, ngày của Chúa"]] as [string, string][])
            : []),
        ],
      };
    }
    case "hoi-giao": {
      const h = hijri(y, m, d);
      return {
        tieuDe: `${h.d} ${h.tenThang} ${h.y} AH`,
        dong: [
          ["Tháng", `${h.m}. ${h.tenThang}${h.m === 9 ? " (tháng chay)" : ""}`],
          ["Ngày nghỉ hằng tuần", "Thứ Sáu (ngày Jumu'ah)"],
        ],
      };
    }
    case "an-do": {
      const a = anDo(y, m, d);
      return {
        tieuDe: `${a.tenTithi}, ${a.paksha === "Shukla" ? "nửa sáng" : "nửa tối"} tháng ${a.thang}${a.nhuan ? " (nhuận)" : ""}`,
        dong: [
          ["Tithi", `${a.tithi}/30`],
          ["Năm", `Vikram Samvat ${a.vikram} · Shaka ${a.shaka}`],
          [
            "Cách gọi tháng",
            "amanta (miền Nam, miền Tây Ấn Độ); miền Bắc gọi nửa tối theo tháng sau",
          ],
        ],
      };
    }
  }
}

/** Ngày lễ quốc gia theo Dương lịch (Việt Nam), hiện ở phần Dương lịch. */
export const LE_QUOC_GIA: { t: number; n: number; ten: string }[] = [
  { t: 1, n: 1, ten: "Tết Dương lịch" },
  { t: 4, n: 30, ten: "Ngày Giải phóng miền Nam, thống nhất đất nước" },
  { t: 5, n: 1, ten: "Ngày Quốc tế Lao động" },
  { t: 9, n: 2, ten: "Quốc khánh" },
];

/** Các ngày lễ quốc gia sắp tới trong soNgay ngày. */
export function leQuocGiaSapToi(
  tu: { y: number; m: number; d: number },
  soNgay = 365,
): { y: number; m: number; d: number; ten: string }[] {
  const out: { y: number; m: number; d: number; ten: string }[] = [];
  for (let i = 0; i < soNgay; i++) {
    const x = congNgay(tu.y, tu.m, tu.d, i);
    for (const l of LE_QUOC_GIA)
      if (l.t === x.m && l.n === x.d) out.push({ ...x, ten: l.ten });
  }
  return out;
}

export { congNgay, khoa };
