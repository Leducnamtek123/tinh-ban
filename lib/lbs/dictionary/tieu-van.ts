import { CAN, CHI, CUNG, type NenLaSo } from "./la-so-them";
import { KHONG_LUAN, Y_CUNG } from "./palaces";

const mod = (n: number, m: number) => ((n % m) + m) % m;
const HOA = ["Hóa Lộc", "Hóa Quyền", "Hóa Khoa", "Hóa Kỵ"] as const;
const Y_HOA: Record<(typeof HOA)[number], string> = {
  "Hóa Lộc": "có thêm nguồn lực, dễ thuận",
  "Hóa Quyền": "muốn chủ động, tự quyết nhiều hơn",
  "Hóa Khoa": "hợp học thêm, làm có bài bản, giữ uy tín",
  "Hóa Kỵ": "dễ bận tâm, nên làm chậm và rõ ràng",
};

export type NamVan = {
  nam: number;
  canChi: string;
  tuoi: number;
  luuNien: string; // tên cung gốc ở chi của năm
  tieuHan: string; // tên cung tiểu hạn
  hoa: { hoa: string; sao: string; cung: string | null }[];
  tom: string; // câu tóm tắt
  chiTiet: string[];
};

const ten = (nen: NenLaSo, chi: number) => CUNG[mod(chi - nen.menh, 12)];
const y = (c: string) => Y_CUNG[c] ?? c.toLowerCase();

/** Đọc một năm. `namSinhAm`: năm âm lịch sinh để ra tuổi âm. */
export function docNam(nen: NenLaSo, nam: number, namSinhAm: number): NamVan {
  const can = mod(nam + 6, 10);
  const chi = mod(nam + 8, 12);
  const tuoi = nam - namSinhAm + 1;
  const khoi = [10, 7, 4, 1][nen.chiNam % 4];
  const thChi = mod(khoi + (tuoi - 1) * (nen.nam ? 1 : -1), 12);
  const luuNien = ten(nen, chi);
  const tieuHan = ten(nen, thChi);
  const hoa = (nen.bangTuHoa[can] ?? []).map((sao, i) => {
    const c = nen.viTri[sao];
    return { hoa: HOA[i], sao, cung: c === undefined ? null : ten(nen, c) };
  });
  const chiTiet: string[] = [];
  const kl = (c: string) => KHONG_LUAN.includes(c);
  chiTiet.push(
    kl(luuNien)
      ? `Thái Tuế năm ${CAN[can]} ${CHI[chi]} vào cung ${luuNien}, cung này không luận.`
      : `Thái Tuế năm ${CAN[can]} ${CHI[chi]} vào cung ${luuNien}: năm này chuyện ${y(luuNien)} hay được nhắc tới.`,
  );
  chiTiet.push(
    kl(tieuHan)
      ? `Tiểu hạn ở cung ${tieuHan}, cung này không luận.`
      : `Tiểu hạn tuổi ${tuoi} ở cung ${tieuHan}: nên để ý ${y(tieuHan)}.`,
  );
  for (const h of hoa) {
    if (!h.cung)
      chiTiet.push(
        `${h.hoa} của năm ở ${h.sao}, sao này chưa có trên thiên bàn của bộ tính.`,
      );
    else if (kl(h.cung))
      chiTiet.push(`${h.hoa} (${h.sao}) vào cung ${h.cung}, không luận.`);
    else
      chiTiet.push(
        `${h.hoa} (${h.sao}) vào cung ${h.cung}: mảng ${y(h.cung)} ${Y_HOA[h.hoa as (typeof HOA)[number]]}.`,
      );
  }
  const loc = hoa.find((h) => h.hoa === "Hóa Lộc" && h.cung && !kl(h.cung));
  const ky = hoa.find((h) => h.hoa === "Hóa Kỵ" && h.cung && !kl(h.cung));
  const tom =
    `Năm ${CAN[can]} ${CHI[chi]} xoay quanh ${kl(luuNien) ? "nhiều mảng" : y(luuNien)}` +
    (loc ? `; thuận ở ${loc.cung}` : "") +
    (ky ? `; cần giữ nhịp ở ${ky.cung}` : "") +
    ".";
  return {
    nam,
    canChi: `${CAN[can]} ${CHI[chi]}`,
    tuoi,
    luuNien,
    tieuHan,
    hoa,
    tom,
    chiTiet,
  };
}

/** Các năm trong một giai đoạn 10 năm chứa năm xem (tính theo đại vận nếu có). */
export function giaiDoan(
  namXem: number,
  tuoiBatDau: number | null,
  namSinhAm: number,
): number[] {
  const dau = tuoiBatDau ? namSinhAm + tuoiBatDau - 1 : namXem - 2;
  return Array.from({ length: 10 }, (_, i) => dau + i);
}

export type ChuyenDe = {
  id: string;
  ten: string;
  cau: string;
  mo: string;
  cung: string[];
};
/** Chuyên đề theo năm: những năm Thái Tuế, tiểu hạn hoặc Tứ Hóa của năm chạm cung liên quan. */
export const CHUYEN_DE: ChuyenDe[] = [
  {
    id: "ban-than",
    ten: "Bản thân và tính cách",
    cau: "Những năm chuyện tự định hướng được nhắc nhiều",
    mo: "Năm nào cung Mệnh được Thái Tuế, tiểu hạn hoặc Tứ Hóa của năm chạm tới.",
    cung: ["Mệnh"],
  },
  {
    id: "giao-tiep",
    ten: "Giao tiếp và cách người khác nhìn mình",
    cau: "Những năm ra ngoài, gặp gỡ nhiều",
    mo: "Năm nào cung Thiên Di được chạm tới.",
    cung: ["Thiên Di"],
  },
  {
    id: "gan-bo",
    ten: "Gắn bó và hôn nhân",
    cau: "Những năm chuyện gắn bó được nhắc nhiều",
    mo: "Năm nào cung Phu Thê được Thái Tuế, tiểu hạn hoặc Tứ Hóa của năm chạm tới. Chỉ để tự soi, không đoán cưới hỏi.",
    cung: ["Phu Thê"],
  },
  {
    id: "cong-viec",
    ten: "Công việc và nghề",
    cau: "Những năm công việc chuyển động",
    mo: "Năm nào cung Quan Lộc, Thiên Di được chạm tới.",
    cung: ["Quan Lộc", "Thiên Di"],
  },
  {
    id: "tien-bac",
    ten: "Tiền bạc và nhà cửa",
    cau: "Những năm cần sắp xếp tiền, chỗ ở",
    mo: "Năm nào cung Tài Bạch, Điền Trạch được chạm tới. Không bàn chuyện đầu tư.",
    cung: ["Tài Bạch", "Điền Trạch"],
  },
  {
    id: "gia-dinh",
    ten: "Gia đình và người thân",
    cau: "Những năm chuyện nhà được nhắc nhiều",
    mo: "Năm nào cung Phụ Mẫu, Huynh Đệ, Phúc Đức được chạm tới.",
    cung: ["Phụ Mẫu", "Huynh Đệ", "Phúc Đức"],
  },
  {
    id: "ban-be",
    ten: "Bạn bè và người cộng tác",
    cau: "Những năm quan hệ bạn bè, đồng nghiệp chuyển động",
    mo: "Năm nào cung Nô Bộc, Huynh Đệ được chạm tới.",
    cung: ["Nô Bộc", "Huynh Đệ"],
  },
  {
    id: "tinh-than",
    ten: "Đời sống tinh thần",
    cau: "Những năm cần chăm phần bên trong",
    mo: "Năm nào cung Phúc Đức được chạm tới.",
    cung: ["Phúc Đức"],
  },
  {
    id: "hoc-tap",
    ten: "Học tập và người dìu dắt",
    cau: "Những năm hợp học thêm, gặp người chỉ dẫn",
    mo: "Năm nào cung Phụ Mẫu, Quan Lộc được chạm tới.",
    cung: ["Phụ Mẫu", "Quan Lộc"],
  },
];
