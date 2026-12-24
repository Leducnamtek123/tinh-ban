export const SIGN_VI = [
  "Bạch Dương",
  "Kim Ngưu",
  "Song Tử",
  "Cự Giải",
  "Sư Tử",
  "Xử Nữ",
  "Thiên Bình",
  "Bọ Cạp",
  "Nhân Mã",
  "Ma Kết",
  "Bảo Bình",
  "Song Ngư",
];
export type PlanetInfo = {
  body: string | "Asc";
  ten: string;
  /** Câu ngắn: điểm này nói về điều gì (Mặt Trời = biểu hiện bên ngoài, Mặt Trăng = biểu hiện bên trong…). */
  noi: string;
  /** Cách dùng trong câu: "bạn thể hiện bản sắc". */
  dien: string;
  /** Tên gọi phương Đông (Thất Diệu, La Hầu…). */
  dong: string;
  hanh: string;
  /** Sao Tử Vi để đọc chéo (gợi ý của LBS). */
  tuVi: string;
  chuDe: string;
  nhom: "ca-nhan" | "xa-hoi" | "the-he" | "diem";
};

export const PLANET_INFO: PlanetInfo[] = [
  {
    body: "Sun",
    ten: "Mặt Trời",
    noi: "Biểu hiện bên ngoài: bản sắc, điều bạn muốn trở thành và cách bạn tỏa sáng",
    dien: "bạn thể hiện bản sắc",
    dong: "Thái Dương",
    hanh: "Hỏa, dương",
    tuVi: "Thái Dương",
    chuDe: "ban-than",
    nhom: "ca-nhan",
  },
  {
    body: "Moon",
    ten: "Mặt Trăng",
    noi: "Biểu hiện bên trong: cảm xúc, nhu cầu an toàn và phản ứng tự nhiên khi mệt",
    dien: "bạn cảm và tìm sự yên lòng",
    dong: "Thái Âm",
    hanh: "Thủy, âm",
    tuVi: "Thái Âm",
    chuDe: "gia-dao",
    nhom: "ca-nhan",
  },
  {
    body: "Asc",
    ten: "Cung Mọc",
    noi: "Cái vỏ bên ngoài: ấn tượng đầu tiên, cách bạn bước vào môi trường mới",
    dien: "người khác thấy bạn lần đầu",
    dong: "Cung Mệnh (đọc chéo)",
    hanh: "theo cung",
    tuVi: "cung Mệnh",
    chuDe: "ban-than",
    nhom: "diem",
  },
  {
    body: "Mercury",
    ten: "Sao Thủy",
    noi: "Tư duy và giao tiếp: cách bạn nghĩ, học, nói và viết",
    dien: "bạn nghĩ và nói",
    dong: "Thủy tinh (Thần tinh)",
    hanh: "Thủy",
    tuVi: "Văn Xương, Văn Khúc",
    chuDe: "cong-viec",
    nhom: "ca-nhan",
  },
  {
    body: "Venus",
    ten: "Sao Kim",
    noi: "Yêu thích và giá trị: cách bạn yêu, điều bạn thấy đẹp, cách bạn dùng tiền cho niềm vui",
    dien: "bạn yêu và thưởng thức",
    dong: "Kim tinh (Thái Bạch)",
    hanh: "Kim",
    tuVi: "Đào Hoa, Hồng Loan",
    chuDe: "tinh-duyen",
    nhom: "ca-nhan",
  },
  {
    body: "Mars",
    ten: "Sao Hỏa",
    noi: "Hành động: cách bạn theo đuổi, cạnh tranh và xử lý lúc nổi nóng",
    dien: "bạn hành động",
    dong: "Hỏa tinh (Huỳnh Hoặc)",
    hanh: "Hỏa",
    tuVi: "Thất Sát, Phá Quân, sao Hỏa Tinh của Tử Vi",
    chuDe: "xung-khac",
    nhom: "ca-nhan",
  },
  {
    body: "Jupiter",
    ten: "Sao Mộc",
    noi: "Mở rộng: niềm tin, sự hào phóng và nơi bạn dễ gặp người nâng đỡ",
    dien: "bạn mở rộng và tin tưởng",
    dong: "Mộc tinh (Tuế tinh)",
    hanh: "Mộc",
    tuVi: "Thiên Lương, Thiên Đồng",
    chuDe: "ket-giao",
    nhom: "xa-hoi",
  },
  {
    body: "Saturn",
    ten: "Sao Thổ",
    noi: "Kỷ luật: trách nhiệm, giới hạn và bài học cần thời gian",
    dien: "bạn học kỷ luật",
    dong: "Thổ tinh (Trấn tinh)",
    hanh: "Thổ",
    tuVi: "Thiên Hình, Cô Thần, Quả Tú (giới hạn, nghiêm, một mình gánh việc)",
    chuDe: "cong-viec",
    nhom: "xa-hoi",
  },
  {
    body: "Uranus",
    ten: "Sao Thiên Vương",
    noi: "Đổi mới: chỗ bạn muốn khác lệ thường và cần tự do",
    dien: "bạn muốn đổi mới",
    dong: "không có trong Thất Diệu",
    hanh: "gợi ý: Mộc động",
    tuVi: "Thiên Cơ (biến đổi, mưu tính)",
    chuDe: "ban-than",
    nhom: "the-he",
  },
  {
    body: "Neptune",
    ten: "Sao Hải Vương",
    noi: "Mơ ước: cảm hứng, lòng trắc ẩn và chỗ ranh giới dễ nhòe",
    dien: "bạn mơ và cảm thông",
    dong: "không có trong Thất Diệu",
    hanh: "gợi ý: Thủy sâu",
    tuVi: "Thiên Đồng, Hóa Khoa (mềm, lý tưởng)",
    chuDe: "ban-than",
    nhom: "the-he",
  },
  {
    body: "Pluto",
    ten: "Sao Diêm Vương",
    noi: "Chuyển hóa: chỗ bạn buông cái cũ để làm mới, sức mạnh bên trong",
    dien: "bạn chuyển hóa",
    dong: "không có trong Thất Diệu",
    hanh: "gợi ý: Hỏa ẩn",
    tuVi: "Tham Lang, Liêm Trinh (ham muốn, đổi mình)",
    chuDe: "ban-than",
    nhom: "the-he",
  },
  {
    body: "Node",
    ten: "Bắc Giao điểm",
    noi: "Hướng học thêm: điều bạn được mời tập dần trong đời",
    dien: "bạn được mời học thêm",
    dong: "La Hầu (đối diện là Kế Đô)",
    hanh: "không xếp hành",
    tuVi: "Tuần, Triệt (đọc như chỗ cần vượt qua, gợi ý)",
    chuDe: "ban-than",
    nhom: "diem",
  },
];
export type HouseInfo = {
  n: number;
  ten: string;
  noi: string;
  /** Cung Tử Vi đọc chéo (gợi ý của LBS). */
  cung: string;
  /** Mức gần giữa nhà và cung Tử Vi, theo cách LBS so lĩnh vực đời sống. */
  muc: "rất gần" | "gần" | "vừa" | "xa";
  /** Một câu: giống ở đâu, khác ở đâu. */
  so: string;
  chuDe: string;
};

export const HOUSES: HouseInfo[] = [
  {
    n: 1,
    ten: "Nhà 1 · Bản thân",
    noi: "dáng vẻ, cách bắt đầu, cách bạn đi vào đời",
    cung: "Mệnh (và Thân)",
    muc: "rất gần",
    so: "Cả hai cùng nói về con người gốc, khí chất và hướng đi.",
    chuDe: "ban-than",
  },
  {
    n: 2,
    ten: "Nhà 2 · Của cải và giá trị",
    noi: "tiền của bạn làm ra, thứ bạn giữ, điều bạn coi là đáng giá",
    cung: "Tài Bạch",
    muc: "rất gần",
    so: "Cả hai cùng nói về cách làm ra, giữ và nghĩ về tiền.",
    chuDe: "tai-van",
  },
  {
    n: 3,
    ten: "Nhà 3 · Giao tiếp, anh chị em",
    noi: "học hằng ngày, nói chuyện, người gần quanh, anh chị em",
    cung: "Huynh Đệ",
    muc: "vừa",
    so: "Trùng ở anh chị em; Nhà 3 rộng thêm sang cách học, cách nói và đi lại gần.",
    chuDe: "ket-giao",
  },
  {
    n: 4,
    ten: "Nhà 4 · Nhà và gốc rễ",
    noi: "gia đình, nơi ở, cảm giác thuộc về",
    cung: "Điền Trạch, Phụ Mẫu",
    muc: "gần",
    so: "Nhà 4 gộp hai việc Tử Vi tách riêng: nhà cửa (Điền Trạch) và cha mẹ, gốc gác (Phụ Mẫu).",
    chuDe: "gia-dao",
  },
  {
    n: 5,
    ten: "Nhà 5 · Niềm vui và sáng tạo",
    noi: "sở thích, sáng tạo, vui chơi, chuyện yêu đương ban đầu",
    cung: "Tử Tức",
    muc: "vừa",
    so: "Ghép theo vị trí; LBS chỉ đọc phần sáng tạo và niềm vui, không đọc chuyện con cái.",
    chuDe: "tinh-duyen",
  },
  {
    n: 6,
    ten: "Nhà 6 · Việc hằng ngày",
    noi: "nếp làm việc, thói quen, cách bạn chăm nhịp sống của mình",
    cung: "Tật Ách (chỉ đọc nếp sinh hoạt), một phần Nô Bộc",
    muc: "vừa",
    so: "LBS chỉ đọc nếp làm việc và thói quen; phần người giúp việc, cấp dưới gần với Nô Bộc. Không đọc sức khỏe.",
    chuDe: "cong-viec",
  },
  {
    n: 7,
    ten: "Nhà 7 · Người đồng hành",
    noi: "bạn đời, đối tác, người đứng đối diện bạn",
    cung: "Phu Thê",
    muc: "rất gần",
    so: "Cả hai cùng nói về người gắn bó một đối một và cách cùng sống, cùng làm.",
    chuDe: "tinh-duyen",
  },
  {
    n: 8,
    ten: "Nhà 8 · Gắn bó sâu và nguồn lực chung",
    noi: "điều chia sẻ với người khác, lòng tin, những lần thay đổi lớn bên trong",
    cung: "không có cung riêng; một phần Phúc Đức, Tài Bạch, Điền Trạch",
    muc: "xa",
    so: "Tử Vi không có cung riêng cho Nhà 8; nghĩa nguồn lực chung và đổi thay bên trong rải sang nhiều cung.",
    chuDe: "xung-khac",
  },
  {
    n: 9,
    ten: "Nhà 9 · Đi xa và niềm tin",
    noi: "học cao, đi xa, triết lý sống",
    cung: "Thiên Di",
    muc: "vừa",
    so: "Trùng ở đi xa; Thiên Di còn gồm cách bạn ra ngoài xã hội, Nhà 9 thêm học cao và niềm tin.",
    chuDe: "ban-than",
  },
  {
    n: 10,
    ten: "Nhà 10 · Sự nghiệp và vị trí",
    noi: "vai trò xã hội, mục tiêu nghề, cách người ta biết tới bạn",
    cung: "Quan Lộc",
    muc: "rất gần",
    so: "Cả hai cùng nói về nghề, vai trò và điều bạn làm nên.",
    chuDe: "cong-viec",
  },
  {
    n: 11,
    ten: "Nhà 11 · Bạn bè và cộng đồng",
    noi: "nhóm, mạng lưới, ước vọng chung",
    cung: "Nô Bộc",
    muc: "gần",
    so: "Cả hai cùng nói về bạn bè, đồng nghiệp và nhóm; Nhà 11 thêm ước vọng chung.",
    chuDe: "ket-giao",
  },
  {
    n: 12,
    ten: "Nhà 12 · Đời sống bên trong",
    noi: "phần riêng tư, nghỉ ngơi, điều bạn làm khi không ai nhìn",
    cung: "Phúc Đức",
    muc: "vừa",
    so: "Cả hai cùng nói về đời sống tinh thần bên trong; Phúc Đức thêm phần gốc phúc của dòng họ.",
    chuDe: "ban-than",
  },
];

/** Cung hoàng đạo: tính chất, sao chủ quản (cổ điển và hiện đại), ý chính. Lời LBS. */
export const SIGN_RULER: {
  tinh: string;
  chu: string;
  chuMoi?: string;
  y: string;
}[] = [
  { tinh: "Khởi đầu", chu: "Mars", y: "mở đường, hành động, bắt đầu" },
  { tinh: "Giữ vững", chu: "Venus", y: "bền, thực, cảm bằng giác quan" },
  { tinh: "Linh hoạt", chu: "Mercury", y: "hỏi, nói, nối người với người" },
  { tinh: "Khởi đầu", chu: "Moon", y: "che chở, nuôi dưỡng, giữ nếp nhà" },
  { tinh: "Giữ vững", chu: "Sun", y: "tỏa sáng, sáng tạo, tự trọng" },
  { tinh: "Linh hoạt", chu: "Mercury", y: "xếp đặt, sửa cho đúng, giúp việc" },
  { tinh: "Khởi đầu", chu: "Venus", y: "cân bằng, hợp tác, công bằng" },
  {
    tinh: "Giữ vững",
    chu: "Mars",
    chuMoi: "Pluto",
    y: "đi sâu, chuyển hóa, giữ kín",
  },
  { tinh: "Linh hoạt", chu: "Jupiter", y: "đi xa, tìm nghĩa, tự do" },
  { tinh: "Khởi đầu", chu: "Saturn", y: "kỷ luật, xây dựng, nhận trách nhiệm" },
  {
    tinh: "Giữ vững",
    chu: "Saturn",
    chuMoi: "Uranus",
    y: "đổi mới, độc lập, nghĩ cho số đông",
  },
  {
    tinh: "Linh hoạt",
    chu: "Jupiter",
    chuMoi: "Neptune",
    y: "thấu cảm, tưởng tượng, buông bỏ",
  },
];
