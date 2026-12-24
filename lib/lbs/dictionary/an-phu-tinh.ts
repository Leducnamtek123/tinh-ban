const mod = (n: number, m: number) => ((n % m) + m) % m;

export type DauVaoPhuTinh = {
  /** Can năm sinh (Giáp = 0) và chi năm sinh (Tý = 0). */
  can: number;
  chi: number;
  /** Tháng âm (1–12, đã xử lý tháng nhuận), ngày âm (1–30), chi giờ sinh (Tý = 0). */
  thang: number;
  ngay: number;
  gio: number;
  /** Chi cung Mệnh và chi cung Thân. */
  menh: number;
  than: number;
  /** Giới tính dùng để tính: true là nam. */
  nam: boolean;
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
const VONG_BAC_SI = [
  "Bác Sĩ",
  "Lực Sĩ",
  "Thanh Long",
  "Tiểu Hao",
  "Tướng Quân",
  "Tấu Thư",
  "Phi Liêm",
  "Hỷ Thần",
  "Bệnh Phù",
  "Đại Hao",
  "Phục Binh",
  "Quan Phủ",
];
const VONG_THAI_TUE = [
  "Thái Tuế",
  "Thiếu Dương",
  "Tang Môn",
  "Thiếu Âm",
  "Quan Phù",
  "Tử Phù",
  "Tuế Phá",
  "Long Đức",
  "Bạch Hổ",
  "Phúc Đức",
  "Điếu Khách",
  "Trực Phù",
];
const LUU_HA = [9, 10, 7, 8, 5, 6, 4, 3, 11, 2];
const THIEN_TRU = [5, 6, 0, 5, 6, 8, 2, 6, 9, 10];
const THIEN_QUAN = [7, 4, 5, 2, 3, 9, 11, 9, 10, 6];
const THIEN_PHUC = [9, 8, 0, 11, 3, 2, 6, 5, 6, 5];
const VAN_TINH = [5, 6, 8, 9, 8, 9, 11, 0, 2, 3];

/** Toàn bộ phụ tinh theo địa chi Tý → Hợi (mỗi ô một danh sách tên sao). */
export function anPhuTinh(v: DauVaoPhuTinh): string[][] {
  const o: string[][] = Array.from({ length: 12 }, () => []);
  const put = (c: number, s: string) => {
    const k = mod(c, 12);
    if (!o[k].includes(s)) o[k].push(s);
  };
  const { can, chi, thang, ngay, gio, menh, than } = v;
  const m = thang - 1;
  // Lục cát, lục sát và các sao chính của phụ tinh.
  const xuong = 10 - gio;
  const khuc = 4 + gio;
  const taPhu = 4 + m;
  const huuBat = 10 - m;
  put(xuong, "Văn Xương");
  put(khuc, "Văn Khúc");
  put(taPhu, "Tả Phù");
  put(huuBat, "Hữu Bật");
  put(KHOI_VIET[can][0], "Thiên Khôi");
  put(KHOI_VIET[can][1], "Thiên Việt");
  const lt = LOC_TON[can];
  put(lt, "Lộc Tồn");
  put(lt + 1, "Kình Dương");
  put(lt - 1, "Đà La");
  put(11 - gio, "Địa Không");
  put(11 + gio, "Địa Kiếp");
  put([2, 11, 8, 5][chi % 4], "Thiên Mã");
  // Hỏa Tinh, Linh Tinh: dương nam, âm nữ đi một chiều; âm nam, dương nữ đi chiều ngược lại.
  const thuan = (can % 2 === 0) === v.nam;
  const hl = [
    [2, 10],
    [3, 10],
    [1, 3],
    [9, 10],
  ][chi % 4];
  put(thuan ? hl[0] + gio : hl[0] - gio, "Hỏa Tinh");
  put(thuan ? hl[1] - gio : hl[1] + gio, "Linh Tinh");
  // Vòng Bác Sĩ khởi tại Lộc Tồn.
  VONG_BAC_SI.forEach((s, i) => put(thuan ? lt + i : lt - i, s));
  put(lt + 8, "Quốc Ấn");
  put(lt - 7, "Đường Phù");
  // Theo can năm.
  put(LUU_HA[can], "Lưu Hà");
  put(THIEN_TRU[can], "Thiên Trù");
  put(THIEN_QUAN[can], "Thiên Quan");
  put(THIEN_PHUC[can], "Thiên Phúc");
  put(VAN_TINH[can], "Văn Tinh");
  // Vòng Thái Tuế và sao theo chi năm.
  VONG_THAI_TUE.forEach((s, i) => put(chi + i, s));
  put(6 - chi, "Thiên Khốc");
  put(6 + chi, "Thiên Hư");
  put(4 + chi, "Long Trì");
  put(10 - chi, "Phượng Các");
  put(10 - chi, "Giải Thần");
  put(3 - chi, "Hồng Loan");
  put(9 - chi, "Thiên Hỷ");
  put(9 + chi, "Thiên Đức");
  put(5 + chi, "Nguyệt Đức");
  const nhom = Math.floor(mod(chi + 1, 12) / 3);
  put([2, 5, 8, 11][nhom], "Cô Thần");
  put([10, 1, 4, 7][nhom], "Quả Tú");
  put([9, 6, 3, 0][chi % 4], "Đào Hoa");
  put([4, 1, 10, 7][chi % 4], "Hoa Cái");
  put([5, 2, 11, 8][chi % 4], "Kiếp Sát");
  put([5, 1, 9][chi % 3], "Phá Toái");
  put(chi + 1, "Thiên Không");
  put(menh + chi, "Thiên Tài");
  put(than + chi, "Thiên Thọ");
  // Theo tháng.
  put(9 + m, "Thiên Hình");
  put(1 + m, "Thiên Riêu");
  put(1 + m, "Thiên Y");
  put(8 + m, "Thiên Giải");
  put(7 + m, "Địa Giải");
  put(chi - m + gio, "Đẩu Quân");
  // Theo ngày.
  put(taPhu + ngay - 1, "Tam Thai");
  put(huuBat - (ngay - 1), "Bát Tọa");
  put(xuong + ngay - 2, "Ân Quang");
  put(khuc - (ngay - 2), "Thiên Quý");
  // Theo giờ.
  put(6 + gio, "Thai Phụ");
  put(2 + gio, "Phong Cáo");
  // Sao cố định và theo cung.
  put(4, "Thiên La");
  put(10, "Địa Võng");
  put(menh + 5, "Thiên Thương");
  put(menh + 7, "Thiên Sứ");
  return o;
}

/** Nhóm để tô màu trên thiên bàn (như bản in): hỗ trợ, cần để ý, còn lại để màu thường. Chỉ là cách nhóm, không chấm điểm. */
export const NHOM_PHU_THEM: Record<string, "ho-tro" | "de-y"> = {
  "Bác Sĩ": "ho-tro",
  "Lực Sĩ": "ho-tro",
  "Thanh Long": "ho-tro",
  "Tướng Quân": "ho-tro",
  "Tấu Thư": "ho-tro",
  "Hỷ Thần": "ho-tro",
  "Quốc Ấn": "ho-tro",
  "Đường Phù": "ho-tro",
  "Long Trì": "ho-tro",
  "Phượng Các": "ho-tro",
  "Giải Thần": "ho-tro",
  "Thiên Giải": "ho-tro",
  "Địa Giải": "ho-tro",
  "Thiên Đức": "ho-tro",
  "Nguyệt Đức": "ho-tro",
  "Thiên Quan": "ho-tro",
  "Thiên Phúc": "ho-tro",
  "Tam Thai": "ho-tro",
  "Bát Tọa": "ho-tro",
  "Ân Quang": "ho-tro",
  "Thiên Quý": "ho-tro",
  "Thai Phụ": "ho-tro",
  "Phong Cáo": "ho-tro",
  "Thiên Trù": "ho-tro",
  "Văn Tinh": "ho-tro",
  "Thiên Tài": "ho-tro",
  "Thiên Thọ": "ho-tro",
  "Tiểu Hao": "de-y",
  "Đại Hao": "de-y",
  "Phi Liêm": "de-y",
  "Bệnh Phù": "de-y",
  "Phục Binh": "de-y",
  "Quan Phủ": "de-y",
  "Thiên Hình": "de-y",
  "Thiên Riêu": "de-y",
  "Thiên Khốc": "de-y",
  "Thiên Hư": "de-y",
  "Cô Thần": "de-y",
  "Quả Tú": "de-y",
  "Kiếp Sát": "de-y",
  "Phá Toái": "de-y",
  "Thiên Không": "de-y",
  "Lưu Hà": "de-y",
  "Thiên La": "de-y",
  "Địa Võng": "de-y",
  "Thiên Thương": "de-y",
  "Thiên Sứ": "de-y",
};

/** Ngũ hành của các phụ tinh thêm (theo bảng thường dùng), để tô màu khi chọn Màu theo ngũ hành. */
export const HANH_PHU_THEM: Record<
  string,
  "kim" | "moc" | "thuy" | "hoa" | "tho"
> = {
  "Bác Sĩ": "thuy",
  "Lực Sĩ": "hoa",
  "Thanh Long": "thuy",
  "Tiểu Hao": "hoa",
  "Tướng Quân": "moc",
  "Tấu Thư": "kim",
  "Phi Liêm": "hoa",
  "Hỷ Thần": "hoa",
  "Bệnh Phù": "tho",
  "Đại Hao": "hoa",
  "Phục Binh": "hoa",
  "Quan Phủ": "hoa",
  "Quốc Ấn": "tho",
  "Đường Phù": "moc",
  "Lưu Hà": "thuy",
  "Thiên Trù": "tho",
  "Thiên Quan": "hoa",
  "Thiên Phúc": "tho",
  "Văn Tinh": "hoa",
  "Thiên Khốc": "kim",
  "Thiên Hư": "thuy",
  "Long Trì": "thuy",
  "Phượng Các": "moc",
  "Giải Thần": "moc",
  "Thiên Đức": "hoa",
  "Nguyệt Đức": "hoa",
  "Cô Thần": "tho",
  "Quả Tú": "tho",
  "Đào Hoa": "moc",
  "Hoa Cái": "kim",
  "Kiếp Sát": "hoa",
  "Phá Toái": "hoa",
  "Thiên Không": "hoa",
  "Thiên Tài": "tho",
  "Thiên Thọ": "tho",
  "Thiên Hình": "hoa",
  "Thiên Riêu": "thuy",
  "Thiên Y": "thuy",
  "Thiên Giải": "hoa",
  "Địa Giải": "tho",
  "Đẩu Quân": "hoa",
  "Tam Thai": "thuy",
  "Bát Tọa": "moc",
  "Ân Quang": "moc",
  "Thiên Quý": "tho",
  "Thai Phụ": "kim",
  "Phong Cáo": "tho",
  "Thiên La": "tho",
  "Địa Võng": "tho",
  "Thiên Thương": "tho",
  "Thiên Sứ": "thuy",
};
