/** Kinh độ biểu kiến theo Jean Meeus, ΔT theo Espenak & Meeus. */
let DR = Math.PI / 180;
function norm360(x: number) {
  x = x % 360;
  return x < 0 ? x + 360 : x;
}

/** ΔT (giây) theo năm thập phân */
function deltaT(y: number) {
  let t, u;
  if (y >= 2050 && y < 2150)
    return -20 + 32 * Math.pow((y - 1820) / 100, 2) - 0.5628 * (2150 - y);
  if (y >= 2005) {
    t = y - 2000;
    return 62.92 + 0.32217 * t + 0.005589 * t * t;
  }
  if (y >= 1986) {
    t = y - 2000;
    return (
      63.86 +
      0.3345 * t -
      0.060374 * t * t +
      0.0017275 * Math.pow(t, 3) +
      0.000651814 * Math.pow(t, 4) +
      0.00002373599 * Math.pow(t, 5)
    );
  }
  if (y >= 1961) {
    t = y - 1975;
    return 45.45 + 1.067 * t - (t * t) / 260 - Math.pow(t, 3) / 718;
  }
  if (y >= 1941) {
    t = y - 1950;
    return 29.07 + 0.407 * t - (t * t) / 233 + Math.pow(t, 3) / 2547;
  }
  if (y >= 1920) {
    t = y - 1920;
    return 21.2 + 0.84493 * t - 0.0761 * t * t + 0.0020936 * Math.pow(t, 3);
  }
  if (y >= 1900) {
    t = y - 1900;
    return (
      -2.79 +
      1.494119 * t -
      0.0598939 * t * t +
      0.0061966 * Math.pow(t, 3) -
      0.000197 * Math.pow(t, 4)
    );
  }
  if (y >= 1860) {
    t = y - 1860;
    return (
      7.62 +
      0.5737 * t -
      0.251754 * t * t +
      0.01680668 * Math.pow(t, 3) -
      0.0004473624 * Math.pow(t, 4) +
      Math.pow(t, 5) / 233174
    );
  }
  u = (y - 1820) / 100;
  return -20 + 32 * u * u;
}
function jdToYear(jd: number) {
  return 2000 + (jd - 2451545) / 365.25;
}
function jdeFromJdUT(jd: number) {
  return jd + deltaT(jdToYear(jd)) / 86400;
}

/** Kinh độ biểu kiến Mặt Trời (độ), đầu vào JD UT */
function sunApparentLongitude(jdUT: number) {
  let T = (jdeFromJdUT(jdUT) - 2451545) / 36525;
  let L0 = 280.46646 + 36000.76983 * T + 0.0003032 * T * T;
  let M = 357.52911 + 35999.05029 * T - 0.0001537 * T * T;
  let C =
    (1.914602 - 0.004817 * T - 0.000014 * T * T) * Math.sin(M * DR) +
    (0.019993 - 0.000101 * T) * Math.sin(2 * M * DR) +
    0.000289 * Math.sin(3 * M * DR);
  let omega = 125.04 - 1934.136 * T;
  return norm360(L0 + C - 0.00569 - 0.00478 * Math.sin(omega * DR));
}

/** Kinh độ Mặt Trăng (độ, hệ toạ độ hoàng đạo của ngày), đầu vào JD UT */
function moonLongitude(jdUT: number) {
  let T = (jdeFromJdUT(jdUT) - 2451545) / 36525;
  let Lp = 218.3164477 + 481267.88123421 * T - 0.0015786 * T * T;
  let D = 297.8501921 + 445267.1114034 * T - 0.0018819 * T * T;
  let M = 357.5291092 + 35999.0502909 * T - 0.0001536 * T * T;
  let Mp = 134.9633964 + 477198.8675055 * T + 0.0087414 * T * T;
  let F = 93.272095 + 483202.0175233 * T - 0.0036539 * T * T;
  let E = 1 - 0.002516 * T - 0.0000074 * T * T;
  let terms = [
    [0, 0, 1, 0, 6.288774],
    [2, 0, -1, 0, 1.274027],
    [2, 0, 0, 0, 0.658314],
    [0, 0, 2, 0, 0.213618],
    [0, 1, 0, 0, -0.185116],
    [0, 0, 0, 2, -0.114332],
    [2, 0, -2, 0, 0.058793],
    [2, -1, -1, 0, 0.057066],
    [2, 0, 1, 0, 0.053322],
    [2, -1, 0, 0, 0.045758],
    [0, 1, -1, 0, -0.040923],
    [1, 0, 0, 0, -0.03472],
    [0, 1, 1, 0, -0.030383],
    [2, 0, 0, -2, 0.015327],
    [0, 0, 1, 2, -0.012528],
    [0, 0, 1, -2, 0.01098],
    [4, 0, -1, 0, 0.010675],
    [0, 0, 3, 0, 0.010034],
    [4, 0, -2, 0, 0.008548],
    [2, 1, -1, 0, -0.007888],
    [2, 1, 0, 0, -0.006766],
    [1, 0, -1, 0, -0.005163],
    [1, 1, 0, 0, 0.004987],
    [2, -1, 1, 0, 0.004036],
    [2, 0, 2, 0, 0.003994],
    [4, 0, 0, 0, 0.003861],
    [2, 0, -3, 0, 0.003665],
    [0, 1, -2, 0, -0.002689],
    [2, 0, -1, 2, -0.002602],
    [2, -1, -2, 0, 0.00239],
    [1, 0, 1, 0, -0.002348],
    [2, -2, 0, 0, 0.002236],
    [0, 1, 2, 0, -0.00212],
    [0, 2, 0, 0, -0.002069],
    [2, -2, -1, 0, 0.002048],
    [2, 0, 1, -2, -0.001773],
    [2, 0, 0, 2, -0.001595],
    [4, -1, -1, 0, 0.001215],
    [0, 0, 2, 2, -0.00111],
    [3, 0, -1, 0, -0.000892],
    [2, 1, 1, 0, -0.00081],
    [4, -1, -2, 0, 0.000759],
    [0, 2, -1, 0, -0.000713],
    [2, 2, -1, 0, -0.0007],
    [2, 1, -2, 0, 0.000691],
    [2, -1, 0, -2, 0.000596],
    [4, 0, 1, 0, 0.000549],
    [0, 0, 4, 0, 0.000537],
    [4, -1, 0, 0, 0.00052],
    [1, 0, -2, 0, -0.000487],
  ];
  let sum = 0;
  for (let i = 0; i < terms.length; i++) {
    let t = terms[i];
    let arg = (t[0] * D + t[1] * M + t[2] * Mp + t[3] * F) * DR;
    let coef = t[4];
    if (Math.abs(t[1]) === 1) coef *= E;
    else if (Math.abs(t[1]) === 2) coef *= E * E;
    sum += coef * Math.sin(arg);
  }
  let A1 = 119.75 + 131.849 * T,
    A2 = 53.09 + 479264.29 * T;
  sum +=
    0.003958 * Math.sin(A1 * DR) +
    0.001962 * Math.sin((Lp - F) * DR) +
    0.000318 * Math.sin(A2 * DR);
  let omega = 125.04452 - 1934.136261 * T;
  let nutation = -0.004778 * Math.sin(omega * DR); // xấp xỉ Δψ
  return norm360(Lp + sum + nutation);
}

/** Tìm JD (UT) gần jdGuess khi Mặt Trời ở kinh độ targetDeg */
let TIET_KHI = [
  "Xuân Phân",
  "Thanh Minh",
  "Cốc Vũ",
  "Lập Hạ",
  "Tiểu Mãn",
  "Mang Chủng",
  "Hạ Chí",
  "Tiểu Thử",
  "Đại Thử",
  "Lập Thu",
  "Xử Thử",
  "Bạch Lộ",
  "Thu Phân",
  "Hàn Lộ",
  "Sương Giáng",
  "Lập Đông",
  "Tiểu Tuyết",
  "Đại Tuyết",
  "Đông Chí",
  "Tiểu Hàn",
  "Đại Hàn",
  "Lập Xuân",
  "Vũ Thủy",
  "Kinh Trập",
];

/** Các "Tiết" mở đầu tháng Bát Tự (kinh độ 15°+30°k) liền trước và liền sau thời điểm jdUT */

export { TIET_KHI, moonLongitude, sunApparentLongitude };
