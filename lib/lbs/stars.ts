import { branches } from "./systems";

export const elements = {
  Kim: "#545566",
  Mộc: "#23613e",
  Thủy: "#24567b",
  Hỏa: "#9e3526",
  Thổ: "#7b521a",
};
export const dignity = {
  M: "Miếu",
  V: "Vượng",
  Đ: "Đắc",
  B: "Bình hòa",
  H: "Hãm",
};

// One traditional convention, in branch order from Tý to Hợi.
// Cross-checks: https://github.com/doanguyen/lasotuvi/blob/master/lasotuvi/DiaBan.py
// Thiên Phủ: https://tracuutuvi.com/sao-thien-phu.html
const positions: Record<string, [keyof typeof elements, string]> = {
  "Tử Vi": ["Thổ", "BĐMBVMMĐMBVB"],
  "Thiên Cơ": ["Mộc", "ĐĐHMMVĐĐVMMH"],
  "Thái Dương": ["Hỏa", "HĐVVVMMĐHHHH"],
  "Vũ Khúc": ["Kim", "VMVĐMHVMVĐMH"],
  "Thiên Đồng": ["Thủy", "VHMĐHĐHHMHHĐ"],
  "Liêm Trinh": ["Hỏa", "VĐVHMHVĐVHMH"],
  "Thiên Phủ": ["Thổ", "MBMBVĐMĐMBVĐ"],
  "Thái Âm": ["Thủy", "VĐHHHHHĐVMMM"],
  "Tham Lang": ["Thủy", "HMĐHVHHMĐHVH"],
  "Cự Môn": ["Thủy", "VHVMHHVHĐMHĐ"],
  "Thiên Tướng": ["Thủy", "VĐMHVĐVĐMHVĐ"],
  "Thiên Lương": ["Mộc", "VĐVVMHMĐVHMH"],
  "Thất Sát": ["Kim", "MĐMHHVMĐMHHV"],
  "Phá Quân": ["Thủy", "MVHHĐHMVHHĐH"],
};
export function majorStar(name: string, branch: string) {
  const position = positions[name];
  const code = position?.[1]?.[branches.indexOf(branch)] as
    | keyof typeof dignity
    | undefined;
  if (!code) return { label: name, description: "Chưa tính", color: undefined };
  const element = position[0];
  return {
    code,
    label: name + " (" + code + ")",
    description: element + " · " + dignity[code],
    color: elements[element],
  };
}
