import { formatDate } from "../types";
import { branches, stems } from "./systems";
import type { Result } from "./compute";
import { sky } from "./sky";

const phases = ["Mộc", "Hỏa", "Thổ", "Kim", "Thủy"];
const branchPhases = [4, 2, 0, 0, 2, 1, 1, 2, 3, 3, 2, 4];
const napAm =
  "Hải Trung Kim|Lư Trung Hỏa|Đại Lâm Mộc|Lộ Bàng Thổ|Kiếm Phong Kim|Sơn Đầu Hỏa|Giản Hạ Thủy|Thành Đầu Thổ|Bạch Lạp Kim|Dương Liễu Mộc|Tuyền Trung Thủy|Ốc Thượng Thổ|Tích Lịch Hỏa|Tùng Bách Mộc|Trường Lưu Thủy|Sa Trung Kim|Sơn Hạ Hỏa|Bình Địa Mộc|Bích Thượng Thổ|Kim Bạch Kim|Phú Đăng Hỏa|Thiên Hà Thủy|Đại Trạch Thổ|Thoa Xuyến Kim|Tang Đố Mộc|Đại Khê Thủy|Sa Trung Thổ|Thiên Thượng Hỏa|Thạch Lựu Mộc|Đại Hải Thủy".split(
    "|",
  );
const arcana =
  "Kẻ lữ hành|Nhà ảo thuật|Nữ tư tế|Hoàng hậu|Hoàng đế|Giáo hoàng|Đôi tình nhân|Cỗ xe|Sức mạnh|Ẩn sĩ|Bánh xe|Công lý|Người treo ngược|Chuyển hóa|Điều độ|Ràng buộc|Tòa tháp|Ngôi sao|Mặt trăng|Mặt trời|Phán xét|Thế giới".split(
    "|",
  );
const cues =
  "khởi đầu|chủ động|lắng nghe|nuôi dưỡng|trật tự|học hỏi|lựa chọn|quyết tâm|kiên nhẫn|tĩnh tâm|thay đổi|công bằng|đổi góc nhìn|buông bỏ|cân bằng|giới hạn|xây lại|hy vọng|bất định|niềm vui|nhìn lại|hoàn thành".split(
    "|",
  );
export function yearElement(year: number) {
  return napAm[Math.floor(((year - 4) % 60) / 2)];
}
function sum(value: string) {
  return [...value].reduce((total, digit) => total + Number(digit), 0);
}
function reduceNumber(n: number, master = false) {
  while (n > 9 && !(master && [11, 22, 33].includes(n))) n = sum(String(n));
  return n;
}
function card(digits: string) {
  let index = sum(digits);
  while (index > 22) index = sum(String(index));
  index %= 22;
  return arcana[index] + " · " + cues[index];
}
export function divination(result: Result) {
  const { year, month, day } = result.dates.lunar;
  const number = ((year + 8) % 12) + 1 + month + day;
  const combined = number + result.profile.birth.hour + 1;
  const upper = 7 - ((number - 1) % 8);
  const lower = 7 - ((combined - 1) % 8);
  const line = (combined - 1) % 6;
  const trigrams = ["Khôn", "Cấn", "Khảm", "Tốn", "Chấn", "Ly", "Đoài", "Càn"];
  const describe = (bits: number) =>
    trigrams[bits >> 3] + " trên " + trigrams[bits & 7];
  const bits = (upper << 3) | lower;
  return {
    bits,
    line,
    rows: [
      "Quẻ chính · " + describe(bits),
      "Hào động thứ " + (line + 1) + " từ dưới lên",
      "Quẻ biến · " + describe(bits ^ (1 << line)),
      "Mai Hoa theo năm chi, tháng, ngày âm và giờ chi. Hãy thử nhìn tình huống từ hai trạng thái trước và sau thay đổi.",
    ],
  };
}
function directions(year: number, male: boolean) {
  const digit = reduceNumber(year);
  let kua = reduceNumber(male ? 11 - digit : digit + 4);
  if (kua === 5) kua = male ? 2 : 8;
  const names = [
    "",
    "Khảm",
    "Khôn",
    "Chấn",
    "Tốn",
    "",
    "Càn",
    "Đoài",
    "Cấn",
    "Ly",
  ];
  const good = [1, 3, 4, 9].includes(kua)
    ? ["Bắc, Đông, Đông Nam, Nam", "Tây, Tây Bắc, Tây Nam, Đông Bắc"]
    : ["Tây, Tây Bắc, Tây Nam, Đông Bắc", "Bắc, Đông, Đông Nam, Nam"];
  return [
    "Cung phi " + names[kua] + " · theo năm âm lịch",
    "Bốn hướng hợp · " + good[0],
    "Bốn hướng cần để ý · " + good[1],
    "Đối chiếu với ánh sáng và luồng di chuyển trong không gian thực tế.",
  ];
}
export function pillars(result: Result, longitude: number) {
  const { solar, dayName } = result.dates;
  const year =
    solar.year -
    Number(solar.month <= 2 && longitude >= 270 && longitude < 315);
  const month = Math.floor(((longitude + 45) % 360) / 30);
  const stem = (year + 6) % 10;
  const day = stems.indexOf(dayName.split(" ")[0]);
  const pairs = [
    stems[stem] + " " + branches[(year + 8) % 12],
    stems[(2 * stem + 2 + month) % 10] + " " + branches[(month + 2) % 12],
    dayName,
  ];
  if (result.chart) pairs.push(result.chart.hourName);
  const counts = phases.map(() => 0);
  const gods = [
    "Tỷ Kiên",
    "Kiếp Tài",
    "Thực Thần",
    "Thương Quan",
    "Thiên Tài",
    "Chính Tài",
    "Thất Sát",
    "Chính Quan",
    "Thiên Ấn",
    "Chính Ấn",
  ];
  const rows = pairs.map((pair, i) => {
    const [can, chi] = pair.split(" ");
    const index = stems.indexOf(can);
    const element = Math.floor(index / 2);
    counts[element]++;
    counts[branchPhases[branches.indexOf(chi)]]++;
    const distance = (element - Math.floor(day / 2) + 5) % 5;
    return (
      ["Năm", "Tháng", "Ngày", "Giờ"][i] +
      " · " +
      pair +
      " · " +
      (i === 2 ? "Nhật chủ" : gods[distance * 2 + ((index + day) % 2)])
    );
  });
  return {
    rows,
    counts,
    balance: phases.map((v, i) => v + " " + counts[i]).join(" · "),
  };
}
export function reading(result: Result, id: string) {
  const { solar, lunar, dayName, yearName, monthName } = result.dates;
  const { birth } = result.profile;
  const digits = String(solar.day) + String(solar.month);
  const all = digits + solar.year;
  const current = digits + birth.viewYear;
  const today = Math.floor((Date.now() + 7 * 3600000) / 86400000);
  const age =
    today - Date.UTC(solar.year, solar.month - 1, solar.day) / 86400000;
  switch (id) {
    case "am-lich":
      return [
        "Âm lịch · " + formatDate(lunar) + (lunar.leap ? " nhuận" : ""),
        "Năm " + yearName + " · Tháng " + monthName + " · Ngày " + dayName,
        ...(result.chart ? ["Giờ " + result.chart.hourName] : []),
        sky(result).term,
      ];
    case "bat-tu":
    case "ngu-hanh": {
      const sun = sky(result);
      const { rows, balance } = pillars(result, sun.longitude);
      const label = "Nạp âm năm sinh · " + yearElement(lunar.year);
      return [
        ...(id === "bat-tu" ? rows : [label]),
        balance,
        "Đếm hành chính của can và chi, năm trụ đổi ở Lập Xuân, tháng theo tiết. " +
          sun.note,
      ];
    }
    case "kinh-dich":
      return divination(result).rows;
    case "bat-trach":
      return directions(lunar.year, birth.gender === "nam");
    case "than-so": {
      const number = reduceNumber(sum(all), true);
      const symbols: Record<number, string> = {
        1: "tự chủ",
        2: "hợp tác",
        3: "diễn đạt",
        4: "nền nếp",
        5: "trải nghiệm",
        6: "trách nhiệm",
        7: "chiêm nghiệm",
        8: "tổ chức",
        9: "chia sẻ",
        11: "trực giác",
        22: "kiến tạo",
        33: "hướng dẫn",
      };
      return [
        "Số chủ đạo " + number + " · " + symbols[number],
        "Năm cá nhân " + birth.viewYear + " · " + reduceNumber(sum(current)),
        "Cộng các chữ số ngày dương. Số chủ đạo giữ 11, 22 và 33.",
      ];
    }
    case "tarot":
      return [
        "Lá ngày sinh · " + card(all),
        "Lá năm " + birth.viewYear + " · " + card(current),
        "Cộng các chữ số ngày, tháng và năm đến khi còn tối đa 22. Lá 22 quy về 0. Dùng từ khóa để tự đặt câu hỏi.",
      ];
    case "nhip":
      return [
        "Ba chu kỳ giả định trong ngày hôm nay (UTC+7). Mô hình này không có căn cứ khoa học.",
        ...[23, 28, 33].map(
          (period, i) =>
            ["Thể chất", "Cảm xúc", "Trí tuệ"][i] +
            " · " +
            period +
            " ngày · pha " +
            Math.sin((2 * Math.PI * age) / period).toFixed(2),
        ),
      ];
    case "ve-da":
      return sky(result).vedic;
    case "chiem-tinh":
      return sky(result).western;
    default:
      return [];
  }
}
