import { z } from "zod";
import { isBirth } from "../birth-guard";
import { hours, type Birth } from "../types";

export const systems = [
  ["tu-vi", "Tử Vi", "Tử Vi", true],
  ["bat-tu", "Tứ Trụ · Bát Tự", "Phương Đông", true],
  ["am-lich", "Âm lịch · Can Chi", "Phương Đông", false],
  ["ngu-hanh", "Ngũ hành bản mệnh", "Phương Đông", false],
  ["kinh-dich", "Kinh Dịch bản mệnh", "Phương Đông", true],
  ["bat-trach", "Bát Trạch", "Phương Đông", false],
  ["ve-da", "Chiêm tinh Vệ Đà", "Phương Đông", false],
  ["than-so", "Thần số học", "Phương Tây", false],
  ["chiem-tinh", "Chiêm tinh Tây", "Phương Tây", false],
  ["tarot", "Tarot ngày sinh", "Phương Tây", false],
  ["nhip", "Nhịp sinh học", "Phương Tây", false],
] as const;
export const traits = ["Nhân tướng", "Chỉ tay", "Vân tay", "Nét chữ"] as const;
export const total = systems.length + traits.length;
export const withoutHour = systems.filter((item) => !item[3]).length;
export const schools = {
  nam_phai: "Nam phái",
  van_dang: "Vân Đằng",
  tam_hop: "Tam Hợp",
  bac_phai: "Tứ Hóa phái",
  kham_thien: "Khâm Thiên Tứ Hóa",
};
export const topics = [
  ["Công việc", "Quan Lộc", "Bạn muốn chia trách nhiệm thế nào khi làm chung?"],
  [
    "Tài vận",
    "Tài Bạch",
    "Hai bên có thể thống nhất cách sử dụng nguồn lực nào?",
  ],
  ["Tình duyên", "Phu Thê", "Bạn muốn được lắng nghe vào thời điểm nào?"],
  [
    "Xung khắc",
    "Thiên Di",
    "Khi khác ý, điều gì giúp bạn dừng lại để hiểu nhau?",
  ],
  ["Kết giao", "Nô Bộc", "Kiểu hỗ trợ nào khiến bạn thấy được tôn trọng?"],
  ["Gia đạo", "Phúc Đức", "Nếp nhà nào bạn muốn gìn giữ?"],
  ["Bản thân", "Mệnh", "Điều gì giúp bạn đưa ra quyết định độc lập?"],
] as const;
export const branches = hours.map((h) => h.split(" ")[0]);
export const stems = "Giáp Ất Bính Đinh Mậu Kỷ Canh Tân Nhâm Quý".split(" ");
export const cities = {
  "Hà Nội": [21.03, 105.85],
  "TP. Hồ Chí Minh": [10.78, 106.7],
  "Đà Nẵng": [16.05, 108.2],
  Huế: [16.46, 107.59],
  "Cần Thơ": [10.04, 105.78],
  "Hải Phòng": [20.86, 106.68],
  "Đà Lạt": [11.94, 108.44],
  "Nha Trang": [12.24, 109.2],
  Vinh: [18.68, 105.68],
  "Hạ Long": [20.95, 107.08],
  "Quy Nhơn": [13.78, 109.22],
  "Buôn Ma Thuột": [12.67, 108.04],
};
export const options = z.object({
  lunar_meridian: z.enum(["utc7", "utc8"]).default("utc7"),
  tuvi_day_start: z.enum(["00:00", "23:00"]).default("00:00"),
  tuvi_school: z
    .enum(Object.keys(schools) as (keyof typeof schools)[])
    .default("nam_phai"),
});
export function doubleHour(time: string) {
  return Math.floor((Number(time.split(":")[0]) + 1) / 2) % 12;
}
export const profileSchema = z
  .object({
    id: z.string().min(1).max(80),
    birth: z.custom<Birth>(isBirth),
    mode: z.enum(["branch", "exact", "unknown"]).default("branch"),
    zi_period: z.enum(["early", "late", "unknown"]).default("unknown"),
    time: z
      .union([z.literal(""), z.string().regex(/^([01]\d|2[0-3]):[0-5]\d$/)])
      .default(""),
    place: z.string().max(80).default(""),
    calc_options: options.prefault({}),
    note: z.string().max(2000).default(""),
    favorite: z.boolean().default(false),
  })
  .refine(
    (p) =>
      p.mode !== "exact" ||
      (p.time !== "" && doubleHour(p.time) === p.birth.hour),
  );
export type Profile = z.infer<typeof profileSchema>;
export function ziPeriod({ birth, mode, time, zi_period }: Profile) {
  if (mode === "unknown" || birth.hour !== 0) return;
  if (mode === "branch") return zi_period;
  return time.startsWith("23:") ? "late" : "early";
}

export function fromBirth(birth: Birth): Profile {
  return {
    id: crypto.randomUUID(),
    birth,
    mode: "branch",
    zi_period: "unknown",
    time: "",
    place: "",
    calc_options: options.parse({}),
    note: "",
    favorite: false,
  };
}
