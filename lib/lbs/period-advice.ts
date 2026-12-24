import type { Result } from "./compute";
import { adviceChart, chartBase } from "./chart-details";
import { KHONG_LUAN, Y_CUNG } from "./dictionary/palaces";
import { themLaSo } from "./dictionary/la-so-them";
import { docNam } from "./dictionary/tieu-van";
import { THU, xemNgay } from "./calendar/ngay-tot";
import { yearCanChi } from "./calendar/calendar";
import { nenTheoCung, type Dong } from "./advice-rules";
export type Ky = {
  id: "hom-nay" | "tuan" | "thang" | "nam";
  ten: string;
  moTa: string;
  nen: Dong[];
  tranh: Dong[];
  chua?: string;
};

const mod = (n: number, m: number) => ((n % m) + m) % m;
const HANH_CAN = [
  "Mộc",
  "Mộc",
  "Hỏa",
  "Hỏa",
  "Thổ",
  "Thổ",
  "Kim",
  "Kim",
  "Thủy",
  "Thủy",
];
const VONG = ["Mộc", "Hỏa", "Thổ", "Kim", "Thủy"]; // Mộc sinh Hỏa sinh Thổ sinh Kim sinh Thủy sinh Mộc
const CAN = [
  "Giáp",
  "Ất",
  "Bính",
  "Đinh",
  "Mậu",
  "Kỷ",
  "Canh",
  "Tân",
  "Nhâm",
  "Quý",
];
const CHI = [
  "Tý",
  "Sửu",
  "Dần",
  "Mão",
  "Thìn",
  "Tỵ",
  "Ngọ",
  "Mùi",
  "Thân",
  "Dậu",
  "Tuất",
  "Hợi",
];
const rut = (n: number): number =>
  n <= 9
    ? n
    : rut(
        String(n)
          .split("")
          .reduce((s, c) => s + Number(c), 0),
      );

/** Năm và tháng cá nhân (Thần số): chủ đề nên và không nên, mô tả ngắn. */
const SO_KY: Record<number, { y: string; nen: string; tranh: string }> = {
  1: {
    y: "khởi đầu, tự đi bước đầu",
    nen: "khuyến khích người này thử việc mới, tự quyết",
    tranh: "kéo người này về nếp cũ",
  },
  2: {
    y: "hợp tác, kiên nhẫn",
    nen: "cùng làm, lắng nghe nhiều hơn",
    tranh: "thúc kết quả nhanh",
  },
  3: {
    y: "giao lưu, biểu đạt",
    nen: "rủ gặp gỡ, chia sẻ ý tưởng",
    tranh: "bắt làm một mình, im lặng",
  },
  4: {
    y: "xây nền, làm chắc",
    nen: "lập kế hoạch, chia việc rõ",
    tranh: "đổi kế hoạch liên tục",
  },
  5: {
    y: "thay đổi, đi lại",
    nen: "đón ý tưởng thay đổi, linh hoạt lịch",
    tranh: "bó buộc vào một khuôn",
  },
  6: {
    y: "gia đình, trách nhiệm",
    nen: "ghi nhận việc người này lo cho người khác",
    tranh: "đẩy thêm trách nhiệm không báo trước",
  },
  7: {
    y: "tĩnh, học sâu",
    nen: "cho thời gian riêng, trao đổi có chiều sâu",
    tranh: "kéo vào quá nhiều cuộc hẹn",
  },
  8: {
    y: "thành quả, tổ chức",
    nen: "nói về mục tiêu, vai trò rõ",
    tranh: "mập mờ chuyện trách nhiệm",
  },
  9: {
    y: "khép lại, buông bớt",
    nen: "cùng tổng kết, khép việc cũ",
    tranh: "ép mở việc lớn mới",
  },
};

/** Nên và không nên theo hôm nay, 7 ngày tới, tháng âm và năm âm đang đi. `hom`: ngày dương xem (mặc định hôm nay giờ VN). */
export function theoThoiGian(
  result: Result,
  hom: { y: number; m: number; d: number },
): Ky[] {
  const { lunar: L, solar } = result.dates;
  const yc = yearCanChi(L.year);
  const nguoi = {
    ten: "bạn",
    chiNam: yc.chiIdx,
    canNam: yc.canIdx,
    namAm: L.year,
  };
  const nhatChu = HANH_CAN[CAN.indexOf(result.dates.dayName.split(" ")[0])];
  const out: Ky[] = [];

  // Hôm nay.
  const n = xemNgay(hom.y, hom.m, hom.d, nguoi);
  const homNay: Ky = {
    id: "hom-nay",
    ten: "Hôm nay",
    moTa: `${THU[n.duong.thu]} ${n.duong.d}/${n.duong.m}, ngày ${n.canChiNgay}, âm ${n.am.d}/${n.am.m}`,
    nen: [],
    tranh: [],
  };
  const viNgay = `ngày ${n.hoangDao ? "Hoàng đạo" : "Hắc đạo"} (${n.than}), trực ${n.truc}`;
  if (n.viecHop.length)
    homNay.nen.push({
      text: `chọn hôm nay cho: ${n.viecHop.join(", ").toLowerCase()}`,
      vi: viNgay,
      nguon: "Ngày tốt",
    });
  // Ưu tiên giờ Hoàng đạo ban ngày (Mão đến Tuất) để dễ hẹn.
  const gioNgay = n.gioHoangDao.filter(
    (g) => CHI.indexOf(g.chi) >= 3 && CHI.indexOf(g.chi) <= 10,
  );
  const gioChon = gioNgay.length ? gioNgay : n.gioHoangDao;
  if (gioChon.length)
    homNay.nen.push({
      text: `hẹn trao đổi việc quan trọng vào giờ ${gioChon
        .slice(0, 2)
        .map((g) => `${g.chi} (${g.khung})`)
        .join(" hoặc ")}`,
      vi: "đây là giờ Hoàng đạo của ngày",
      nguon: "Ngày tốt",
    });
  homNay.nen.push({
    text: `ngồi trò chuyện quay về hướng ${n.huong.hyThan}`,
    vi: "hướng Hỷ thần của ngày",
    nguon: "Ngày tốt",
  });
  if (!n.hoangDao)
    homNay.tranh.push({
      text: "khởi việc lớn, chốt cam kết quan trọng hôm nay",
      vi: viNgay,
      nguon: "Ngày tốt",
    });
  if (n.ky.length)
    homNay.tranh.push({
      text: "ký kết, khai trương hay hẹn việc trọng đại hôm nay",
      vi: `ngày rơi vào ${n.ky.join(", ")}`,
      nguon: "Ngày tốt",
    });
  if (n.voiNguoi && /xung/.test(n.voiNguoi))
    homNay.tranh.push({
      text: "ép người này quyết định lớn hôm nay",
      vi: `ngày ${CHI[mod(CHI.indexOf(n.tuoiXung) + 6, 12)]} xung tuổi ${n.tuoiXung}`,
      nguon: "Ngày tốt",
    });
  if (nhatChu) {
    const canNgay = CAN.indexOf(n.canChiNgay.split(" ")[0]);
    const h = HANH_CAN[canNgay];
    const i = VONG.indexOf(h);
    const j = VONG.indexOf(nhatChu);
    const vi = `can ngày ${CAN[canNgay]} (${h}) so với Nhật chủ hành ${nhatChu}`;
    if (i >= 0 && j >= 0) {
      if ((i + 1) % 5 === j)
        homNay.nen.push({
          text: "mở lời nhờ việc, xin ý kiến người này",
          vi: `${vi}: ngày sinh cho Nhật chủ`,
          nguon: "Tứ Trụ",
        });
      else if ((i + 2) % 5 === j)
        homNay.tranh.push({
          text: "dồn nhiều việc gấp lên người này",
          vi: `${vi}: ngày khắc Nhật chủ`,
          nguon: "Tứ Trụ",
        });
      else if (i === j)
        homNay.nen.push({
          text: "làm cùng nhau việc người này giỏi",
          vi: `${vi}: cùng hành`,
          nguon: "Tứ Trụ",
        });
    }
  }
  out.push(homNay);

  // Bảy ngày tới.
  const tuan: Ky = {
    id: "tuan",
    ten: "Tuần này",
    moTa: "7 ngày tính từ hôm nay",
    nen: [],
    tranh: [],
  };
  const goc = Date.UTC(hom.y, hom.m - 1, hom.d);
  const bay = Array.from({ length: 7 }, (_, k) => {
    const t = new Date(goc + k * 86400000);
    return xemNgay(
      t.getUTCFullYear(),
      t.getUTCMonth() + 1,
      t.getUTCDate(),
      nguoi,
    );
  });
  const tenNgay = (x: (typeof bay)[number]) =>
    `${THU[x.duong.thu]} ${x.duong.d}/${x.duong.m}`;
  const tot = bay
    .filter(
      (x) =>
        x.hoangDao && !x.ky.length && !(x.voiNguoi && /xung/.test(x.voiNguoi)),
    )
    .slice(0, 3);
  if (tot.length)
    tuan.nen.push({
      text: `chọn ${tot.map(tenNgay).join(", ")} cho buổi trao đổi, việc quan trọng`,
      vi: "các ngày Hoàng đạo, không kỵ, không xung tuổi",
      nguon: "Ngày tốt",
    });
  const tranhNgay = bay.filter(
    (x) => x.ky.length || (x.voiNguoi && /xung/.test(x.voiNguoi)),
  );
  if (tranhNgay.length)
    tuan.tranh.push({
      text: `hẹn việc lớn vào ${tranhNgay.map(tenNgay).join(", ")}`,
      vi: tranhNgay
        .map(
          (x) =>
            `${tenNgay(x)}: ${[...x.ky, x.voiNguoi && /xung/.test(x.voiNguoi) ? "xung tuổi" : ""].filter(Boolean).join(", ")}`,
        )
        .join("; "),
      nguon: "Ngày tốt",
    });
  if (!tuan.nen.length && !tuan.tranh.length)
    tuan.chua = "Tuần này không có ngày nào nổi bật theo Ngày tốt.";
  out.push(tuan);

  // Tháng âm và năm âm: cần lá số Tử Vi.
  const tv = adviceChart(result);
  const namCaNhan = rut(rut(solar.day) + rut(solar.month) + rut(hom.y));
  const thang: Ky = {
    id: "thang",
    ten: "Tháng này",
    moTa: `tháng ${n.am.m} âm lịch${n.am.nhuan ? " nhuận" : ""}, ${n.canChiThang}`,
    nen: [],
    tranh: [],
  };
  const nam: Ky = {
    id: "nam",
    ten: "Năm nay",
    moTa: `năm ${n.canChiNam}`,
    nen: [],
    tranh: [],
  };
  if (tv && L.year <= n.am.y) {
    const nen = chartBase(result);
    if (nen) {
      const them = themLaSo(nen, n.am.y);
      const o = them.cung.find((c) => c.thang === n.am.m);
      const cungThang = o ? tv.houses[o.chi].title : null;
      if (cungThang && !KHONG_LUAN.includes(cungThang)) {
        const nk = nenTheoCung(tv, [cungThang]);
        const vi = `nguyệt hạn tháng ${n.am.m} ở cung ${cungThang} (${Y_CUNG[cungThang] ?? ""})`;
        thang.nen.push(...nk.nen.map((x) => ({ ...x, vi: `${vi}; ${x.vi}` })));
        thang.tranh.push(
          ...nk.tranh.map((x) => ({ ...x, vi: `${vi}; ${x.vi}` })),
        );
      } else if (cungThang)
        thang.chua = `Nguyệt hạn tháng này ở cung ${cungThang}, cung không luận.`;
      const nv = docNam(nen, n.am.y, L.year);
      for (const h of nv.hoa) {
        if (!h.cung || KHONG_LUAN.includes(h.cung)) continue;
        const y = Y_CUNG[h.cung] ?? h.cung.toLowerCase();
        const vi = `${h.hoa} năm ${nv.canChi} (${h.sao}) vào cung ${h.cung}`;
        if (h.hoa === "Hóa Lộc")
          nam.nen.push({
            text: `mở chuyện về ${y}, năm nay mảng này thuận`,
            vi,
            nguon: "Tử Vi",
          });
        if (h.hoa === "Hóa Khoa")
          nam.nen.push({
            text: `cùng học thêm, làm bài bản ở mảng ${y}`,
            vi,
            nguon: "Tử Vi",
          });
        if (h.hoa === "Hóa Kỵ")
          nam.tranh.push({
            text: `thúc ép chuyện ${y} trong năm nay`,
            vi,
            nguon: "Tử Vi",
          });
      }
      if (!KHONG_LUAN.includes(nv.tieuHan)) {
        const nk = nenTheoCung(tv, [nv.tieuHan]);
        const vi = `tiểu hạn tuổi ${nv.tuoi} ở cung ${nv.tieuHan}`;
        nam.nen.push(
          ...nk.nen.slice(0, 2).map((x) => ({ ...x, vi: `${vi}; ${x.vi}` })),
        );
        nam.tranh.push(
          ...nk.tranh.slice(0, 2).map((x) => ({ ...x, vi: `${vi}; ${x.vi}` })),
        );
      }
    }
  } else {
    thang.chua = "Cần giờ sinh để lập lá số Tử Vi và tính nguyệt hạn.";
    nam.chua =
      "Cần giờ sinh để lập lá số Tử Vi và tính tiểu hạn, Tứ Hóa của năm.";
  }
  if (namCaNhan && SO_KY[namCaNhan]) {
    const thangCaNhan = rut(namCaNhan + hom.m);
    const a = SO_KY[namCaNhan];
    nam.nen.push({
      text: a.nen,
      vi: `năm cá nhân ${namCaNhan} (${a.y})`,
      nguon: "Thần số",
    });
    nam.tranh.push({
      text: a.tranh,
      vi: `năm cá nhân ${namCaNhan}`,
      nguon: "Thần số",
    });
    const b = SO_KY[thangCaNhan];
    if (b) {
      thang.nen.push({
        text: b.nen,
        vi: `tháng cá nhân ${thangCaNhan} (${b.y}), tháng ${hom.m} dương`,
        nguon: "Thần số",
      });
      thang.tranh.push({
        text: b.tranh,
        vi: `tháng cá nhân ${thangCaNhan}`,
        nguon: "Thần số",
      });
    }
  }
  out.push(thang, nam);
  return out;
}

/** Ngày hôm nay theo giờ Việt Nam. */
export function homNayVn(now = new Date()) {
  const t = new Date(now.getTime() + 7 * 3600000);
  return { y: t.getUTCFullYear(), m: t.getUTCMonth() + 1, d: t.getUTCDate() };
}
