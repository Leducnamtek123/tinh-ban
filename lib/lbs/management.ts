import { ghiNhatKy, danhSachAi } from "./staff";

export type IdMuc =
  | "bo-may"
  | "nhan-su"
  | "phan-quyen"
  | "duyet"
  | "thong-bao"
  | "du-lieu"
  | "bao-mat"
  | "giao-dien"
  | "chi-phi"
  | "nhat-ky"
  | "ket-noi"
  | "cong-dong";
export const MUC_QT: { id: IdMuc; ten: string; mo: string }[] = [
  {
    id: "bo-may",
    ten: "Bộ máy",
    mo: "Bộ máy người, AI hay AI + người; CEO, hội đồng, sơ đồ người và AI, cấp bậc",
  },
  {
    id: "nhan-su",
    ten: "Nhân sự và AI",
    mo: "Mỗi AI một chuyên môn, chợ nhân sự AI, tự tạo AIBOT và kỹ năng, chế độ CEOhub",
  },
  {
    id: "phan-quyen",
    ten: "Phân quyền",
    mo: "Một bảng quyền chung cho Owner, Admin, Member, Guest và AI; 4 vùng dữ liệu; mức L0–L4",
  },
  {
    id: "duyet",
    ten: "Duyệt",
    mo: "Hàng chờ (bài học AI, kỹ năng, thuê AI), ký duyệt, việc luôn cần người",
  },
  {
    id: "thong-bao",
    ten: "Thông báo",
    mo: "Nhắc lễ, nhắc năm xem mới, báo khi AI chờ duyệt; giờ không làm phiền",
  },
  {
    id: "du-lieu",
    ten: "Dữ liệu",
    mo: "Kho của người, kho của AI, Thư viện kiến thức, bộ tính, giữ và xuất dữ liệu",
  },
  {
    id: "bao-mat",
    ten: "Bảo mật",
    mo: "Khóa Face ID, vân tay, hai bước cho quản trị, quản trị không xem ngày sinh",
  },
  {
    id: "giao-dien",
    ten: "Giao diện",
    mo: "Cá nhân hóa mặc định cho tài khoản mới, logo và màu dùng chung AILA",
  },
  {
    id: "chi-phi",
    ten: "Chi phí",
    mo: "Ví token cho AI, hạn mức tháng, ngưỡng báo 80% và 95% (số mẫu)",
  },
  {
    id: "nhat-ky",
    ten: "Nhật ký",
    mo: "Mọi thay đổi người và AI; dừng AI một chạm",
  },
  {
    id: "ket-noi",
    ten: "Kết nối",
    mo: "API với AILA Chat (luận giải vào thư viện) và infoHR (chỉ con người, công việc); chạy thử giả lập",
  },
  // Đợt 20: theo AILA Chat v2.6 (Room chat, Mạng xã hội) và v2.8 (Quảng cáo · PR · Tài trợ · Donate, chờ duyệt).
  {
    id: "cong-dong",
    ten: "Cộng đồng",
    mo: "Room chat, Bảng tin, Quảng cáo · PR · Tài trợ · Donate; duyệt chiến dịch, nhãn Tài trợ luôn hiện; demo, không tiền thật",
  },
];

/* ---------- Bộ máy và CEOhub ---------- */

export type BoMay = "nguoi" | "ai" | "ai-nguoi";
export const BO_MAY: { id: BoMay; ten: string; ceo: string; toiDa: number }[] =
  [
    { id: "nguoi", ten: "Con người", ceo: "Người", toiDa: 1 },
    {
      id: "ai",
      ten: "AI",
      ceo: "CEOhub Agent (CEO AI), bắt buộc có hội đồng là người ở trên",
      toiDa: 5,
    },
    {
      id: "ai-nguoi",
      ten: "AI + con người",
      ceo: "Người hoặc CEOhub Agent",
      toiDa: 5,
    },
  ];
export const CHE_DO_CEO = [
  {
    so: 1,
    ten: "Thủ công",
    mo: "Người làm mọi bước; AI chỉ trả lời khi được hỏi.",
  },
  {
    so: 2,
    ten: "Bán tự động",
    mo: "AI tự làm vài khâu: soạn nháp Mệnh thư, gom bài học, nhắc lễ.",
  },
  {
    so: 3,
    ten: "Chọn AI tự động",
    mo: "Chọn AI nào, việc nào chạy tự động; đổi linh hoạt.",
  },
  {
    so: 4,
    ten: "AI tự động hoàn toàn",
    mo: "Các AI tự phối hợp; việc cần người thì AI soạn, người duyệt.",
  },
  {
    so: 5,
    ten: "Autopilot",
    mo: "Tự vận hành và điều phối cả người (nhắc, theo dõi, báo lên). Không đổi quyền, không quyết định thay người.",
  },
];
/** Chế độ tối đa cho phép theo bộ máy và CEO. */
export function cheDoToiDa(
  boMay: BoMay,
  ceoLaAi: boolean,
  coHoiDong: boolean,
): number {
  if (boMay === "nguoi") return 1;
  if (boMay === "ai") return coHoiDong ? 5 : 3;
  return ceoLaAi ? (coHoiDong ? 5 : 3) : 4;
}

export const CAP_BAC = [
  { cap: "Thấp", gom: "Thành viên, cộng tác viên nội dung", duyet: "L1" },
  {
    cap: "Trung",
    gom: "Trưởng nhóm nội dung, trưởng nhóm kỹ thuật",
    duyet: "L2",
  },
  { cap: "Cao", gom: "Quản lý dự án, giám đốc sản phẩm", duyet: "L3" },
  {
    cap: "Điều hành",
    gom: "Giám đốc điều hành (người hoặc CEOhub Agent)",
    duyet: "L4 (người); AI tối đa L3",
  },
  { cap: "Quản trị", gom: "Chủ dự án, hội đồng", duyet: "L4" },
];

export const MUC_L = [
  {
    l: "L0",
    viec: "Trả lời, tra cứu, giải nghĩa trong vùng được phép",
    ai: "Không cần duyệt",
  },
  {
    l: "L1",
    viec: "Soạn nháp: lời luận, trang Mệnh thư, tin nhắn",
    ai: "Người gọi tự dùng",
  },
  {
    l: "L2",
    viec: "Thay đổi nội bộ: thêm tài liệu, giao việc, sửa nội dung",
    ai: "Người gọi duyệt",
  },
  {
    l: "L3",
    viec: "Đăng ra ngoài, xóa, chi token trên hạn mức, không hoàn tác",
    ai: "Quản trị duyệt, có thể 2 người",
  },
  {
    l: "L4",
    viec: "Lõi bảo mật, đổi quyền, đổi bộ máy",
    ai: "Chỉ người cấp Quản trị; AI không có L4",
  },
];

/* ---------- Phân quyền chung người và AI ---------- */

export type VaiTro = "owner" | "admin" | "member" | "guest" | "ai";
export const VAI_TRO: { id: VaiTro; ten: string; ai?: boolean }[] = [
  { id: "owner", ten: "Owner" },
  { id: "admin", ten: "Admin" },
  { id: "member", ten: "Member" },
  { id: "guest", ten: "Guest" },
  { id: "ai", ten: "AI", ai: true },
];
type Muc = "duoc" | "khong" | "cap-rieng" | "uy-quyen";
export const TEN_MUC: Record<Muc, string> = {
  duoc: "Được",
  khong: "Không",
  "cap-rieng": "Cần cấp riêng",
  "uy-quyen": "Khi được ủy quyền",
};
export const QUYEN: { ten: string; o: Record<VaiTro, Muc> }[] = [
  {
    ten: "Xem Vùng 1 · hiển thị (Từ điển, Thư viện, lá số mẫu)",
    o: {
      owner: "duoc",
      admin: "duoc",
      member: "duoc",
      guest: "duoc",
      ai: "duoc",
    },
  },
  {
    ten: "Xem Vùng 2 · nội bộ (số liệu tổng, nội dung chờ đăng)",
    o: {
      owner: "duoc",
      admin: "duoc",
      member: "duoc",
      guest: "khong",
      ai: "duoc",
    },
  },
  {
    ten: "Xem Vùng 3 · quản trị (cấu hình, Nhân sự AI)",
    o: {
      owner: "duoc",
      admin: "duoc",
      member: "khong",
      guest: "khong",
      ai: "uy-quyen",
    },
  },
  {
    ten: "Vùng 4 · lõi bảo mật",
    o: {
      owner: "cap-rieng",
      admin: "khong",
      member: "khong",
      guest: "khong",
      ai: "khong",
    },
  },
  {
    ten: "Xem ngày giờ sinh, ghi chú của thành viên khác",
    o: {
      owner: "khong",
      admin: "khong",
      member: "khong",
      guest: "khong",
      ai: "khong",
    },
  },
  {
    ten: "Duyệt mức L2",
    o: {
      owner: "duoc",
      admin: "duoc",
      member: "uy-quyen",
      guest: "khong",
      ai: "uy-quyen",
    },
  },
  {
    ten: "Duyệt mức L3",
    o: {
      owner: "duoc",
      admin: "duoc",
      member: "khong",
      guest: "khong",
      ai: "khong",
    },
  },
  {
    ten: "Duyệt mức L4",
    o: {
      owner: "duoc",
      admin: "khong",
      member: "khong",
      guest: "khong",
      ai: "khong",
    },
  },
  {
    ten: "Quản trị tài khoản",
    o: {
      owner: "duoc",
      admin: "duoc",
      member: "khong",
      guest: "khong",
      ai: "khong",
    },
  },
  {
    ten: "Thuê, tạm dừng nhân sự AI",
    o: {
      owner: "duoc",
      admin: "duoc",
      member: "khong",
      guest: "khong",
      ai: "khong",
    },
  },
  {
    ten: "Duyệt bài học, kỹ năng cho AI",
    o: {
      owner: "duoc",
      admin: "duoc",
      member: "uy-quyen",
      guest: "khong",
      ai: "khong",
    },
  },
  {
    ten: "Đổi bộ máy, chế độ CEOhub",
    o: {
      owner: "duoc",
      admin: "khong",
      member: "khong",
      guest: "khong",
      ai: "khong",
    },
  },
  {
    ten: "Cấp quyền, duyệt quyền",
    o: {
      owner: "duoc",
      admin: "duoc",
      member: "khong",
      guest: "khong",
      ai: "khong",
    },
  },
];

/** Việc luôn cần người duyệt (mặc định, thêm được). */
export const LUON_DUYET_MAC_DINH = [
  "AI học bài học hoặc kỹ năng mới",
  "Đăng tài liệu vào Thư viện kiến thức chung",
  "Gửi luận giải, Mệnh thư ra ngoài app",
  "Xóa hồ sơ hoặc dữ liệu",
  "Chi token trên hạn mức tháng",
  "Đổi quyền, đổi bộ máy, nâng chế độ CEOhub",
  "Thuê hoặc ngừng thuê nhân sự AI",
];

/* ---------- Chợ nhân sự AI ---------- */

export const CHO_CHUYEN_MON = [
  "Tử Vi",
  "Tứ Trụ",
  "Chiêm tinh",
  "Thần số",
  "Kinh Dịch",
  "Ngày tốt",
  "Bát Trạch",
  "Tự soi bẩm sinh",
  "Biên tập Mệnh thư",
  "Dịch thuật",
];
export const GOI_KY_NANG = [
  { ten: "Đọc theo Tam Hợp", cho: "AI Tử Vi" },
  { ten: "Giải thích cho người mới", cho: "AI Điều phối" },
  { ten: "Viết Mệnh thư dài, có sơ đồ", cho: "AI Biên tập Mệnh thư" },
  { ten: "Tra lễ ba tôn giáo", cho: "AI Ngày tốt" },
  { ten: "So sánh lá số người liên quan", cho: "AI Tử Vi" },
];
/** 8 cách đào tạo AI (theo AILA Chat 14.12), mọi kiến thức mới chờ người duyệt. */
export const CACH_DAO_TAO = [
  "Bài học quản trị viết",
  "Tài liệu, tệp, thư mục (Thư viện kiến thức)",
  "Góp ý Hữu ích, Báo lỗi dưới câu trả lời",
  "Ví dụ đọc tốt và chưa tốt",
  "Luận giải đã duyệt",
  "Quy tắc, danh sách kiểm",
  "Từ điển, sổ ghi chú",
  "Tự học bên ngoài từ trang web cụ thể (bản thật)",
];

/* ---------- Kho cấu hình ---------- */

export type YeuCau = {
  id: string;
  loai: "thue-ai" | "aibot" | "ky-nang" | "tuyen-nguoi" | "nap-token";
  ten: string;
  chiTiet: string;
  muc: "L2" | "L3" | "L4";
  trangThai: "cho" | "duyet" | "tu-choi";
  luc: string;
  ky?: { nguoi: string; vai: string; luc: string; ma: string; lyDo?: string };
};
export type CauHinhQt = {
  boMay: BoMay;
  ceoLaAi: boolean;
  hoiDong: string[];
  cheDo: number;
  dungAi: boolean;
  luonDuyet: string[];
  yeuCau: YeuCau[];
  hanMucToken: number;
  khongLamPhien: string;
  nhacLe: boolean;
  nhacNamMoi: boolean;
  nhacChoDuyet: boolean;
};
export const QT_KEY = "tinh-ban:quan-tri-aila:v1";
export const QT_EVENT = "tinh-ban:quan-tri-aila";
export const CH_MAC_DINH: CauHinhQt = {
  boMay: "ai-nguoi",
  ceoLaAi: false,
  hoiDong: ["Chủ dự án"],
  cheDo: 2,
  dungAi: false,
  luonDuyet: LUON_DUYET_MAC_DINH,
  yeuCau: [],
  hanMucToken: 1_000_000,
  khongLamPhien: "22:00–07:00",
  nhacLe: true,
  nhacNamMoi: true,
  nhacChoDuyet: true,
};

type Kho = {
  getItem(k: string): string | null;
  setItem(k: string, v: string): void;
};
const kho = (): Kho | null =>
  typeof localStorage === "undefined" ? null : localStorage;

export function docCauHinh(): CauHinhQt {
  try {
    const x = JSON.parse(kho()?.getItem(QT_KEY) || "{}");
    const boMay: BoMay = ["nguoi", "ai", "ai-nguoi"].includes(x.boMay)
      ? x.boMay
      : CH_MAC_DINH.boMay;
    const hoiDong = Array.isArray(x.hoiDong)
      ? x.hoiDong
          .filter((s: unknown) => typeof s === "string" && s.trim())
          .slice(0, 9)
      : CH_MAC_DINH.hoiDong;
    const ceoLaAi =
      boMay === "ai" ? true : boMay === "nguoi" ? false : x.ceoLaAi === true;
    const toiDa = cheDoToiDa(boMay, ceoLaAi, hoiDong.length > 0);
    const cheDo = Math.min(
      toiDa,
      Math.max(1, Number.isInteger(x.cheDo) ? x.cheDo : CH_MAC_DINH.cheDo),
    );
    return {
      boMay,
      ceoLaAi,
      hoiDong,
      cheDo,
      dungAi: x.dungAi === true,
      luonDuyet: Array.isArray(x.luonDuyet)
        ? x.luonDuyet.filter((s: unknown) => typeof s === "string")
        : CH_MAC_DINH.luonDuyet,
      yeuCau: Array.isArray(x.yeuCau)
        ? x.yeuCau.filter(
            (y: YeuCau) =>
              y && typeof y.id === "string" && typeof y.ten === "string",
          )
        : [],
      hanMucToken:
        Number.isFinite(x.hanMucToken) && x.hanMucToken > 0
          ? x.hanMucToken
          : CH_MAC_DINH.hanMucToken,
      khongLamPhien:
        typeof x.khongLamPhien === "string"
          ? x.khongLamPhien
          : CH_MAC_DINH.khongLamPhien,
      nhacLe: x.nhacLe !== false,
      nhacNamMoi: x.nhacNamMoi !== false,
      nhacChoDuyet: x.nhacChoDuyet !== false,
    };
  } catch {
    return { ...CH_MAC_DINH };
  }
}

function ghiCauHinh(c: CauHinhQt) {
  localStorage.setItem(QT_KEY, JSON.stringify(c));
  if (
    typeof window !== "undefined" &&
    typeof window.dispatchEvent === "function" &&
    typeof Event !== "undefined"
  )
    window.dispatchEvent(new Event(QT_EVENT));
}

/** Đổi cấu hình; tự hạ chế độ CEOhub nếu vượt mức bộ máy cho phép; ghi Nhật ký. */
export function doiCauHinh(
  doi: Partial<CauHinhQt>,
  nguoi: string,
  viec: string,
): CauHinhQt {
  const cu = docCauHinh();
  const moi = { ...cu, ...doi };
  if (moi.boMay === "ai") moi.ceoLaAi = true;
  if (moi.boMay === "nguoi") moi.ceoLaAi = false;
  const toiDa = cheDoToiDa(moi.boMay, moi.ceoLaAi, moi.hoiDong.length > 0);
  let ha = "";
  if (moi.cheDo > toiDa) {
    moi.cheDo = toiDa;
    ha = ` (tự hạ chế độ CEOhub về ${toiDa})`;
  }
  ghiCauHinh(moi);
  ghiNhatKy({ ai: "", viec: viec + ha, nguoi, loai: "Quản trị" });
  return moi;
}

/** Dừng AI một chạm: mọi AI dừng, Trợ lý chỉ trả lời từ dữ liệu trên máy; chạy lại cũng ghi Nhật ký. */
export const dungTatCaAi = (dung: boolean, nguoi: string) =>
  doiCauHinh(
    { dungAi: dung },
    nguoi,
    dung ? "Dừng tất cả AI" : "Cho AI chạy lại",
  );
export const aiDangDung = () => docCauHinh().dungAi;

/** Mã tài liệu giả 64 ký tự cho bản demo (bản thật dùng băm SHA-256 phía máy chủ). */
export function maGia(s: string): string {
  let h1 = 0x811c9dc5,
    h2 = 0x01000193;
  let out = "";
  for (let k = 0; k < 8; k++) {
    for (let i = 0; i < s.length; i++) {
      h1 = Math.imul(h1 ^ s.charCodeAt(i), 16777619) >>> 0;
      h2 = Math.imul(h2 + s.charCodeAt(i) + k, 2246822519) >>> 0;
    }
    out += ((h1 ^ h2) >>> 0).toString(16).padStart(8, "0");
  }
  return out.slice(0, 64);
}

export function guiYeuCau(
  y: Omit<YeuCau, "id" | "trangThai" | "luc">,
  nguoi: string,
): YeuCau | null {
  const ten = y.ten.trim().slice(0, 80);
  if (!ten) return null;
  const c = docCauHinh();
  const moi: YeuCau = {
    ...y,
    ten,
    chiTiet: y.chiTiet.trim().slice(0, 400),
    id: `yc_${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`,
    trangThai: "cho",
    luc: new Date().toISOString(),
  };
  ghiCauHinh({ ...c, yeuCau: [moi, ...c.yeuCau].slice(0, 100) });
  ghiNhatKy({
    ai: "",
    viec: `Gửi duyệt: ${TEN_YEU_CAU[y.loai]} "${ten}"`,
    nguoi,
    loai: "Duyệt",
  });
  return moi;
}

export const TEN_YEU_CAU: Record<YeuCau["loai"], string> = {
  "thue-ai": "Thuê nhân sự AI",
  aibot: "Tạo AIBOT",
  "ky-nang": "Tạo kỹ năng",
  "tuyen-nguoi": "Tin tuyển người (qua infoHR)",
  "nap-token": "Nạp token",
};

/** Ký duyệt hoặc từ chối (từ chối bắt buộc có lý do). Không duyệt thay người khác. */
export function kyYeuCau(
  id: string,
  dongY: boolean,
  nguoi: string,
  vai: string,
  lyDo = "",
): { ok: boolean; loi?: string } {
  if (!dongY && !lyDo.trim())
    return { ok: false, loi: "Từ chối cần ghi lý do." };
  const c = docCauHinh();
  const y = c.yeuCau.find((x) => x.id === id);
  if (!y || y.trangThai !== "cho")
    return { ok: false, loi: "Yêu cầu không còn chờ duyệt." };
  y.trangThai = dongY ? "duyet" : "tu-choi";
  y.ky = {
    nguoi,
    vai,
    luc: new Date().toISOString(),
    ma: maGia(`${y.id}|${y.ten}|${y.chiTiet}`),
    lyDo: lyDo.trim() || undefined,
  };
  ghiCauHinh(c);
  ghiNhatKy({
    ai: "",
    viec: `${dongY ? "Ký duyệt" : "Từ chối"}: ${TEN_YEU_CAU[y.loai]} "${y.ten}"`,
    nguoi,
    loai: "Duyệt",
  });
  return { ok: true };
}

/** Số chỗ nhân sự AI của gói (demo) và số đang dùng. */
export function choNhanSu(): { dung: number; tong: number } {
  const thue = docCauHinh().yeuCau.filter(
    (y) =>
      (y.loai === "thue-ai" || y.loai === "aibot") && y.trangThai === "duyet",
  ).length;
  return {
    dung: danhSachAi().filter((a) => a.cap === "nhan-vien").length + thue,
    tong: 40,
  };
}

/** Token đã dùng tháng này theo từng AI: số mẫu cố định của bản demo. */
export function tokenMau(): { ma: string; ten: string; so: number }[] {
  return danhSachAi()
    .filter((a) => a.cap === "nhan-vien")
    .map((a, i) => ({
      ma: a.ma,
      ten: a.ten,
      so: (((i * 7919) % 41) + 4) * 1000,
    }));
}
