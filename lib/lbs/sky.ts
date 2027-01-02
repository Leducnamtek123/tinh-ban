import {
  Body,
  Ecliptic,
  GeoVector,
  SiderealTime,
  SunPosition,
} from "astronomy-engine";
import type { Result } from "./compute";
import { cities, ziPeriod } from "./systems";

const signs =
  "Bạch Dương|Kim Ngưu|Song Tử|Cự Giải|Sư Tử|Xử Nữ|Thiên Bình|Bọ Cạp|Nhân Mã|Ma Kết|Bảo Bình|Song Ngư".split(
    "|",
  );
const terms =
  "Xuân phân|Thanh minh|Cốc vũ|Lập hạ|Tiểu mãn|Mang chủng|Hạ chí|Tiểu thử|Đại thử|Lập thu|Xử thử|Bạch lộ|Thu phân|Hàn lộ|Sương giáng|Lập đông|Tiểu tuyết|Đại tuyết|Đông chí|Tiểu hàn|Đại hàn|Lập xuân|Vũ thủy|Kinh trập".split(
    "|",
  );
const mansions =
  "Ashwini Bharani Krittika Rohini Mrigashira Ardra Punarvasu Pushya Ashlesha Magha Purva-Phalguni Uttara-Phalguni Hasta Chitra Swati Vishakha Anuradha Jyeshtha Mula Purva-Ashadha Uttara-Ashadha Shravana Dhanishta Shatabhisha Purva-Bhadrapada Uttara-Bhadrapada Revati".split(
    " ",
  );
const planets = [
  Body.Sun,
  Body.Moon,
  Body.Mercury,
  Body.Venus,
  Body.Mars,
  Body.Jupiter,
  Body.Saturn,
  Body.Uranus,
  Body.Neptune,
  Body.Pluto,
];
const names =
  "Mặt Trời|Mặt Trăng|Thủy tinh|Kim tinh|Hỏa tinh|Mộc tinh|Thổ tinh|Thiên Vương|Hải Vương|Diêm Vương".split(
    "|",
  );
const wrap = (n: number) => ((n % 360) + 360) % 360;
function position(n: number) {
  return signs[Math.floor(n / 30)] + " " + (n % 30).toFixed(2) + "°";
}
export function sky({ profile, dates }: Result) {
  const { year, month, day } = dates.solar;
  const { mode, time, birth, place } = profile;
  const zi = ziPeriod(profile);
  const [hour, minute] =
    mode === "exact"
      ? time.split(":").map(Number)
      : zi === "late"
        ? [23, 30]
        : zi === "early"
          ? [0, 30]
          : [mode === "unknown" ? 12 : birth.hour * 2, 0];
  const date = new Date(Date.UTC(year, month - 1, day, hour - 7, minute));
  const longitude = SunPosition(date).elon;
  const note =
    mode === "exact"
      ? "Giờ Việt Nam UTC+7."
      : mode === "unknown"
        ? "Chưa biết giờ, vị trí ước tính lúc 12h UTC+7."
        : zi === "unknown"
          ? "Chưa rõ đầu hay cuối ngày, tạm tính lúc 00:00 UTC+7."
          : "Ước tính tại giữa khoảng giờ UTC+7.";
  const positions = planets.map(
    (body) => Ecliptic(GeoVector(body, date, true)).elon,
  );
  const ayanamsa =
    23.856 +
    (((date.getTime() / 86400000 - 10957.5) / 365.2425) * 50.29) / 3600;
  const sidereal = positions.map((n) => wrap(n - ayanamsa));
  const mansion = (sidereal[1] * 27) / 360;
  const periods = [
    "Ketu",
    "Kim tinh",
    "Mặt Trời",
    "Mặt Trăng",
    "Hỏa tinh",
    "Rahu",
    "Mộc tinh",
    "Thổ tinh",
    "Thủy tinh",
  ];
  const lord = Math.floor(mansion) % 9;
  const remaining =
    (1 - (mansion % 1)) * [7, 20, 6, 10, 7, 18, 16, 19, 17][lord];
  const vedic = [
    "Trạch tú · " + mansions[Math.floor(mansion)],
    "Đại vận đầu · " +
      periods[lord] +
      " (còn khoảng " +
      remaining.toFixed(1) +
      " năm lúc sinh)",
    ...sidereal.slice(0, 7).map((n, i) => names[i] + " · " + position(n)),
    "Hoàng đạo thiên văn, hiệu chỉnh Lahiri gần đúng. " + note,
  ];
  const coords = Object.hasOwn(cities, place)
    ? cities[place as keyof typeof cities]
    : null;
  let rising: number | undefined;
  if (coords && mode !== "unknown") {
    const rad = Math.PI / 180;
    const theta = (SiderealTime(date) * 15 + coords[1]) * rad;
    const tilt = 23.4393 * rad;
    rising = wrap(
      Math.atan2(
        Math.cos(theta),
        -Math.sin(theta) * Math.cos(tilt) -
          Math.tan(coords[0] * rad) * Math.sin(tilt),
      ) / rad,
    );
  }
  const western = [
    rising === undefined
      ? "Cung Mọc và nhà chưa tính. Cần giờ sinh và thành phố trong danh sách."
      : "Cung Mọc · " + position(rising) + " · Hệ nhà nguyên cung",
    ...positions.map(
      (n, i) =>
        names[i] +
        " · " +
        position(n) +
        (rising === undefined
          ? ""
          : " · Nhà " +
            (1 + ((Math.floor(n / 30) - Math.floor(rising / 30) + 12) % 12))),
    ),
  ];
  positions.forEach((a, i) =>
    positions.slice(0, i).forEach((b, j) => {
      const angle = Math.min(Math.abs(a - b), 360 - Math.abs(a - b));
      const aspect = [0, 60, 90, 120, 180].find(
        (deg) => Math.abs(angle - deg) <= 4,
      );
      if (aspect !== undefined)
        western.push(names[i] + " – " + names[j] + " · " + aspect + "°");
    }),
  );
  western.push(note);
  return {
    positions,
    longitude,
    term: "Tiết khí · " + terms[Math.floor(longitude / 15)] + " · " + note,
    note,
    vedic,
    western,
  };
}
