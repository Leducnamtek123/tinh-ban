import { CHINH_Y, HOA_Y, PHU_Y, TRANG_SINH_Y } from "./doc-cung-text";
import { THUAT_NGU } from "./glossary-text";
import { THUAT_NGU_TU_VI } from "./tu-vi-text";
import { THAP_THAN, HANH } from "./others-text";
import { PLANET_INFO, HOUSES, SIGN_VI, SIGN_RULER } from "./chiem-tinh-doc";
import { TEN_DO_SANG, CHI, type ThemLaSo } from "./la-so-them";
import { Y_CUNG } from "./palaces";

export type HeTuDien = "tu-vi" | "dong" | "tay" | "chung";
export const NHOM_TU_DIEN = {
  cung: "Cung Tử Vi",
  "chinh-tinh": "Chính tinh",
  "phu-tinh": "Phụ tinh",
  "thai-tue": "Vòng Thái Tuế",
  "tu-hoa": "Tứ Hóa",
  "do-sang": "Độ sáng",
  "trang-sinh": "Vòng Tràng sinh",
  "ky-hieu": "Ký hiệu trên lá số",
  "thuat-ngu": "Thuật ngữ",
  "thap-than": "Thập thần (Tứ Trụ)",
  "ngu-hanh": "Ngũ hành",
  "hanh-tinh": "Hành tinh (Chiêm tinh)",
  "cung-hoang-dao": "Cung hoàng đạo",
  nha: "Nhà (Chiêm tinh)",
} as const;
export type NhomTuDien = keyof typeof NHOM_TU_DIEN;

export type MucTuDien = {
  id: string;
  ten: string;
  /** Tên khác hoặc chữ viết tắt trên lá số. */
  goi: string[];
  nhom: NhomTuDien;
  he: HeTuDien;
  nghia: string;
  /** Không luận trên Tinh Bàn (Tử Tức, Tật Ách). */
  khongLuan?: boolean;
};

const CUNG_NGHIA: Record<string, string> = {
  Mệnh: "Cung gốc, nói về khí chất, cách bạn nghĩ và hành động. Mọi cung khác được đọc trong quan hệ với cung Mệnh.",
  "Phụ Mẫu":
    "Người dìu dắt, cha mẹ và cấp trên, cách bạn học từ người đi trước, giấy tờ và nề nếp.",
  "Phúc Đức":
    "Đời sống tinh thần, điều làm bạn yên lòng, nếp nghĩ thừa hưởng từ gia đình.",
  "Điền Trạch": "Chỗ ở, nhà cửa, cách bạn giữ và chăm không gian sống.",
  "Quan Lộc":
    "Công việc, nghề nghiệp, cách bạn làm việc và điều bạn muốn làm nên.",
  "Nô Bộc": "Bạn bè, đồng nghiệp, người cùng nhóm và cách bạn làm việc với họ.",
  "Thiên Di":
    "Ra ngoài xã hội, đi xa, môi trường mới, cách người ngoài nhìn thấy bạn.",
  "Tật Ách":
    "Theo sách xưa là cung sức khỏe. Tinh Bàn không luận cung này, vì không đoán sức khỏe.",
  "Tài Bạch":
    "Thói quen kiếm, giữ và tiêu tiền; cách bạn nghĩ về nguồn lực. Không đưa lời khuyên đầu tư.",
  "Tử Tức":
    "Theo sách xưa là cung con cái. Tinh Bàn không luận cung này, vì không đoán chuyện con cái.",
  "Phu Thê":
    "Người đồng hành gắn bó một đối một và cách hai người cùng sống, cùng làm. Không đoán chuyện cưới hỏi.",
  "Huynh Đệ":
    "Anh chị em, người ngang hàng thân thiết và cách bạn hợp tác với họ.",
};
const KHONG_LUAN = new Set(["Tật Ách", "Tử Tức"]);

const DO_SANG_NGHIA: Record<string, string> = {
  M: "Miếu: sao ở chỗ hợp nhất, nét của sao hiện rõ và trọn.",
  V: "Vượng: sao mạnh, nét hiện rõ.",
  Đ: "Đắc: sao ở chỗ khá hợp, nét hiện vừa phải.",
  B: "Bình: sao ở chỗ trung tính, nét tùy các sao đi cùng.",
  H: "Hãm: sao ở chỗ chưa hợp, nét của sao hiện ngược hoặc phải qua nhiều bước mới thấy. Không có nghĩa là xấu.",
};

const KY_HIEU: [string, string[], string][] = [
  [
    "Tuần",
    ["Tuần Trung Không"],
    "Dấu theo năm sinh đặt trên hai cung kề nhau. Nét của cung hiện chậm hơn, hay đến sau tuổi 30.",
  ],
  [
    "Triệt",
    ["Triệt Lộ Không"],
    "Dấu theo năm sinh đặt trên hai cung kề nhau. Nét của cung qua nhiều bước, hay rõ ở nửa đầu đời rồi nhẹ dần.",
  ],
  [
    "Thân",
    ["Thân cư", "cung Thân"],
    "Cung an Thân, nói về điều bạn hướng tới khi trưởng thành. Đọc cùng cung Mệnh.",
  ],
  [
    "Vô chính diệu",
    ["VCD"],
    "Cung không có chính tinh, đọc bằng cách mượn sao của cung đối diện. Không có nghĩa là xấu.",
  ],
  [
    "Đại vận",
    ["ĐV"],
    "Chặng 10 năm (tính theo tuổi âm), mỗi chặng đi qua một cung. Số ĐV trên ô là khoảng tuổi của chặng.",
  ],
  [
    "Sao lưu đại vận",
    ["ĐV."],
    "Sao an theo can chi của đại vận đang đi, ghi trước bằng ĐV. trên ô cung. Đọc như nhịp riêng của chặng 10 năm.",
  ],
  [
    "Sao lưu niên",
    ["L.", "Lưu niên"],
    "Sao an theo năm đang xem, ghi trước bằng L. trên ô cung. Đọc như nhịp riêng của năm đó.",
  ],
  [
    "Tiểu hạn",
    ["TH"],
    "Cung ứng với năm đang xem theo tuổi; chữ Năm … ở chân cung là năm có tiểu hạn tại cung này.",
  ],
  [
    "Nguyệt hạn",
    ["th."],
    "Tháng âm của năm xem rơi vào cung này, ghi ở chân cung dạng th.6 (tháng 6 âm).",
  ],
  [
    "Lưu niên làm Mệnh",
    ["LN."],
    "Tên cung khi lấy cung Thái Tuế của năm xem làm Mệnh, ghi ở chân cung dạng LN. …",
  ],
  [
    "Can chi của cung",
    ["Can chi"],
    "Thiên can và địa chi của ô cung. Can dùng để tính Tứ Hóa của đại vận đi qua cung.",
  ],
];

let _ds: MucTuDien[] | null = null;
const bo = (x: string) =>
  x
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/đ/gi, "d")
    .toLowerCase()
    .trim();
const id = (he: string, ten: string) =>
  `${he}:${ten.normalize("NFC").toLowerCase()}`;
const cauDau = (s: string) => (s.match(/^.*?[.!?](\s|$)/)?.[0] ?? s).trim();

/** Toàn bộ mục từ, dựng một lần. */
export function tuDien(): MucTuDien[] {
  if (_ds) return _ds;
  const out: MucTuDien[] = [];
  const them = (m: Omit<MucTuDien, "id" | "goi"> & { goi?: string[] }) =>
    out.push({ ...m, goi: m.goi ?? [], id: id(m.he, m.ten) });
  for (const [ten, nghia] of Object.entries(CUNG_NGHIA))
    them({
      ten,
      nhom: "cung",
      he: "tu-vi",
      nghia,
      khongLuan: KHONG_LUAN.has(ten),
      goi: [`Cung ${ten}`],
    });
  for (const [ten, y] of Object.entries(CHINH_Y))
    them({
      ten,
      nhom: "chinh-tinh",
      he: "tu-vi",
      nghia: y.replace(/Ở cung này, /, "Ở cung nào, "),
    });
  for (const [ten, p] of Object.entries(PHU_Y))
    them({
      ten,
      nhom: p.nhom === "thai-tue" ? "thai-tue" : "phu-tinh",
      he: "tu-vi",
      nghia: `${p.nhom === "ho-tro" ? "Sao hỗ trợ" : p.nhom === "de-y" ? "Sao cần để ý" : p.nhom === "thai-tue" ? "Sao vòng Thái Tuế" : "Phụ tinh"}: ${p.y}.`,
    });
  for (const [ten, y] of Object.entries(HOA_Y))
    them({
      ten,
      nhom: "tu-hoa",
      he: "tu-vi",
      nghia: `Một trong bốn Tứ Hóa theo can năm sinh, gắn vào một sao: ${y}.`,
      goi: [ten.replace("Hóa ", "")],
    });
  for (const [k, ten] of Object.entries(TEN_DO_SANG))
    them({
      ten,
      nhom: "do-sang",
      he: "tu-vi",
      nghia: DO_SANG_NGHIA[k],
      goi: [k, `(${k})`],
    });
  for (const [ten, y] of Object.entries(TRANG_SINH_Y))
    them({
      ten,
      nhom: "trang-sinh",
      he: "tu-vi",
      nghia: `Giai đoạn của vòng Tràng sinh: ${y}.`,
    });
  for (const [ten, goi, nghia] of KY_HIEU)
    them({ ten, nhom: "ky-hieu", he: "tu-vi", nghia, goi });
  for (const [ten, nghia] of THUAT_NGU_TU_VI)
    if (!out.some((m) => m.ten === ten))
      them({ ten, nhom: "thuat-ngu", he: "tu-vi", nghia });
  for (const [slug, ds] of Object.entries(THUAT_NGU))
    for (const [ten, nghia] of ds)
      if (!out.some((m) => bo(m.ten) === bo(ten)))
        them({
          ten,
          nhom: "thuat-ngu",
          he:
            slug === "chiem-tinh" ||
            slug === "than-so" ||
            slug === "tarot" ||
            slug === "nhip"
              ? "tay"
              : "dong",
          nghia,
        });
  for (const [ten, t] of Object.entries(THAP_THAN))
    them({ ten, nhom: "thap-than", he: "dong", nghia: `${t.nhom}: ${t.y}.` });
  for (const h of Object.values(HANH))
    them({
      ten: h.ten,
      nhom: "ngu-hanh",
      he: "dong",
      nghia: `Hành ${h.ten}: ${h.tinh}. Mạnh ở: ${h.manh.toLowerCase()}. Cần để ý: ${h.tiet.toLowerCase()}.`,
      goi: [`Hành ${h.ten}`],
    });
  for (const p of PLANET_INFO)
    them({
      ten: p.ten,
      nhom: "hanh-tinh",
      he: "tay",
      nghia: `${p.noi}. Phương Đông gọi là ${p.dong}; đọc chéo với ${p.tuVi} của Tử Vi.`,
    });
  SIGN_VI.forEach((ten, i) => {
    const r = SIGN_RULER[i];
    if (r)
      them({
        ten,
        nhom: "cung-hoang-dao",
        he: "tay",
        nghia: `Cung hoàng đạo thứ ${i + 1}, tính ${r.tinh.toLowerCase()}: ${r.y}.`,
      });
  });
  for (const h of HOUSES)
    them({
      ten: h.ten,
      nhom: "nha",
      he: "tay",
      nghia: `${h.noi}. Gần với ${h.cung} của Tử Vi.`,
      goi: [`Nhà ${h.n}`],
    });
  _ds = out;
  return out;
}

/** Tách nhãn trên ô lá số thành thuật ngữ gốc và tiền tố (L., ĐV.). */
export function chuanNhan(raw: string): {
  goc: string;
  tien: "" | "L." | "ĐV.";
} {
  let s = raw.replace(/\s+/g, " ").trim();
  let tien: "" | "L." | "ĐV." = "";
  if (/^L\.\s*/.test(s)) {
    tien = "L.";
    s = s.replace(/^L\.\s*/, "");
  } else if (/^ĐV\.\s*/.test(s)) {
    tien = "ĐV.";
    s = s.replace(/^ĐV\.\s*/, "");
  }
  const hoa = s.match(/Hóa (Lộc|Quyền|Khoa|Kỵ)/);
  if (hoa) return { goc: hoa[0], tien };
  s = s
    .replace(/\s*\((M|V|Đ|B|H)\)\s*$/, "")
    .replace(/\s*·.*$/, "")
    .trim();
  // "L. Hóa Quyền (Thiên Cơ)" → Hóa Quyền
  s = s.replace(/\s*\(.*\)\s*$/, "").trim();
  return { goc: s, tien };
}

/** Tìm mục từ theo chữ nhấn được; ưu tiên hệ đang xem. */
export function timMuc(raw: string, he: HeTuDien = "tu-vi"): MucTuDien | null {
  const { goc } = chuanNhan(raw);
  if (!goc) return null;
  const k = bo(goc);
  const ds = tuDien();
  const khop = ds.filter(
    (m) => bo(m.ten) === k || m.goi.some((g) => bo(g) === k),
  );
  if (!khop.length) {
    if (/^dv\s*\d/.test(k)) return ds.find((m) => m.ten === "Đại vận") ?? null;
    if (/^nam\s/.test(k) && /th\./.test(raw))
      return ds.find((m) => m.ten === "Tiểu hạn") ?? null;
    if (/^ln\./.test(bo(raw)))
      return ds.find((m) => m.ten === "Lưu niên làm Mệnh") ?? null;
    const cc = goc.split(" ");
    if (cc.length === 2 && CHI.includes(cc[1]))
      return ds.find((m) => m.ten === "Can chi của cung") ?? null;
    return null;
  }
  return (
    khop.find((m) => m.he === he && m.ten === goc) ??
    khop.find((m) => m.he === he) ??
    khop[0]
  );
}

/** Tìm trong từ điển (không phân biệt dấu). */
export function timTrongTuDien(
  q: string,
  nhom?: NhomTuDien | "tat-ca",
): MucTuDien[] {
  const k = bo(q);
  return tuDien().filter(
    (m) =>
      (!nhom || nhom === "tat-ca" || m.nhom === nhom) &&
      (!k || bo(`${m.ten} ${m.goi.join(" ")} ${m.nghia}`).includes(k)),
  );
}

/* ---------------- Ý nghĩa trên lá số Tử Vi đang xem ---------------- */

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

const tenSao = (s: string) => s.replace(/\s*[·(].*$/, "").trim();
const coSao = (h: NhaLS, sao: string) =>
  [...h.major, ...h.minor].some((x) => tenSao(x) === sao);
const nhaTheoChi = (ls: LaSo, chi: number) => ls.houses[chi];

/** Các dòng "trên lá số này" cho một mục từ; mảng rỗng khi mục không ứng với lá số. */
export function yNghiaTrenLaSo(
  m: MucTuDien,
  raw: string,
  ls: LaSo | null,
  them: ThemLaSo | null,
): string[] {
  if (!ls || ls.houses?.length !== 12) return [];
  const { tien } = chuanNhan(raw);
  const out: string[] = [];
  const moTaCung = (h: NhaLS, chi: number) => {
    const sang = them?.cung[chi]?.sang ?? {};
    const chinh = h.major.length
      ? h.major
          .map((s) => `${s}${sang[s] ? ` (${TEN_DO_SANG[sang[s]]})` : ""}`)
          .join(", ")
      : "Vô chính diệu";
    return chinh;
  };
  if (m.nhom === "cung") {
    const chi = ls.houses.findIndex((h) => h.title === m.ten);
    if (chi < 0) return [];
    const h = ls.houses[chi];
    if (m.khongLuan)
      return [
        `Trên lá số này cung ${m.ten} ở ${h.branch}. Tinh Bàn không luận cung này.`,
      ];
    out.push(
      `Cung ${m.ten} ở ${h.branch}${h.body ? ", cũng là cung an Thân" : ""}. Chính tinh: ${moTaCung(h, chi)}.`,
    );
    if (h.minor.length) out.push(`Phụ tinh trong cung: ${h.minor.join(", ")}.`);
    if (h.transformations?.length)
      out.push(`Tứ Hóa năm sinh ở cung này: ${h.transformations.join(", ")}.`);
    out.push(
      `Đại vận đi qua cung này từ ${h.periodStart} đến ${h.periodEnd} tuổi âm${h.activePeriod ? ", là chặng đang đi" : ""}. Vòng Tràng sinh: ${h.phase}.`,
    );
    const t = them?.cung[chi];
    if (t?.tuan || t?.triet)
      out.push(
        `Cung gặp ${[t.tuan && "Tuần", t.triet && "Triệt"].filter(Boolean).join(" và ")}, nên nét của cung hiện chậm hoặc qua nhiều bước.`,
      );
    if (t)
      out.push(
        `Năm ${ls.viewYear}, cung này là cung ${t.tenLn} khi lấy lưu niên làm Mệnh${t.tenDv ? `, và là cung ${t.tenDv} của đại vận đang đi` : ""}.`,
      );
    return out;
  }
  if (
    m.nhom === "chinh-tinh" ||
    m.nhom === "phu-tinh" ||
    m.nhom === "thai-tue"
  ) {
    if (tien && them) {
      const noi = them.cung
        .map((c, chi) => ({ c, chi }))
        .filter(({ c }) =>
          (tien === "L." ? c.luu : c.dv).some(
            (x) => tenSao(chuanNhan(x).goc) === m.ten,
          ),
        );
      for (const { chi } of noi)
        out.push(
          `${tien === "L." ? `Sao lưu năm ${ls.viewYear}` : "Sao lưu của đại vận đang đi"}: ${m.ten} rơi vào cung ${nhaTheoChi(ls, chi).title} (${CHI[chi]}). Đọc như nhịp riêng của ${tien === "L." ? "năm" : "chặng 10 năm"} ở mảng ${nhaTheoChi(ls, chi).title}.`,
        );
    }
    ls.houses.forEach((h, chi) => {
      if (!coSao(h, m.ten)) return;
      const ban = [...h.major, ...h.minor]
        .map(tenSao)
        .filter((x) => x !== m.ten);
      const sang = them?.cung[chi]?.sang?.[m.ten];
      const hoa = (h.transformations ?? [])
        .filter((x) => tenSao(x) === m.ten)
        .map((x) => x.split(" · ")[1])
        .filter(Boolean);
      const kl = KHONG_LUAN.has(h.title);
      out.push(
        `Gốc lá số: ${m.ten} ở cung ${h.title} (${h.branch})${sang ? `, độ sáng ${TEN_DO_SANG[sang]}` : ""}${hoa.length ? `, mang ${hoa.join(", ")}` : ""}.` +
          (kl
            ? " Tinh Bàn không luận cung này."
            : ban.length
              ? ` Đi cùng: ${ban.slice(0, 6).join(", ")}.`
              : ""),
      );
      if (!kl && m.nhom === "chinh-tinh")
        out.push(
          `Đọc ở cung ${h.title}: ${cauDau(CHINH_Y[m.ten] ?? "").replace(/\.$/, "")}, thể hiện qua chuyện ${Y_CUNG[h.title] ?? h.title.toLowerCase()}.`,
        );
    });
    return out;
  }
  if (m.nhom === "tu-hoa") {
    ls.houses.forEach((h) => {
      for (const x of h.transformations ?? [])
        if (x.endsWith(m.ten))
          out.push(
            `Năm sinh: ${x.split(" · ")[0]} mang ${m.ten}, ở cung ${h.title}${KHONG_LUAN.has(h.title) ? " (cung không luận)" : ""}.`,
          );
    });
    if (them && tien)
      them.cung.forEach((c, chi) =>
        (tien === "L." ? c.luu : c.dv).forEach(
          (x) =>
            chuanNhan(x).goc === m.ten &&
            out.push(
              `${tien === "L." ? "Lưu niên" : "Đại vận"}: ${x} ở cung ${nhaTheoChi(ls, chi).title}.`,
            ),
        ),
      );
    return out;
  }
  if (m.nhom === "do-sang" && them) {
    const k = Object.entries(TEN_DO_SANG).find(([, v]) => v === m.ten)?.[0];
    const ds: string[] = [];
    them.cung.forEach((c, chi) =>
      Object.entries(c.sang).forEach(
        ([s, d]) => d === k && ds.push(`${s} ở ${nhaTheoChi(ls, chi).title}`),
      ),
    );
    if (ds.length)
      out.push(`Trên lá số này, sao ${m.ten.toLowerCase()}: ${ds.join("; ")}.`);
    return out;
  }
  if (m.nhom === "trang-sinh") {
    ls.houses.forEach(
      (h) =>
        h.phase === m.ten &&
        out.push(
          `${m.ten} ở cung ${h.title}${KHONG_LUAN.has(h.title) ? " (cung không luận)" : ""}: ${TRANG_SINH_Y[m.ten]} ở mảng này.`,
        ),
    );
    return out;
  }
  if (m.nhom === "ky-hieu" && them) {
    if (m.ten === "Tuần" || m.ten === "Triệt") {
      const ds = them.cung
        .map((c, chi) =>
          (m.ten === "Tuần" ? c.tuan : c.triet)
            ? nhaTheoChi(ls, chi).title
            : "",
        )
        .filter(Boolean);
      if (ds.length)
        out.push(`${m.ten} nằm ở cung ${ds.join(" và ")} trên lá số này.`);
    } else if (m.ten === "Đại vận" || m.ten === "Sao lưu đại vận") {
      const h = ls.houses.find((x) => x.activePeriod);
      if (h)
        out.push(
          `Năm ${ls.viewYear} đang đi đại vận ở cung ${h.title}, ${h.periodStart} đến ${h.periodEnd} tuổi âm.`,
        );
    } else if (
      m.ten === "Tiểu hạn" ||
      m.ten === "Sao lưu niên" ||
      m.ten === "Lưu niên làm Mệnh"
    ) {
      const h = ls.houses.find((x) => x.yearly);
      if (h) out.push(`Năm ${ls.viewYear}, tiểu hạn ở cung ${h.title}.`);
    } else if (m.ten === "Thân") {
      const h = ls.houses.find((x) => x.body);
      if (h) out.push(`Lá số này an Thân ở cung ${h.title}.`);
    } else if (m.ten === "Vô chính diệu") {
      const ds = ls.houses.filter((h) => !h.major.length).map((h) => h.title);
      if (ds.length)
        out.push(`Cung vô chính diệu trên lá số này: ${ds.join(", ")}.`);
    }
    return out;
  }
  return out;
}
