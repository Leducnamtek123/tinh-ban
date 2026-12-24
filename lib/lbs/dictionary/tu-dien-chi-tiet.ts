import { CHINH_Y, PHU_Y, HOA_Y, TRANG_SINH_Y } from "./doc-cung-text";
import {
  CHI,
  CUNG,
  TEN_DO_SANG,
  TEN_HANH,
  doSang,
  hanhSao,
  type DoSang,
  type ThemLaSo,
} from "./la-so-them";
import { NHOM_TU_DIEN, yNghiaTrenLaSo, type MucTuDien } from "./tu-dien";
import { Y_CUNG } from "./palaces";

export type TinhChat = { nhan: string; gia: string }[];

type SaoChinh = {
  amDuong: "Dương" | "Âm";
  dau: "Bắc đẩu" | "Nam đẩu" | "Trung thiên";
  hoaKhi: string;
  tuKhoa: string[];
  sang: string;
  toi: string;
};

/** Tính chất 14 chính tinh. Hóa khí và nhóm sao theo quy ước thông dụng; lời diễn giải của LBS. */
export const SAO_CHINH: Record<string, SaoChinh> = {
  "Tử Vi": {
    amDuong: "Âm",
    dau: "Bắc đẩu",
    hoaKhi: "Tôn (được kính trọng)",
    tuKhoa: ["định hướng", "tự trọng", "điều phối"],
    sang: "giữ vai trò dẫn dắt điềm tĩnh, được người khác tin cậy",
    toi: "dễ ôm hết việc, ngại nhờ người, khó nghe góp ý",
  },
  "Thiên Cơ": {
    amDuong: "Âm",
    dau: "Nam đẩu",
    hoaKhi: "Thiện (khéo, hay giúp)",
    tuKhoa: ["suy tính", "cải tiến", "linh hoạt"],
    sang: "nghĩ nhanh, tìm ra cách làm gọn và hợp lý",
    toi: "nghĩ quá nhiều, đổi kế hoạch liên tục",
  },
  "Thái Dương": {
    amDuong: "Dương",
    dau: "Trung thiên",
    hoaKhi: "Quý (sáng, rộng lượng)",
    tuKhoa: ["cho đi", "chủ động", "minh bạch"],
    sang: "cởi mở, truyền năng lượng, dám đứng ra",
    toi: "lo cho người mà quên mình, dễ mệt vì gánh nhiều",
  },
  "Vũ Khúc": {
    amDuong: "Âm",
    dau: "Bắc đẩu",
    hoaKhi: "Tài (thực tế, giữ nguồn lực)",
    tuKhoa: ["thực tế", "kỷ luật", "bền bỉ"],
    sang: "làm đến nơi đến chốn, quản việc chắc tay",
    toi: "cứng, ít mềm mỏng, ngại chia sẻ cảm xúc",
  },
  "Thiên Đồng": {
    amDuong: "Dương",
    dau: "Nam đẩu",
    hoaKhi: "Phúc (an hòa)",
    tuKhoa: ["hòa nhã", "dễ thích nghi", "vui sống"],
    sang: "dễ gần, giữ không khí êm, biết tận hưởng",
    toi: "ngại va chạm, để việc trôi, thiếu đà",
  },
  "Liêm Trinh": {
    amDuong: "Âm",
    dau: "Bắc đẩu",
    hoaKhi: "Tù (giữ khuôn phép)",
    tuKhoa: ["nguyên tắc", "đam mê", "kiên định"],
    sang: "giữ chuẩn mực, theo đuổi đến cùng điều mình tin",
    toi: "cố chấp, dễ căng khi người khác làm sai luật",
  },
  "Thiên Phủ": {
    amDuong: "Dương",
    dau: "Nam đẩu",
    hoaKhi: "Lệnh (kho, giữ gìn)",
    tuKhoa: ["vững vàng", "bao dung", "tích lũy"],
    sang: "ổn định, chu đáo, giữ được việc và người",
    toi: "thận trọng quá, ngại đổi mới",
  },
  "Thái Âm": {
    amDuong: "Âm",
    dau: "Trung thiên",
    hoaKhi: "Phú (đầy đặn, tích góp)",
    tuKhoa: ["tinh tế", "chăm chút", "nội tâm"],
    sang: "nhạy cảm đúng chỗ, chăm lo chu toàn, có gu",
    toi: "giữ trong lòng, dễ lo âm thầm",
  },
  "Tham Lang": {
    amDuong: "Dương",
    dau: "Bắc đẩu",
    hoaKhi: "Đào hoa (cuốn hút)",
    tuKhoa: ["khám phá", "giao tiếp", "đa tài"],
    sang: "học nhanh, nhiều tài, kết nối rộng",
    toi: "dàn trải, ham mới, khó dừng",
  },
  "Cự Môn": {
    amDuong: "Âm",
    dau: "Bắc đẩu",
    hoaKhi: "Ám (che khuất, chất vấn)",
    tuKhoa: ["lời nói", "phân tích", "hoài nghi"],
    sang: "nói sắc, hỏi đúng chỗ, hợp việc cần lý lẽ",
    toi: "nói thẳng dễ bị hiểu lầm, hay nghi ngờ",
  },
  "Thiên Tướng": {
    amDuong: "Dương",
    dau: "Nam đẩu",
    hoaKhi: "Ấn (giữ ấn, công bằng)",
    tuKhoa: ["công bằng", "trách nhiệm", "chỉn chu"],
    sang: "đáng tin, giữ lẽ phải, phối hợp tốt",
    toi: "dễ bị kéo vào chuyện người khác, khó từ chối",
  },
  "Thiên Lương": {
    amDuong: "Dương",
    dau: "Nam đẩu",
    hoaKhi: "Ấm (che chở)",
    tuKhoa: ["che chở", "từng trải", "nguyên tắc"],
    sang: "điềm đạm, hay giúp, có tiếng nói như người đi trước",
    toi: "hay dạy người, khó chấp nhận cách khác",
  },
  "Thất Sát": {
    amDuong: "Dương",
    dau: "Nam đẩu",
    hoaKhi: "Quyền (tướng, quyết đoán)",
    tuKhoa: ["quyết đoán", "tự lập", "mở đường"],
    sang: "dám làm, chịu áp lực, mở lối mới",
    toi: "nóng vội, một mình xông lên",
  },
  "Phá Quân": {
    amDuong: "Âm",
    dau: "Bắc đẩu",
    hoaKhi: "Hao (phá cũ, đổi mới)",
    tuKhoa: ["đổi mới", "phá cách", "dấn thân"],
    sang: "dám làm lại, tạo cái mới",
    toi: "bỏ dở, thay đổi quá nhanh",
  },
};

/** Sao đồng cung thường gặp (14 chính tinh). Khóa là hai tên, thứ tự nào cũng được. */
const CAP_CHINH: [string, string, string][] = [
  [
    "Tử Vi",
    "Thiên Phủ",
    "Tử Phủ: vững vàng, giỏi tổ chức và giữ việc; dễ cầu toàn, cần mở lòng với cách làm mới.",
  ],
  [
    "Tử Vi",
    "Thiên Tướng",
    "Tử Tướng: dẫn dắt có nguyên tắc, cần người cùng chí hướng bên cạnh để phát huy.",
  ],
  [
    "Tử Vi",
    "Thất Sát",
    "Tử Sát: quyết đoán, chủ động lập việc; nên lắng nghe trước khi chốt.",
  ],
  [
    "Tử Vi",
    "Phá Quân",
    "Tử Phá: thích làm khác, đổi mới cách làm; nên giữ một nhịp ổn định để đi xa.",
  ],
  [
    "Tử Vi",
    "Tham Lang",
    "Tử Tham: cuốn hút, nhiều sở thích; nên chọn một hướng chính để dồn sức.",
  ],
  [
    "Thiên Cơ",
    "Thái Âm",
    "Cơ Âm: tinh tế, thích lên kế hoạch kỹ; dễ suy nghĩ nhiều, nên chốt sớm.",
  ],
  [
    "Thiên Cơ",
    "Thiên Lương",
    "Cơ Lương: hợp vai cố vấn, giỏi giải thích; nên làm mẫu thay vì chỉ nói.",
  ],
  [
    "Thiên Cơ",
    "Cự Môn",
    "Cơ Cự: phân tích sâu, thích tranh luận để ra lẽ; nên chọn lúc và cách nói.",
  ],
  [
    "Thái Dương",
    "Thái Âm",
    "Nhật Nguyệt: hai mặt hướng ngoại và hướng nội cùng có; nên cho mỗi mặt một chỗ riêng.",
  ],
  [
    "Thái Dương",
    "Cự Môn",
    "Cự Nhật: nói rõ, hợp truyền đạt và trình bày; nên giữ ý khi tranh luận.",
  ],
  [
    "Thái Dương",
    "Thiên Lương",
    "Dương Lương: thích giúp đỡ, giữ chuẩn mực; nên để người khác tự làm.",
  ],
  [
    "Vũ Khúc",
    "Thiên Phủ",
    "Vũ Phủ: thực tế, giỏi giữ gìn và sắp xếp; nên cởi mở hơn với rủi ro nhỏ.",
  ],
  [
    "Vũ Khúc",
    "Thiên Tướng",
    "Vũ Tướng: làm việc có kỷ luật, đáng tin; nên mềm hơn trong lời nói.",
  ],
  [
    "Vũ Khúc",
    "Thất Sát",
    "Vũ Sát: quyết liệt, hành động nhanh; nên có người góp ý trước khi làm lớn.",
  ],
  [
    "Vũ Khúc",
    "Phá Quân",
    "Vũ Phá: dám làm lại từ đầu; nên tính bước lùi trước khi đổi.",
  ],
  [
    "Vũ Khúc",
    "Tham Lang",
    "Vũ Tham: nỗ lực bền, thành quả hay đến muộn; nên kiên nhẫn với kế hoạch dài.",
  ],
  [
    "Thiên Đồng",
    "Thái Âm",
    "Đồng Âm: hiền hòa, giàu cảm xúc, có gu; nên nói ra điều mình cần.",
  ],
  [
    "Thiên Đồng",
    "Thiên Lương",
    "Đồng Lương: hiền, thích chăm lo người khác; nên giữ phần thời gian cho mình.",
  ],
  [
    "Thiên Đồng",
    "Cự Môn",
    "Đồng Cự: dễ nghĩ nhiều, ôm chuyện; nên nói thẳng nhẹ nhàng sớm.",
  ],
  [
    "Liêm Trinh",
    "Thiên Phủ",
    "Liêm Phủ: giữ khuôn phép, cẩn trọng; hợp việc cần quy trình.",
  ],
  [
    "Liêm Trinh",
    "Thiên Tướng",
    "Liêm Tướng: trọng lẽ phải, bảo vệ người yếu thế; nên chọn việc đáng để can thiệp.",
  ],
  [
    "Liêm Trinh",
    "Thất Sát",
    "Liêm Sát: kiên định, chịu được áp lực; nên chừa đường lui.",
  ],
  [
    "Liêm Trinh",
    "Phá Quân",
    "Liêm Phá: mạnh dạn thay đổi; nên làm từng bước có kiểm lại.",
  ],
  [
    "Liêm Trinh",
    "Tham Lang",
    "Liêm Tham: nhiều cảm xúc, giao tiếp rộng; nên giữ ranh giới rõ.",
  ],
];
const KHOA_CAP = (a: string, b: string) => [a, b].sort().join("|");
const CAP = new Map(CAP_CHINH.map(([a, b, y]) => [KHOA_CAP(a, b), y]));
export const capSao = (a: string, b: string): string | null =>
  CAP.get(KHOA_CAP(a, b)) ?? null;

/** Các cặp phụ tinh hay đọc cùng nhau. */
const CAP_PHU: Record<string, [string, string]> = {
  "Tả Phù": [
    "Hữu Bật",
    "Tả Hữu cùng có thì thêm người chung tay và người giữ hòa khí.",
  ],
  "Hữu Bật": [
    "Tả Phù",
    "Tả Hữu cùng có thì thêm người chung tay và người giữ hòa khí.",
  ],
  "Văn Xương": [
    "Văn Khúc",
    "Xương Khúc cùng có thì chữ nghĩa và lời nói cùng mạnh, hợp học và trình bày.",
  ],
  "Văn Khúc": [
    "Văn Xương",
    "Xương Khúc cùng có thì chữ nghĩa và lời nói cùng mạnh, hợp học và trình bày.",
  ],
  "Thiên Khôi": [
    "Thiên Việt",
    "Khôi Việt cùng có thì dễ gặp người đi trước nâng đỡ đúng lúc.",
  ],
  "Thiên Việt": [
    "Thiên Khôi",
    "Khôi Việt cùng có thì dễ gặp người đi trước nâng đỡ đúng lúc.",
  ],
  "Kình Dương": [
    "Đà La",
    "Kình Đà kẹp Lộc Tồn: nhanh và chậm cùng lúc, nên chia việc thành bước rõ.",
  ],
  "Đà La": [
    "Kình Dương",
    "Kình Đà kẹp Lộc Tồn: nhanh và chậm cùng lúc, nên chia việc thành bước rõ.",
  ],
  "Hỏa Tinh": [
    "Linh Tinh",
    "Hỏa Linh cùng có thì nhịp gấp và hay lo; nên có thói quen nghỉ đều.",
  ],
  "Linh Tinh": [
    "Hỏa Tinh",
    "Hỏa Linh cùng có thì nhịp gấp và hay lo; nên có thói quen nghỉ đều.",
  ],
  "Địa Không": [
    "Địa Kiếp",
    "Không Kiếp cùng có thì ý tưởng khác thường đi cùng thay đổi bất ngờ; nên giữ kế hoạch dự phòng.",
  ],
  "Địa Kiếp": [
    "Địa Không",
    "Không Kiếp cùng có thì ý tưởng khác thường đi cùng thay đổi bất ngờ; nên giữ kế hoạch dự phòng.",
  ],
  "Hồng Loan": [
    "Thiên Hỷ",
    "Hồng Hỷ cùng có thì dễ tạo thiện cảm và không khí vui.",
  ],
  "Thiên Hỷ": [
    "Hồng Loan",
    "Hồng Hỷ cùng có thì dễ tạo thiện cảm và không khí vui.",
  ],
};

const LUC_CAT = [
  "Tả Phù",
  "Hữu Bật",
  "Văn Xương",
  "Văn Khúc",
  "Thiên Khôi",
  "Thiên Việt",
];
const LUC_SAT = [
  "Kình Dương",
  "Đà La",
  "Hỏa Tinh",
  "Linh Tinh",
  "Địa Không",
  "Địa Kiếp",
];
const KHONG_LUAN = new Set(["Tật Ách", "Tử Tức"]);

/** Cách đọc độ sáng của chính tinh. */
export const DOC_DO_SANG: Record<DoSang, string> = {
  M: "nét của sao hiện trọn, dễ phát huy đúng chất",
  V: "nét của sao hiện rõ và mạnh",
  Đ: "nét của sao hiện vừa phải, cần thêm điều kiện để rõ",
  B: "nét của sao tùy vào các sao đi cùng",
  H: "nét của sao cần thời gian và cách làm hợp mới thấy rõ; Hãm không có nghĩa là xấu",
};

const tenSao = (s: string) => s.replace(/\s*[·(].*$/, "").trim();
const cauDau = (s: string) => (s.match(/^.*?[.!?](\s|$)/)?.[0] ?? s).trim();

export type ChiTiet = {
  tinhChat: TinhChat;
  /** Bảng độ sáng theo 12 địa chi (chỉ chính tinh). */
  doSang?: { chi: string; ky: DoSang }[];
  /** Cung đối và tam hợp (chỉ cung Tử Vi). */
  truc?: { doi: string; tamHop: string[] };
  diCung: string[];
  luanGiai: string[];
};

/** Phần chung của một mục (không phụ thuộc lá số). */
export function chiTiet(m: MucTuDien): ChiTiet {
  const tc: TinhChat = [{ nhan: "Nhóm", gia: NHOM_TU_DIEN[m.nhom] }];
  const diCung: string[] = [];
  const luan: string[] = [];
  const out: ChiTiet = { tinhChat: tc, diCung, luanGiai: luan };
  const h = hanhSao(m.ten);
  if (m.nhom === "chinh-tinh") {
    const s = SAO_CHINH[m.ten];
    if (h) tc.push({ nhan: "Ngũ hành", gia: TEN_HANH[h] });
    if (s)
      tc.push(
        { nhan: "Âm dương", gia: s.amDuong },
        { nhan: "Thuộc", gia: s.dau },
        { nhan: "Hóa khí", gia: s.hoaKhi },
        { nhan: "Từ khóa", gia: s.tuKhoa.join(", ") },
      );
    out.doSang = CHI.map((chi, i) => ({ chi, ky: doSang(m.ten, i)! })).filter(
      (x) => x.ky,
    );
    const mieu = out.doSang
      .filter((x) => x.ky === "M" || x.ky === "V")
      .map((x) => x.chi);
    const ham = out.doSang.filter((x) => x.ky === "H").map((x) => x.chi);
    for (const [a, b, y] of CAP_CHINH)
      if (a === m.ten || b === m.ten)
        diCung.push(`Cùng ${a === m.ten ? b : a}. ${y}`);
    diCung.push(
      "Gặp nhóm Lục cát (Tả Phù, Hữu Bật, Văn Xương, Văn Khúc, Thiên Khôi, Thiên Việt): có thêm người giúp và cách trình bày tốt, nét sáng của sao dễ hiện.",
    );
    diCung.push(
      "Gặp nhóm Lục sát (Kình Dương, Đà La, Hỏa Tinh, Linh Tinh, Địa Không, Địa Kiếp): nhịp gấp hơn, nên chậm lại một nhịp trước quyết định lớn.",
    );
    diCung.push(
      "Mang Hóa Lộc thì thuận và dễ có cơ hội; Hóa Quyền thì chủ động, muốn nắm việc; Hóa Khoa thì rõ ràng, có uy tín; Hóa Kỵ thì hay vướng, cần để ý cách làm.",
    );
    if (s) {
      luan.push(
        `${m.ten} thuộc ${s.dau}, hành ${h ? TEN_HANH[h] : "chưa ghi"}, tính ${s.amDuong.toLowerCase()}, hóa khí ${s.hoaKhi.split(" (")[0]}. ${cauDau(CHINH_Y[m.ten] ?? m.nghia)}`,
      );
      luan.push(
        `Khi sáng, sao này cho thấy người ${s.sang}. Khi gặp nhiều sao cần để ý hoặc đóng ở chỗ Hãm, mặt cần để ý là ${s.toi}.`,
      );
      if (mieu.length)
        luan.push(
          `Theo bảng Nam phái, sao sáng (Miếu, Vượng) ở ${mieu.join(", ")}${ham.length ? `; Hãm ở ${ham.join(", ")}` : ""}.`,
        );
      luan.push(
        `Đọc cụ thể phải xem sao ở cung nào, đi cùng sao gì và gặp Tứ Hóa nào. Mở một lá số để có phần ý nghĩa riêng.`,
      );
    }
  } else if (m.nhom === "phu-tinh" || m.nhom === "thai-tue") {
    if (h) tc.push({ nhan: "Ngũ hành", gia: TEN_HANH[h] });
    const p = PHU_Y[m.ten];
    const loai = LUC_CAT.includes(m.ten)
      ? "Lục cát (sao hỗ trợ)"
      : LUC_SAT.includes(m.ten)
        ? "Lục sát (sao cần để ý)"
        : m.nhom === "thai-tue"
          ? "Vòng Thái Tuế"
          : p?.nhom === "ho-tro"
            ? "Sao hỗ trợ"
            : p?.nhom === "de-y"
              ? "Sao cần để ý"
              : "Phụ tinh";
    tc.push({ nhan: "Loại", gia: loai });
    if (p) tc.push({ nhan: "Nét chính", gia: p.y });
    const cap = CAP_PHU[m.ten];
    if (cap) diCung.push(cap[1]);
    diCung.push(
      "Phụ tinh làm rõ thêm nét của chính tinh trong cùng cung: đọc chính tinh trước, rồi xem phụ tinh làm nét đó mạnh lên hay chậm lại.",
    );
    luan.push(
      `${m.ten}${h ? `, hành ${TEN_HANH[h]}` : ""}, thuộc ${loai.toLowerCase()}. ${m.nghia}`,
    );
    luan.push(
      m.nhom === "thai-tue"
        ? "Vòng Thái Tuế đọc như giọng nói và thái độ của bạn ở mảng đời sống của cung chứa sao."
        : "Sao phụ không tự quyết một cung; nó tô thêm màu cho các sao chính đi cùng.",
    );
  } else if (m.nhom === "cung") {
    const i = CUNG.indexOf(m.ten);
    if (i >= 0) {
      out.truc = {
        doi: CUNG[(i + 6) % 12],
        tamHop: [CUNG[(i + 4) % 12], CUNG[(i + 8) % 12]],
      };
      tc.push(
        { nhan: "Cung đối", gia: out.truc.doi },
        { nhan: "Tam hợp", gia: out.truc.tamHop.join(", ") },
      );
    }
    if (m.khongLuan) tc.push({ nhan: "Trên Tinh Bàn", gia: "Không luận" });
    diCung.push(
      "Đọc một cung luôn đọc cùng cung đối diện và hai cung tam hợp: bốn cung này tạo thành một trục đời sống.",
    );
    diCung.push(
      "Cung có chính tinh sáng và gặp Lục cát thì nét của cung hiện rõ; gặp Lục sát hoặc Tuần, Triệt thì hiện chậm hơn, qua nhiều bước.",
    );
    luan.push(m.nghia);
    if (!m.khongLuan && out.truc)
      luan.push(
        `Khi đọc cung ${m.ten}, xem thêm cung ${out.truc.doi} (đối diện) và ${out.truc.tamHop.join(", ")} (tam hợp).`,
      );
  } else if (m.nhom === "tu-hoa") {
    tc.push({ nhan: "Theo", gia: "Can năm sinh, can đại vận, can năm xem" });
    diCung.push(
      "Tứ Hóa luôn gắn vào một sao cụ thể: đọc sao đó trước, rồi xem Hóa làm nét của sao thuận hơn (Lộc), chủ động hơn (Quyền), rõ ràng hơn (Khoa) hay vướng hơn (Kỵ).",
    );
    luan.push(m.nghia, HOA_Y[m.ten] ? `Nét chính: ${HOA_Y[m.ten]}.` : "");
  } else if (m.nhom === "trang-sinh") {
    luan.push(
      m.nghia,
      TRANG_SINH_Y[m.ten]
        ? `Ở cung nào thì mảng đời sống đó đang ở nhịp: ${TRANG_SINH_Y[m.ten]}.`
        : "",
    );
  } else {
    luan.push(m.nghia);
  }
  if (m.goi.length) tc.push({ nhan: "Còn gọi", gia: m.goi.join(", ") });
  out.luanGiai = luan.filter(Boolean);
  return out;
}

type NhaLS = {
  title: string;
  branch: string;
  major: string[];
  minor: string[];
  transformations?: string[];
  phase: string;
  body?: boolean;
  periodStart: number;
  periodEnd: number;
  activePeriod?: boolean;
  yearly?: boolean;
};
type LaSo = { houses: NhaLS[]; viewYear: number };

export type VoiLaSo = {
  co: boolean;
  viTri: string[];
  luan: string[];
  chi: number[];
};

/** Phần "với lá số đang xem": vị trí trên lá số và lời đọc riêng cho lá số đó. */
export function voiLaSo(
  m: MucTuDien,
  ls: LaSo | null,
  them: ThemLaSo | null,
  raw?: string,
): VoiLaSo {
  if (!ls || ls.houses?.length !== 12)
    return { co: false, viTri: [], luan: [], chi: [] };
  const viTri = yNghiaTrenLaSo(m, raw || m.ten, ls, them);
  const luan: string[] = [];
  const chi: number[] = [];
  if (
    m.nhom === "chinh-tinh" ||
    m.nhom === "phu-tinh" ||
    m.nhom === "thai-tue"
  ) {
    ls.houses.forEach((h, i) => {
      if (![...h.major, ...h.minor].some((x) => tenSao(x) === m.ten)) return;
      chi.push(i);
      if (KHONG_LUAN.has(h.title)) {
        luan.push(
          `${m.ten} nằm ở cung ${h.title}. Tinh Bàn không luận cung này nên không đọc thêm.`,
        );
        return;
      }
      const mang = Y_CUNG[h.title] ?? h.title.toLowerCase();
      if (m.nhom === "chinh-tinh") {
        const sang =
          (them?.cung[i]?.sang?.[m.ten] as DoSang | undefined) ??
          doSang(m.ten, i) ??
          undefined;
        const s = SAO_CHINH[m.ten];
        luan.push(
          `Ở lá số này, ${m.ten} đóng cung ${h.title}: những nét ${s ? s.tuKhoa.join(", ") : "của sao"} hiện ra chủ yếu qua chuyện ${mang}.`,
        );
        if (sang)
          luan.push(
            `Độ sáng ${TEN_DO_SANG[sang]}: ${DOC_DO_SANG[sang]}.${s ? ` Mặt dễ phát huy: ${s.sang}. Mặt nên để ý: ${s.toi}.` : ""}`,
          );
        for (const b of h.major.map(tenSao).filter((x) => x !== m.ten)) {
          const y = capSao(m.ten, b);
          if (y) luan.push(`Đồng cung với ${b}. ${y}`);
        }
      } else {
        luan.push(
          `Ở lá số này, ${m.ten} ở cung ${h.title}: ${PHU_Y[m.ten]?.y ?? cauDau(m.nghia).replace(/\.$/, "")}, thể hiện qua chuyện ${mang}.`,
        );
        const chinh = h.major.map(tenSao);
        if (chinh.length)
          luan.push(`Sao này tô thêm cho ${chinh.join(", ")} trong cùng cung.`);
        const cap = CAP_PHU[m.ten];
        if (cap && [...h.major, ...h.minor].some((x) => tenSao(x) === cap[0]))
          luan.push(cap[1]);
      }
      const ban = h.minor.map(tenSao);
      const cat = ban.filter((x) => LUC_CAT.includes(x) && x !== m.ten);
      const sat = ban.filter((x) => LUC_SAT.includes(x) && x !== m.ten);
      if (cat.length)
        luan.push(
          `Cùng cung có sao hỗ trợ ${cat.join(", ")}: thêm người giúp, nét sáng dễ hiện.`,
        );
      if (sat.length)
        luan.push(
          `Cùng cung có ${sat.join(", ")}: nhịp gấp hơn, nên chậm lại một nhịp ở chuyện ${mang}.`,
        );
      const hoa = (h.transformations ?? [])
        .filter((x) => tenSao(x) === m.ten)
        .map((x) => x.split(" · ")[1])
        .filter(Boolean);
      if (hoa.length)
        luan.push(
          `Sao mang ${hoa.join(", ")} từ năm sinh: ${hoa
            .map((x) => HOA_Y[x] ?? "")
            .filter(Boolean)
            .join("; ")}.`,
        );
      const t = them?.cung[i];
      if (t?.tuan || t?.triet)
        luan.push(
          `Cung gặp ${[t.tuan && "Tuần", t.triet && "Triệt"].filter(Boolean).join(" và ")}: nét của sao hiện chậm hoặc qua nhiều bước.`,
        );
      if (h.activePeriod)
        luan.push(
          `Năm ${ls.viewYear} đang đi đại vận ở chính cung này (${h.periodStart} đến ${h.periodEnd} tuổi âm), nên nét của sao rõ hơn trong chặng này.`,
        );
    });
  } else if (m.nhom === "cung") {
    const i = ls.houses.findIndex((h) => h.title === m.ten);
    if (i >= 0) {
      chi.push(i);
      const h = ls.houses[i];
      if (!m.khongLuan) {
        const chinh = h.major.map(tenSao);
        if (chinh.length)
          for (const s of chinh)
            luan.push(
              `${s}: ${cauDau(CHINH_Y[s] ?? "").replace(/Ở cung (này|nào), /, "")}`,
            );
        else
          luan.push(
            `Cung ${m.ten} vô chính diệu: đọc bằng cách mượn sao của cung đối diện (${ls.houses[(i + 6) % 12].title}: ${ls.houses[(i + 6) % 12].major.map(tenSao).join(", ") || "cũng vô chính diệu"}).`,
          );
        const cat = h.minor.map(tenSao).filter((x) => LUC_CAT.includes(x));
        const sat = h.minor.map(tenSao).filter((x) => LUC_SAT.includes(x));
        if (cat.length) luan.push(`Có sao hỗ trợ ${cat.join(", ")}.`);
        if (sat.length)
          luan.push(
            `Có sao cần để ý ${sat.join(", ")}: nên chậm lại một nhịp ở chuyện ${Y_CUNG[m.ten] ?? m.ten.toLowerCase()}.`,
          );
      }
    }
  }
  return { co: viTri.length > 0 || luan.length > 0, viTri, luan, chi };
}

/** Đề bài gửi AI (khi trang có AI thật): chỉ gửi tên sao và vị trí trên lá số, không gửi ngày giờ sinh, tên người. */
export function deBaiAi(m: MucTuDien, ct: ChiTiet, vl: VoiLaSo): string {
  const dong = [
    `Bạn là chuyên gia Tử Vi viết tiếng Việt. Hãy phân tích chi tiết mục "${m.ten}" (${NHOM_TU_DIEN[m.nhom]}).`,
    `Dữ liệu đã tính: ${ct.tinhChat.map((x) => `${x.nhan}: ${x.gia}`).join("; ")}.`,
    `Ý nghĩa gốc: ${m.nghia}`,
    vl.co
      ? `Trên lá số người dùng đang xem (không có ngày giờ sinh): ${[...vl.viTri, ...vl.luan].join(" ")}`
      : "Người dùng chưa mở lá số: chỉ phân tích chung.",
    "Viết 4 đoạn ngắn: bản chất, khi sáng và khi tối, khi đi cùng sao khác, gợi ý tự soi" +
      (vl.co ? ", và một đoạn riêng cho lá số đang xem." : "."),
    "Quy tắc: chỉ mô tả để tự soi; không chấm điểm, không xếp hạng tốt xấu; không đoán sức khỏe, bệnh tật, tiền bạc, đầu tư, con cái, chuyện cưới hỏi; không luận cung Tử Tức và Tật Ách. Không bịa sao không có trong dữ liệu.",
  ];
  return dong.join("\n");
}
