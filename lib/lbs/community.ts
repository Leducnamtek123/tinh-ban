const DAU_NGAY = [
  /\b(?:[01]?\d|2[0-3])[:h][0-5]\d\b/i,
  /\d{1,2}\s*tháng\s*\d{1,2}\s*năm\s*\d{4}/i,
  /\b\d{1,2}\s*[/.-]\s*\d{1,2}\s*[/.-]\s*(19|20)\d{2}\b/,
  /\b(19|20)\d{2}\s*[/.-]\s*\d{1,2}\s*[/.-]\s*\d{1,2}\b/,
  /giờ\s+sinh/i,
  /ngày\s+sinh/i,
  /năm\s+sinh/i,
  /sinh\s+(ngày|năm|lúc)/i,
];
/** Chữ chấm điểm, xếp hạng (Tầng 1 chỉ mô tả). */
const DAU_DIEM = [
  /\b\d+([.,]\d+)?\s*\/\s*100?\b/,
  /\b\d{1,3}\s*điểm\b/i,
  /xếp hạng/i,
  /\b(tốt|xấu)\s*nhất\b/i,
];

export type KiemBai = { duoc: boolean; lyDo: string[] };

/** Kiểm một bài trước khi đăng lên Bảng tin hay Room chat. */
export function kiemBai(chu: string, dongY: boolean): KiemBai {
  const lyDo: string[] = [];
  const t = chu.trim();
  if (!t) lyDo.push("Bài trống.");
  if (t.length > 500) lyDo.push("Bài dài quá 500 ký tự.");
  if (!dongY) lyDo.push("Cần tích đồng ý đăng đoạn này.");
  if (DAU_NGAY.some((r) => r.test(t)))
    lyDo.push("Bỏ ngày, giờ, năm sinh trước khi đăng.");
  if (DAU_DIEM.some((r) => r.test(t)))
    lyDo.push("Tầng 1 chỉ mô tả, không đăng điểm số hay xếp hạng.");
  return { duoc: lyDo.length === 0, lyDo };
}

export type Room = {
  id: string;
  ten: string;
  mucDich: string;
  song: number | null;
  thanhVien: number;
  mau: string;
};
/** Room mẫu (dữ liệu giả). song = số giờ còn sống, null = room thường. */
export const ROOM_MAU: Room[] = [
  {
    id: "hoi-dap",
    ten: "Hỏi đáp thuật ngữ Tử Vi",
    mucDich: "Giải nghĩa sao, cung, Tuần Triệt",
    song: null,
    thanhVien: 214,
    mau: "#5b3fa6",
  },
  {
    id: "nam-moi",
    ten: "Xem năm 2027 cùng nhau",
    mucDich: "Chia sẻ cách đọc lưu niên, không đăng ngày sinh",
    song: 48,
    thanhVien: 87,
    mau: "#1f4d3d",
  },
  {
    id: "lich-le",
    ten: "Lịch lễ và ngày tốt",
    mucDich: "Nhắc lễ của các tôn giáo, cách chọn ngày",
    song: 168,
    thanhVien: 132,
    mau: "#b7791f",
  },
];

export function nhanSong(gio: number | null): string {
  if (gio === null) return "Room thường";
  if (gio >= 48) return `Còn ${Math.round(gio / 24)} ngày`;
  return `Còn ${gio} giờ`;
}

/* ---------- Quảng cáo · PR · Tài trợ · Donate (AILA Chat v2.8, chờ duyệt) ---------- */

export type LoaiTaiTro = "quang-cao" | "pr" | "tai-tro" | "donate";
export const LOAI_TAI_TRO: {
  id: LoaiTaiTro;
  ten: string;
  mo: string;
  mau: string;
}[] = [
  {
    id: "quang-cao",
    ten: "Quảng cáo",
    mo: "Bài có nhãn Quảng cáo trên Bảng tin; nhắm theo chủ đề người dùng tự theo dõi",
    mau: "#c21fd9",
  },
  {
    id: "pr",
    ten: "PR",
    mo: "Bài giới thiệu của đối tác, luôn ghi rõ là bài PR",
    mau: "#1d5fbf",
  },
  {
    id: "tai-tro",
    ten: "Tài trợ",
    mo: "Tài trợ một room hay một sự kiện; dòng tài trợ có nhãn trong room",
    mau: "#1a7f37",
  },
  {
    id: "donate",
    ten: "Donate",
    mo: "Kêu gọi ủng hộ chỉ ở trang này; tiền vào tài khoản nhận ủng hộ riêng, người duyệt từng lần chuyển",
    mau: "#b7791f",
  },
];

/** Ngưỡng tiền thật phải có người duyệt (theo quyết định bên AILA Chat v2.8.1, chờ duyệt). */
export const NGUONG_DUYET_VND = 5_000_000;

export type ChienDich = {
  loai: LoaiTaiTro;
  ten: string;
  nganSach: number;
  nham: string[];
};

/** Cách nhắm không được dùng ở Tầng 1. */
const NHAM_CAM =
  /lá số|cung mệnh|mệnh|tuổi|con giáp|năm sinh|ngày sinh|giờ sinh|bản mệnh|sao chiếu/i;

/** Kiểm một chiến dịch demo: không tiền thật, không nhắm theo lá số, ngân sách lớn cần người duyệt. */
export function kiemChienDich(c: ChienDich): {
  duoc: boolean;
  canDuyet: boolean;
  lyDo: string[];
} {
  const lyDo: string[] = [];
  if (!c.ten.trim()) lyDo.push("Cần tên chiến dịch.");
  const cam = c.nham.filter((n) => NHAM_CAM.test(n));
  if (cam.length)
    lyDo.push(
      `Không nhắm theo lá số, cung mệnh hay ngày sinh: ${cam.join(", ")}.`,
    );
  if (!(c.nganSach >= 0)) lyDo.push("Ngân sách không hợp lệ.");
  return {
    duoc: lyDo.length === 0,
    canDuyet: c.nganSach > NGUONG_DUYET_VND,
    lyDo,
  };
}
