/** Âm lịch theo Hồ Ngọc Đức, dựa trên công thức Jean Meeus. */
let PI = Math.PI;
function INT(d: number) {
  return Math.floor(d);
}

import { stems as CAN, branches as CHI } from "../systems";

// Ngũ hành của Can / Chi (key ASCII theo schema: kim, moc, thuy, hoa, tho)
let HANH_CAN = [
  "moc",
  "moc",
  "hoa",
  "hoa",
  "tho",
  "tho",
  "kim",
  "kim",
  "thuy",
  "thuy",
];
let HANH_CHI = [
  "thuy",
  "tho",
  "moc",
  "moc",
  "tho",
  "hoa",
  "hoa",
  "tho",
  "kim",
  "kim",
  "tho",
  "thuy",
];
let HANH_LABEL = {
  kim: "Kim",
  moc: "Mộc",
  thuy: "Thủy",
  hoa: "Hỏa",
  tho: "Thổ",
};

function jdFromDate(dd: number, mm: number, yy: number) {
  let a = INT((14 - mm) / 12);
  let y = yy + 4800 - a;
  let m = mm + 12 * a - 3;
  let jd =
    dd +
    INT((153 * m + 2) / 5) +
    365 * y +
    INT(y / 4) -
    INT(y / 100) +
    INT(y / 400) -
    32045;
  if (jd < 2299161) {
    jd = dd + INT((153 * m + 2) / 5) + 365 * y + INT(y / 4) - 32083;
  }
  return jd;
}

function jdToDate(jd: number) {
  let a, b, c;
  if (jd > 2299160) {
    a = jd + 32044;
    b = INT((4 * a + 3) / 146097);
    c = a - INT((b * 146097) / 4);
  } else {
    b = 0;
    c = jd + 32082;
  }
  let d = INT((4 * c + 3) / 1461);
  let e = c - INT((1461 * d) / 4);
  let m = INT((5 * e + 2) / 153);
  let day = e - INT((153 * m + 2) / 5) + 1;
  let month = m + 3 - 12 * INT(m / 10);
  let year = b * 100 + d - 4800 + INT(m / 10);
  return [day, month, year];
}

// Thời điểm Sóc (trăng mới) thứ k tính từ 1900-01-01, trả về JD (giờ UT, ngày Julius có phần thập phân)
function newMoon(k: number) {
  let T = k / 1236.85;
  let T2 = T * T;
  let T3 = T2 * T;
  let dr = PI / 180;
  let Jd1 = 2415020.75933 + 29.53058868 * k + 0.0001178 * T2 - 0.000000155 * T3;
  Jd1 = Jd1 + 0.00033 * Math.sin((166.56 + 132.87 * T - 0.009173 * T2) * dr);
  let M = 359.2242 + 29.10535608 * k - 0.0000333 * T2 - 0.00000347 * T3;
  let Mpr = 306.0253 + 385.81691806 * k + 0.0107306 * T2 + 0.00001236 * T3;
  let F = 21.2964 + 390.67050646 * k - 0.0016528 * T2 - 0.00000239 * T3;
  let C1 =
    (0.1734 - 0.000393 * T) * Math.sin(M * dr) + 0.0021 * Math.sin(2 * dr * M);
  C1 = C1 - 0.4068 * Math.sin(Mpr * dr) + 0.0161 * Math.sin(dr * 2 * Mpr);
  C1 = C1 - 0.0004 * Math.sin(dr * 3 * Mpr);
  C1 = C1 + 0.0104 * Math.sin(dr * 2 * F) - 0.0051 * Math.sin(dr * (M + Mpr));
  C1 =
    C1 -
    0.0074 * Math.sin(dr * (M - Mpr)) +
    0.0004 * Math.sin(dr * (2 * F + M));
  C1 =
    C1 -
    0.0004 * Math.sin(dr * (2 * F - M)) -
    0.0006 * Math.sin(dr * (2 * F + Mpr));
  C1 =
    C1 +
    0.001 * Math.sin(dr * (2 * F - Mpr)) +
    0.0005 * Math.sin(dr * (2 * Mpr + M));
  let deltat;
  if (T < -11) {
    deltat =
      0.001 +
      0.000839 * T +
      0.0002261 * T2 -
      0.00000845 * T3 -
      0.000000081 * T * T3;
  } else {
    deltat = -0.000278 + 0.000265 * T + 0.000262 * T2;
  }
  return Jd1 + C1 - deltat;
}

// Kinh độ mặt trời (radian) — công thức rút gọn của thuật toán đổi lịch
function sunLongitudeRad(jdn: number) {
  let T = (jdn - 2451545.0) / 36525;
  let T2 = T * T;
  let dr = PI / 180;
  let M = 357.5291 + 35999.0503 * T - 0.0001559 * T2 - 0.00000048 * T * T2;
  let L0 = 280.46645 + 36000.76983 * T + 0.0003032 * T2;
  let DL = (1.9146 - 0.004817 * T - 0.000014 * T2) * Math.sin(dr * M);
  DL =
    DL +
    (0.019993 - 0.000101 * T) * Math.sin(dr * 2 * M) +
    0.00029 * Math.sin(dr * 3 * M);
  let L = (L0 + DL) * dr;
  L = L - PI * 2 * INT(L / (PI * 2));
  return L;
}

function getSunLongitude(dayNumber: number, timeZone: number) {
  return INT((sunLongitudeRad(dayNumber - 0.5 - timeZone / 24) / PI) * 6);
}
function getNewMoonDay(k: number, timeZone: number) {
  return INT(newMoon(k) + 0.5 + timeZone / 24);
}
function getLunarMonth11(yy: number, timeZone: number) {
  let off = jdFromDate(31, 12, yy) - 2415021;
  let k = INT(off / 29.530588853);
  let nm = getNewMoonDay(k, timeZone);
  let sunLong = getSunLongitude(nm, timeZone);
  if (sunLong >= 9) nm = getNewMoonDay(k - 1, timeZone);
  return nm;
}
function getLeapMonthOffset(a11: number, timeZone: number) {
  let k = INT((a11 - 2415021.076998695) / 29.530588853 + 0.5);
  let last = 0;
  let i = 1;
  let arc = getSunLongitude(getNewMoonDay(k + i, timeZone), timeZone);
  do {
    last = arc;
    i++;
    arc = getSunLongitude(getNewMoonDay(k + i, timeZone), timeZone);
  } while (arc !== last && i < 14);
  return i - 1;
}

/** Múi giờ dùng cho âm lịch VN theo ngày dương (tự động): +8 trước 1968-01-01, +7 từ đó. */
function autoLunarTimeZone(dd: number, mm: number, yy: number) {
  return jdFromDate(dd, mm, yy) < jdFromDate(1, 1, 1968) ? 8 : 7;
}

/** Đổi dương -> âm. Trả về {day, month, year, leap, jd, timeZone} */
function solarToLunar(dd: number, mm: number, yy: number, timeZone: number) {
  if (timeZone == null) timeZone = autoLunarTimeZone(dd, mm, yy);
  let dayNumber = jdFromDate(dd, mm, yy);
  let k = INT((dayNumber - 2415021.076998695) / 29.530588853);
  let monthStart = getNewMoonDay(k + 1, timeZone);
  // Sửa biên: công thức k có thể lệch 1 tháng ở vài ngày sát Sóc (gây "ngày 0") -> lùi tới khi đúng
  while (monthStart > dayNumber) {
    k -= 1;
    monthStart = getNewMoonDay(k + 1, timeZone);
  }
  let a11 = getLunarMonth11(yy, timeZone);
  let b11 = a11;
  let lunarYear;
  if (a11 >= monthStart) {
    lunarYear = yy;
    a11 = getLunarMonth11(yy - 1, timeZone);
  } else {
    lunarYear = yy + 1;
    b11 = getLunarMonth11(yy + 1, timeZone);
  }
  let lunarDay = dayNumber - monthStart + 1;
  let diff = INT((monthStart - a11) / 29);
  let lunarLeap = 0;
  let lunarMonth = diff + 11;
  if (b11 - a11 > 365) {
    let leapMonthDiff = getLeapMonthOffset(a11, timeZone);
    if (diff >= leapMonthDiff) {
      lunarMonth = diff + 10;
      if (diff === leapMonthDiff) lunarLeap = 1;
    }
  }
  if (lunarMonth > 12) lunarMonth = lunarMonth - 12;
  if (lunarMonth >= 11 && diff < 4) lunarYear -= 1;
  return {
    day: lunarDay,
    month: lunarMonth,
    year: lunarYear,
    leap: lunarLeap === 1,
    jd: dayNumber,
    timeZone: timeZone,
  };
}

/** Đổi âm -> dương. Trả về [dd, mm, yy] hoặc null nếu không tồn tại (vd tháng nhuận sai). */
function lunarToSolar(
  lunarDay: number,
  lunarMonth: number,
  lunarYear: number,
  lunarLeap: number,
  timeZone: number,
) {
  if (timeZone == null) timeZone = lunarYear < 1968 ? 8 : 7;
  let a11, b11;
  if (lunarMonth < 11) {
    a11 = getLunarMonth11(lunarYear - 1, timeZone);
    b11 = getLunarMonth11(lunarYear, timeZone);
  } else {
    a11 = getLunarMonth11(lunarYear, timeZone);
    b11 = getLunarMonth11(lunarYear + 1, timeZone);
  }
  let k = INT(0.5 + (a11 - 2415021.076998695) / 29.530588853);
  let off = lunarMonth - 11;
  if (off < 0) off += 12;
  if (b11 - a11 > 365) {
    let leapOff = getLeapMonthOffset(a11, timeZone);
    let leapMonth = leapOff - 2;
    if (leapMonth < 0) leapMonth += 12;
    if (lunarLeap && lunarMonth !== leapMonth) return null;
    else if (lunarLeap || off >= leapOff) off += 1;
  } else if (lunarLeap) {
    return null;
  }
  let monthStart = getNewMoonDay(k + off, timeZone);
  return jdToDate(monthStart + lunarDay - 1);
}

// ---- Can Chi ----
function canChi(canIdx: number, chiIdx: number) {
  return {
    can: CAN[canIdx],
    chi: CHI[chiIdx],
    canIdx: canIdx,
    chiIdx: chiIdx,
    text: CAN[canIdx] + " " + CHI[chiIdx],
  };
}
function mod(n: number, m: number) {
  return ((n % m) + m) % m;
}
/** Số thứ tự trong vòng Lục Thập Hoa Giáp (0 = Giáp Tý) */
function sexagenaryIndex(canIdx: number, chiIdx: number) {
  return mod(6 * canIdx - 5 * chiIdx, 60);
}

function yearCanChi(lunarYear: number) {
  return canChi(mod(lunarYear + 6, 10), mod(lunarYear + 8, 12));
}
/** Can Chi tháng âm lịch (dùng cho Tử Vi / hiển thị lịch). Tháng nhuận dùng Can Chi của tháng chính. */
function lunarMonthCanChi(lunarMonth: number, lunarYear: number) {
  return canChi(
    mod(lunarYear * 12 + lunarMonth + 3, 10),
    mod(lunarMonth + 1, 12),
  );
}
function dayCanChi(jd: number) {
  return canChi(mod(jd + 9, 10), mod(jd + 1, 12));
}
/** Chỉ số chi giờ từ giờ:phút (23:00–00:59 = Tý) */

export {
  jdFromDate,
  newMoon,
  solarToLunar,
  lunarToSolar,
  yearCanChi,
  lunarMonthCanChi,
  dayCanChi,
};
