import { KHONG_LUAN, Y_CUNG } from "./dictionary/palaces";
import type { Chart } from "../types";
export type Dong = { text: string; vi: string; nguon: string };
type Mau = { tinh: string; nghi: string; nen: string; tranh: string };

/** 14 chính tinh: nét tính cách, cách nghĩ, nên và không nên khi trò chuyện, làm việc cùng. */
export const CHINH_NEN: Record<string, Mau> = {
  "Tử Vi": {
    tinh: "điềm tĩnh, thích giữ vai trò dẫn dắt và được tôn trọng",
    nghi: "nhìn tổng thể trước, rồi mới xuống chi tiết",
    nen: "trao đổi đàng hoàng, đưa ra phương án để người này chọn",
    tranh: "ra lệnh hay làm người này mất mặt trước đông người",
  },
  "Thiên Cơ": {
    tinh: "nhanh trí, hay suy tính, thích cái mới",
    nghi: "lật nhiều phương án, thích hỏi vì sao",
    nen: "đưa dữ kiện và cho thời gian cân nhắc",
    tranh: "dồn ép quyết ngay khi chưa đủ thông tin",
  },
  "Thái Dương": {
    tinh: "cởi mở, rộng rãi, thích làm việc chung",
    nghi: "nghĩ theo hướng công khai, minh bạch",
    nen: "nói thẳng, ghi nhận công sức trước mặt mọi người",
    tranh: "giấu giếm, nói vòng vo sau lưng",
  },
  "Vũ Khúc": {
    tinh: "thực tế, quyết đoán, coi trọng kết quả",
    nghi: "tính toán rõ ràng, thích con số cụ thể",
    nen: "nói ngắn, có số liệu và kết quả cụ thể",
    tranh: "nói chung chung, cảm tính, kéo dài",
  },
  "Thiên Đồng": {
    tinh: "hiền hòa, dễ gần, thích không khí thoải mái",
    nghi: "chuộng cách làm nhẹ nhàng, ít căng thẳng",
    nen: "mở đầu vui vẻ, giữ nhịp thong thả",
    tranh: "gây áp lực, thúc hạn gấp liên tục",
  },
  "Liêm Trinh": {
    tinh: "nguyên tắc, có lòng tự trọng cao, sắc sảo",
    nghi: "phân định đúng sai rõ ràng",
    nen: "giữ lời hứa, làm đúng quy trình đã thống nhất",
    tranh: "lách luật hay đùa cợt chuyện nguyên tắc",
  },
  "Thiên Phủ": {
    tinh: "chín chắn, biết giữ gìn, thích sự ổn định",
    nghi: "cẩn trọng, tính đường dài",
    nen: "trình bày kế hoạch chắc chắn, có phương án dự phòng",
    tranh: "đề xuất liều lĩnh, thay đổi đột ngột",
  },
  "Thái Âm": {
    tinh: "tinh tế, nhạy cảm, sống nội tâm",
    nghi: "cảm nhận trước, lý lẽ sau",
    nen: "nói nhẹ nhàng, chọn lúc riêng tư để bàn chuyện quan trọng",
    tranh: "phê bình gay gắt hay chỗ đông người",
  },
  "Tham Lang": {
    tinh: "nhiều năng lượng, giao thiệp rộng, ham trải nghiệm",
    nghi: "thích thử, học nhanh qua làm",
    nen: "rủ làm cùng, giữ câu chuyện có nhịp và mới mẻ",
    tranh: "bó buộc bằng quá nhiều quy định nhỏ",
  },
  "Cự Môn": {
    tinh: "phân tích giỏi, ăn nói sắc, hay chất vấn",
    nghi: "đào sâu, tìm chỗ chưa hợp lý",
    nen: "lắng nghe hết ý, trả lời có căn cứ",
    tranh: "tranh cãi thắng thua hay nói nửa vời",
  },
  "Thiên Tướng": {
    tinh: "công bằng, trọng hình thức đẹp và sự tử tế",
    nghi: "cân nhắc cho hài hòa các bên",
    nen: "lịch sự, rõ vai trò, cảm ơn đúng lúc",
    tranh: "bất công với người khác trước mặt người này",
  },
  "Thiên Lương": {
    tinh: "hay giúp người, thích chỉ dẫn, có lòng trắc ẩn",
    nghi: "nghĩ theo hướng che chở, khuyên giải",
    nen: "xin lời khuyên, ghi nhận sự giúp đỡ",
    tranh: "phớt lờ góp ý hay tỏ ra coi thường kinh nghiệm",
  },
  "Thất Sát": {
    tinh: "mạnh mẽ, độc lập, dám làm",
    nghi: "quyết nhanh, đi thẳng vào việc",
    nen: "giao mục tiêu rõ và để tự chủ cách làm",
    tranh: "quản lý từng bước nhỏ, can thiệp liên tục",
  },
  "Phá Quân": {
    tinh: "thích đổi mới, dám phá khuôn cũ, thẳng tính",
    nghi: "nghĩ khác lối mòn, ưa làm lại từ đầu",
    nen: "mời góp ý cải tiến, chấp nhận cách làm mới",
    tranh: "bắt theo lề lối cũ chỉ vì xưa nay vẫn vậy",
  },
};

/** Tứ Hóa gốc: cung có Hóa Lộc là chỗ dễ mở lời; cung có Hóa Kỵ là chỗ nên đi chậm. */
const HOA_NEN: Record<string, (y: string) => { nen?: string; tranh?: string }> =
  {
    "Hóa Lộc": (y) => ({
      nen: `mở câu chuyện bằng chủ đề ${y}, đây là chỗ người này dễ cởi mở`,
    }),
    "Hóa Quyền": (y) => ({
      nen: `để người này chủ động ở mảng ${y}`,
      tranh: `giành quyền quyết ở mảng ${y}`,
    }),
    "Hóa Khoa": (y) => ({
      nen: `nói chuyện có bài bản, dẫn nguồn khi bàn về ${y}`,
    }),
    "Hóa Kỵ": (y) => ({
      tranh: `hối thúc hay chạm sâu vào chuyện ${y} khi người này chưa sẵn sàng`,
    }),
  };

const goc = (s: string) =>
  String(s)
    .replace(/\s*\([^)]*\)\s*$/, "")
    .trim();
export function nenTheoCung(
  tv: AdviceChart | null,
  cungs: string[],
): { nen: Dong[]; tranh: Dong[] } {
  const nen: Dong[] = [];
  const tranh: Dong[] = [];
  if (!tv) return { nen, tranh };
  for (const ten of cungs) {
    if (KHONG_LUAN.includes(ten)) continue;
    const c = tv.houses.find((x) => x.title === ten);
    if (!c) continue;
    const sao = (c.major ?? []).map(goc).filter((s: string) => CHINH_NEN[s]);
    if (!sao.length)
      nen.push({
        text: `xem thêm cung đối diện, vì cung ${ten} không có chính tinh`,
        vi: `cung ${ten} vô chính diệu`,
        nguon: "Tử Vi",
      });
    for (const s of sao) {
      const m = CHINH_NEN[s];
      nen.push({
        text: m.nen,
        vi: `cung ${ten} có ${s} (${m.tinh})`,
        nguon: "Tử Vi",
      });
      tranh.push({ text: m.tranh, vi: `cung ${ten} có ${s}`, nguon: "Tử Vi" });
    }
    for (const h of tv.tu_hoa ?? []) {
      if (h.cung !== ten || !HOA_NEN[h.hoa]) continue;
      const x = HOA_NEN[h.hoa](Y_CUNG[ten] ?? ten.toLowerCase());
      if (x.nen)
        nen.push({
          text: x.nen,
          vi: `${h.hoa} (${h.sao}) ở cung ${ten}`,
          nguon: "Tử Vi",
        });
      if (x.tranh)
        tranh.push({
          text: x.tranh,
          vi: `${h.hoa} (${h.sao}) ở cung ${ten}`,
          nguon: "Tử Vi",
        });
    }
  }
  return { nen, tranh };
}

/* ---------------- Đợt 23: lằn ranh đỏ và chủ đề không đề cập ---------------- */

/** Lằn ranh đỏ chung: không được vượt qua khi dùng chuyên đề, dù người dùng hay AI, bot, agent. */
export const RANH_DO_CHUNG = [
  "Không chấm điểm, không xếp hạng, không kết luận người này tốt hay xấu, hợp hay khắc.",
  "Không dùng để tuyển dụng, đánh giá nhân sự, cho thôi việc hay quyết định thay người khác.",
  "Không chẩn đoán sức khỏe, tâm lý; không đoán bệnh tật, tuổi thọ.",
  "Không dùng lá số để dọa, gây sợ hãi, ép làm lễ hay tốn tiền giải hạn.",
  "Không chia sẻ ngày giờ sinh, lá số của người khác khi họ chưa đồng ý.",
];
/** Chủ đề không đề cập khi giao tiếp với người có lá số này, trừ khi chính họ mở lời. */
export const KHONG_DE_CAP_CHUNG = [
  "Sức khỏe, bệnh tật",
  "Đời sống tình dục",
  "Chuyện sinh con",
  "Đầu tư, vay mượn, cá cược",
  "Tôn giáo, chính trị",
  "Chuyện sống chết, tai nạn",
];

/** Lằn ranh đỏ và chủ đề không đề cập riêng của từng chuyên đề con (id như CHUYEN_DE trong tieu-van.ts). */
export const RANH_DO_CD: Record<string, { ranh: string[]; khong: string[] }> = {
  "ban-than": {
    ranh: [
      "Không gán nhãn tính cách cố định cho người này.",
      "Không phán người này sẽ thất bại hay thành công.",
    ],
    khong: ["So sánh người này với người khác", "Ngoại hình, cân nặng"],
  },
  "giao-tiep": {
    ranh: [
      "Không dùng điểm yếu đọc được từ lá số để gây áp lực hay thao túng.",
    ],
    khong: ["Lời đồn, chuyện sau lưng người khác", "Đời tư người này chưa kể"],
  },
  "cong-viec": {
    ranh: [
      "Không dùng lá số để chọn, loại hay đánh giá người khi tuyển dụng, xét thưởng.",
    ],
    khong: [
      "Lương, thu nhập của người này hay người khác",
      "Chuyện nghỉ việc khi người này chưa nhắc",
    ],
  },
  "tien-bac": {
    ranh: ["Không khuyên đầu tư, vay mượn, cá cược theo lá số."],
    khong: ["Số tiền, nợ nần cụ thể", "Tài sản của gia đình người này"],
  },
  "gan-bo": {
    ranh: [
      "Không kết luận hai người hợp hay khắc; không khuyên cưới hay chia tay theo lá số.",
    ],
    khong: ["Chuyện sinh con", "Đời sống tình dục", "Người yêu cũ"],
  },
  "gia-dinh": {
    ranh: ["Không phán xét cha mẹ, anh chị em của người này."],
    khong: ["Chuyện riêng của người thân không có mặt", "Tranh chấp thừa kế"],
  },
  "ban-be": {
    ranh: ["Không dùng lá số để chọn giữ hay bỏ bạn."],
    khong: [
      "So sánh bạn này với bạn khác",
      "Chuyện riêng bạn bè kể trong tin cậy",
    ],
  },
  "tinh-than": {
    ranh: ["Không phán vận hạn đáng sợ; không khuyên cúng giải tốn tiền."],
    khong: [
      "Tôn giáo, tín ngưỡng khi người này không mở lời",
      "Chuyện sống chết",
    ],
  },
  "hoc-tap": {
    ranh: ["Không phán ai học kém; không chọn ngành thay người này."],
    khong: ["Điểm số, xếp hạng thành tích", "So sánh với anh chị em, bạn học"],
  },
};

/** Bốn phần của một chuyên đề con: nên, không nên, lằn ranh đỏ, chủ đề không đề cập (thêm phần riêng theo lá số). */
export function bonPhan(
  tv: AdviceChart | null,
  cd: { id: string; cung: string[] },
) {
  const nk = nenTheoCung(tv, cd.cung);
  const rd = RANH_DO_CD[cd.id] ?? { ranh: [], khong: [] };
  const khong: Dong[] = rd.khong.map((x) => ({
    text: x,
    vi: "quy tắc chung của chuyên đề",
    nguon: "LBS",
  }));
  for (const h of tv?.tu_hoa ?? []) {
    if (
      h.hoa === "Hóa Kỵ" &&
      cd.cung.includes(h.cung) &&
      !KHONG_LUAN.includes(h.cung)
    )
      khong.push({
        text: `Chuyện ${Y_CUNG[h.cung] ?? h.cung.toLowerCase()} khi người này chưa mở lời`,
        vi: `Hóa Kỵ (${h.sao}) ở cung ${h.cung}`,
        nguon: "Tử Vi",
      });
  }
  return { nen: nk.nen, tranh: nk.tranh, ranh: rd.ranh, khong };
}

type AdviceChart = Pick<Chart, "houses"> & {
  tu_hoa: { cung: string; hoa: string; sao: string }[];
};
