import { z } from "zod";
export type VaiLq = "PARENT" | "SIBLING" | "SPOUSE" | "CHILD";
export const VAI_LQ: Record<
  VaiLq,
  { ten: string; cung: string[]; ghi?: string }
> = {
  PARENT: {
    ten: "Cha mẹ",
    cung: ["Phụ Mẫu", "Mệnh", "Phúc Đức", "Điền Trạch"],
  },
  SIBLING: {
    ten: "Anh, chị, em",
    cung: ["Huynh Đệ", "Mệnh", "Tài Bạch", "Nô Bộc"],
  },
  SPOUSE: {
    ten: "Vợ, chồng",
    cung: ["Phu Thê", "Mệnh", "Quan Lộc", "Tài Bạch"],
  },
  CHILD: {
    ten: "Con",
    cung: ["Mệnh"],
    ghi: "Tinh Bàn không luận cung Tử Tức; phần này so cung Mệnh của con với cung Mệnh của bạn.",
  },
};
export const THU_TU_VAI: VaiLq[] = ["PARENT", "SIBLING", "SPOUSE", "CHILD"];

export type GiaiDoan = {
  from_age: number;
  to_age: number | null;
  is_current: boolean;
};
export type NguoiLq = {
  rel_id: string;
  role: VaiLq;
  label: string;
  profile_token: string;
  cohabitation_periods: GiaiDoan[];
  primary_palace_link: string;
};

export function timelineJson(primaryId: string, ds: NguoiLq[]) {
  return {
    related_profiles_timeline: {
      primary_profile_token: primaryId,
      privacy_scope: "b2c_reflective_only",
      b2b_allowed: false,
      max_weight_l1: 0.0,
      related_profiles: ds.map((x) => ({
        rel_id: x.rel_id,
        role: x.role,
        label: x.label,
        profile_token: x.profile_token,
        cohabitation_periods: x.cohabitation_periods,
        primary_palace_link: x.primary_palace_link,
      })),
    },
  };
}

/* ---------- Giai đoạn và mức ảnh hưởng ---------- */

export const MUC = [
  "Chưa kích hoạt",
  "Thấp",
  "Trung bình",
  "Cao",
  "Rất cao",
] as const;
export type Muc = (typeof MUC)[number];
export type GiaiDoanDoi = {
  id: "nho" | "lap-gia-dinh" | "co-con";
  ten: string;
  tu: number | null;
  den: number | null;
};

/** Ba giai đoạn đời theo đặc tả: tuổi nhỏ (0–22), sau khi lập gia đình, sau khi có con (theo tuổi bắt đầu sống chung đã ghi). */
export function giaiDoanDoi(ds: NguoiLq[], tuoiNay: number): GiaiDoanDoi[] {
  const minTu = (vai: VaiLq) => {
    const t = ds
      .filter((x) => x.role === vai)
      .flatMap((x) => x.cohabitation_periods.map((g) => g.from_age));
    return t.length ? Math.min(...t) : null;
  };
  const vo = minTu("SPOUSE"),
    con = minTu("CHILD");
  return [
    { id: "nho", ten: "Tuổi nhỏ (0–22)", tu: 0, den: Math.min(22, tuoiNay) },
    {
      id: "lap-gia-dinh",
      ten:
        vo === null
          ? "Sau khi lập gia đình (chưa ghi)"
          : `Sau khi lập gia đình (từ ${vo} tuổi)`,
      tu: vo !== null && vo <= tuoiNay ? vo : null,
      den: vo !== null ? tuoiNay : null,
    },
    {
      id: "co-con",
      ten:
        con === null
          ? "Sau khi có con (chưa ghi)"
          : `Sau khi có con (từ ${con} tuổi)`,
      tu: con !== null && con <= tuoiNay ? con : null,
      den: con !== null ? tuoiNay : null,
    },
  ];
}

/** Mức gốc theo vai và giai đoạn (chỉ số trong MUC). */
const GOC: Record<VaiLq, Record<GiaiDoanDoi["id"], number>> = {
  PARENT: { nho: 4, "lap-gia-dinh": 2, "co-con": 1 },
  SIBLING: { nho: 3, "lap-gia-dinh": 1, "co-con": 1 },
  SPOUSE: { nho: 0, "lap-gia-dinh": 4, "co-con": 3 },
  CHILD: { nho: 0, "lap-gia-dinh": 0, "co-con": 3 },
};

/** Số năm sống chung trong một khoảng tuổi. */
export function namChung(
  g: GiaiDoan[],
  tu: number,
  den: number,
  tuoiNay: number,
): number {
  let n = 0;
  for (const x of g) {
    const a = Math.max(tu, x.from_age);
    const b = Math.min(den, x.is_current ? tuoiNay : (x.to_age ?? x.from_age));
    if (b >= a) n += b - a + 1;
  }
  return n;
}

/** Mức ảnh hưởng (chữ) của một người ở một giai đoạn: vai cho mức gốc; không sống chung trong giai đoạn thì hạ một bậc. */
export function mucAnhHuong(x: NguoiLq, gd: GiaiDoanDoi, tuoiNay: number): Muc {
  const goc = GOC[x.role][gd.id];
  if (goc === 0 || gd.tu === null || gd.den === null || gd.tu > tuoiNay)
    return "Chưa kích hoạt";
  const chung = namChung(x.cohabitation_periods, gd.tu, gd.den, tuoiNay);
  return MUC[Math.max(1, chung > 0 ? goc : goc - 1)];
}

/** Số người sống chung ở từng tuổi, để vẽ đỉnh chồng lấp trên dòng thời gian. */
export function chongLap(ds: NguoiLq[], tuoiNay: number): number[] {
  return Array.from(
    { length: tuoiNay + 1 },
    (_, t) =>
      ds.filter((x) =>
        x.cohabitation_periods.some(
          (g) =>
            t >= g.from_age &&
            t <= (g.is_current ? tuoiNay : (g.to_age ?? g.from_age)),
        ),
      ).length,
  );
}

/* ---------- Đặt cạnh nhau và nên làm, cần tránh ---------- */

export const NEN_TRANH: Record<
  VaiLq,
  Record<GiaiDoanDoi["id"], { nen: string[]; tranh: string[] }>
> = {
  PARENT: {
    nho: {
      nen: [
        "Nhớ lại ba nếp nhà bạn mang theo tới giờ",
        "Ghi điều bạn học được từ cách cha mẹ làm việc",
        "Hỏi cha mẹ một câu chuyện về tuổi nhỏ của bạn",
      ],
      tranh: [
        "Gán mọi nét của mình cho cha mẹ",
        "Đọc lá số cha mẹ như lời phán về họ",
        "So bạn với anh chị em theo lá số",
      ],
    },
    "lap-gia-dinh": {
      nen: [
        "Tách việc nhà mình và việc nhà cha mẹ cho rõ",
        "Giữ một lịch thăm hỏi đều",
        "Nói rõ điều bạn cần khi xin lời khuyên",
      ],
      tranh: [
        "Để cha mẹ quyết thay việc của hai vợ chồng",
        "Im lặng khi thấy khó chịu kéo dài",
        "Lấy lá số làm lý do để xa nhau",
      ],
    },
    "co-con": {
      nen: [
        "Chọn giữ nếp nào và đổi nếp nào cho con",
        "Nhờ ông bà giúp việc cụ thể, có hạn",
        "Cảm ơn cha mẹ bằng việc nhỏ hằng tuần",
      ],
      tranh: [
        "Áp nếp cũ khi chưa hỏi người bạn đời",
        "Để con nghe so sánh giữa các bên nội ngoại",
        "Nghĩ rằng lá số định sẵn cách nuôi dạy",
      ],
    },
  },
  SIBLING: {
    nho: {
      nen: [
        "Nhớ lại vai bạn hay giữ khi chơi với anh chị em",
        "Ghi một việc hai người từng làm cùng tốt",
        "Hỏi anh chị em họ nhớ gì về bạn",
      ],
      tranh: [
        "Cho rằng ai sinh trước thì phải gánh hết",
        "So ai được thương hơn",
        "Đọc lá số để định ai đúng ai sai",
      ],
    },
    "lap-gia-dinh": {
      nen: [
        "Giữ một kênh liên lạc chung của anh chị em",
        "Rõ ràng khi có việc tiền nong chung",
        "Chia việc chăm cha mẹ theo khả năng",
      ],
      tranh: [
        "Góp tiền chung mà không ghi lại",
        "Kéo người bạn đời vào chuyện cũ",
        "Đổ lỗi cho lá số khi bất đồng",
      ],
    },
    "co-con": {
      nen: [
        "Tạo dịp để các cháu gặp nhau",
        "Chia sẻ kinh nghiệm khi được hỏi",
        "Giữ ngày gặp nhau trong năm",
      ],
      tranh: [
        "So các cháu với nhau",
        "Góp ý cách dạy con khi chưa được hỏi",
        "Để chuyện cũ ảnh hưởng tới các cháu",
      ],
    },
  },
  SPOUSE: {
    nho: { nen: [], tranh: [] },
    "lap-gia-dinh": {
      nen: [
        "Ghi ba việc hai người làm hợp nhất",
        "Hẹn một buổi nói chuyện không điện thoại mỗi tuần",
        "Chia việc nhà theo điều mỗi người làm tốt",
      ],
      tranh: [
        "Dùng lá số để đoán ý người kia",
        "Giữ im lặng thay vì nói điều mình cần",
        "Đổi cả hai cho giống nhau",
      ],
    },
    "co-con": {
      nen: [
        "Thống nhất vài nguyên tắc dạy con",
        "Dành thời gian riêng cho hai người",
        "Ghi lại điều người kia đã làm cho gia đình",
      ],
      tranh: [
        "Để con thành người truyền lời",
        "Cãi nhau trước mặt con",
        "Coi lá số là lý do để không đổi",
      ],
    },
  },
  CHILD: {
    nho: { nen: [], tranh: [] },
    "lap-gia-dinh": { nen: [], tranh: [] },
    "co-con": {
      nen: [
        "Quan sát điều con tự chọn khi rảnh",
        "Hỏi con thích gì trước khi chọn giúp",
        "Kể cho con nghe về tuổi nhỏ của bạn",
      ],
      tranh: [
        "Đọc lá số của con như số phận",
        "So con với anh chị em hay bạn bè",
        "Ép con giống mình vì cùng tuổi hay hợp tuổi",
      ],
    },
  },
};

export function parseTimeline(
  raw: unknown,
  people: NguoiLq[],
  age: number,
): NguoiLq[] {
  const year = z.number().int().min(0).max(age);
  const interval = z
    .object({
      from_age: year,
      to_age: year.nullable(),
      is_current: z.boolean(),
    })
    .refine(
      (p) =>
        p.is_current === (p.to_age === null) &&
        (p.to_age === null || p.from_age <= p.to_age),
    );
  const relative = z.object({
    role: z.enum(THU_TU_VAI),
    profile_token: z.string(),
    cohabitation_periods: z.array(interval).max(age + 1),
  });
  const source = z
    .object({
      related_profiles_timeline: z.object({
        primary_profile_token: z.literal("primary"),
        privacy_scope: z.literal("b2c_reflective_only"),
        b2b_allowed: z.literal(false),
        max_weight_l1: z.literal(0),
        related_profiles: z.array(relative).length(people.length),
      }),
    })
    .parse(raw).related_profiles_timeline;
  return people.map((person) => {
    const incoming = source.related_profiles.find(
      (x) => x.profile_token === person.profile_token,
    );
    if (!incoming) throw Error("Sai thứ tự hồ sơ");
    const periods = incoming.cohabitation_periods.sort(
      (a, b) => a.from_age - b.from_age,
    );
    if (
      periods.some(
        (p, i) => i > 0 && p.from_age <= (periods[i - 1].to_age ?? age),
      )
    )
      throw Error("Khoảng trùng");
    return {
      ...person,
      role: incoming.role,
      primary_palace_link: VAI_LQ[incoming.role].cung[0],
      cohabitation_periods: periods,
    };
  });
}
