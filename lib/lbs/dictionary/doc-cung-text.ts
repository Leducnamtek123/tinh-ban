import { NHOM_PHU_THEM } from "./an-phu-tinh";
const additional: Record<string, string> = {
  "Tiểu Hao": "để ý những việc nhỏ thường làm phân tán thời gian",
  "Thiên Đức": "lấy thiện chí làm điểm bắt đầu khi bất đồng",
  "Đào Hoa": "có duyên tạo kết nối qua cách trò chuyện và thẩm mỹ",
  "Thanh Long": "dễ tạo đà khi bắt đầu một việc mới",
  "Quả Tú": "coi trọng không gian riêng, cần nói rõ nhu cầu này",
  "Lực Sĩ": "bền bỉ khi theo đuổi việc có mục tiêu rõ",
  "Đẩu Quân": "chú ý trình tự và thời điểm khi lên kế hoạch",
  "Bác Sĩ": "tìm hiểu kỹ và thích giải thích cách làm",
  "Thiên Khốc": "cần thời gian để nói ra điều đang vướng",
  "Thiên Riêu": "giàu liên tưởng, nên hỏi lại trước khi diễn giải ý người khác",
  "Thiên Y": "có xu hướng chăm chút cho người xung quanh",
  "Phong Cáo": "coi trọng việc ghi nhận đóng góp một cách rõ ràng",
  "Quan Phủ": "nên đối chiếu kỹ thỏa thuận và các bước cần làm",
  "Thiên Quan": "dễ học được cách tháo gỡ từ người có kinh nghiệm",
  "Thiên Không": "nên kiểm tra khoảng cách giữa kỳ vọng và thực tế",
  "Thiên Tài": "nhanh tìm ra cách làm riêng qua trải nghiệm",
  "Thiên Thọ": "quan tâm đến khả năng duy trì một việc lâu dài",
  "Thiên La": "dễ vướng vào nhiều ràng buộc, nên xác định việc có thể tự quyết",
  "Phục Binh": "làm rõ các giả định ngầm trước khi phân công",
  "Cô Thần": "quen tự xoay xở, có thể chủ động nhờ hỗ trợ sớm hơn",
  "Phá Toái": "chú ý các gián đoạn nhỏ khi hoàn thiện công việc",
  "Thiên Quý": "trân trọng sự chỉ dẫn đúng lúc và cách đáp lại",
  "Đại Hao": "nên chia sức cho từng giai đoạn khi làm việc lớn",
  "Thiên Trù": "khéo tạo cảm giác gần gũi qua những sinh hoạt chung",
  "Văn Tinh": "ưa diễn đạt ý tưởng bằng lời văn",
  "Thiên Thương": "để ý ranh giới khi nhận thêm trách nhiệm của người khác",
  "Bệnh Phù": "nhắc cân nhắc nhịp làm việc khi có nhiều việc vụn",
  "Long Trì": "coi trọng cách tổ chức và tác phong chỉn chu",
  "Phượng Các": "cảm nhận tinh tế về hình thức và không gian",
  "Giải Thần": "giỏi tìm một lối ra khi đôi bên bế tắc",
  "Hoa Cái": "ưa đào sâu một lĩnh vực có giá trị thẩm mỹ hoặc tinh thần",
  "Tam Thai": "phát huy khi tích lũy từng bước theo lộ trình",
  "Bát Tọa": "thích tạo một chỗ dựa ổn định cho cả nhóm",
  "Thai Phụ": "khéo chuẩn bị điều kiện để người khác phát huy",
  "Hỷ Thần": "dễ lan tỏa niềm vui qua những việc cùng làm",
  "Đường Phù": "coi trọng quy củ trong cách sắp xếp công việc",
  "Thiên Phúc": "nhận ra giá trị của sự giúp đỡ qua lại",
  "Nguyệt Đức": "có xu hướng mềm lời để giữ hòa khí",
  "Kiếp Sát": "nên chừa thời gian cân nhắc khi tình thế đổi nhanh",
  "Thiên Sứ": "nhắc xác định giới hạn trước khi nhận lời",
  "Phi Liêm": "phản ứng nhanh, nên kiểm tra thông tin trước khi truyền đạt",
  "Thiên Hư": "cần làm rõ mong đợi để tránh hụt hẫng",
  "Địa Giải": "thuận gỡ vướng bằng một thay đổi thực tế trong sinh hoạt",
  "Ân Quang": "ghi nhớ sự hỗ trợ và có ý muốn tiếp nối",
  "Tấu Thư": "có thế mạnh trình bày đề xuất có đầu có cuối",
  "Lưu Hà": "chú ý cách lời nói có thể đổi nghĩa khi qua nhiều người",
  "Thiên Giải": "biết lùi một bước để tìm cách dung hòa",
  "Địa Võng": "nên tách từng mối liên hệ khi một việc có nhiều bên tham gia",
  "Tướng Quân": "sẵn sàng đứng ra điều phối khi nhóm cần người quyết định",
  "Quốc Ấn": "coi trọng trách nhiệm đi kèm quyền hạn",
  "Thiên Hình": "chú ý tiêu chuẩn rõ ràng, tránh quá cứng nhắc",
};
/** Ý chính của 14 chính tinh khi tọa ở một cung. */
export const CHINH_Y: Record<string, string> = {
  "Tử Vi":
    "Tử Vi là sao chủ, gắn với nhu cầu được giữ vai trò định hướng và được tôn trọng. Ở cung nào, chủ đề của cung đó thường là nơi bạn muốn tự mình quyết.",
  "Thiên Cơ":
    "Thiên Cơ là sao của suy tính và cải tiến. Ở cung này, bạn hay nghĩ nhiều phương án, thích sửa cho hợp lý hơn và dễ đổi cách làm khi thấy chỗ chưa ổn.",
  "Thái Dương":
    "Thái Dương là sao của ánh sáng và sự cho đi. Ở cung này, bạn thường chủ động, cởi mở, muốn soi đường và giúp người khác, đôi khi quên phần mình.",
  "Vũ Khúc":
    "Vũ Khúc là sao của sự thực tế và kết quả. Ở cung này, bạn chuộng rõ ràng, đo được, làm đến nơi đến chốn; lời nói có lúc thẳng và khô.",
  "Thiên Đồng":
    "Thiên Đồng là sao của sự ôn hòa. Ở cung này, bạn tìm sự dễ chịu và hài hòa, biết tận hưởng; việc khó dễ bị để sau nếu không có hạn rõ.",
  "Liêm Trinh":
    "Liêm Trinh là sao của nguyên tắc và tự trọng. Ở cung này, bạn đặt chuẩn cao, giữ kỷ luật, cảm xúc mạnh nhưng thường được kìm lại.",
  "Thiên Phủ":
    "Thiên Phủ là sao của sự vững vàng và tích lũy. Ở cung này, bạn biết giữ gìn, bao quát và lo xa; thay đổi lớn thường cần thời gian để bạn chấp nhận.",
  "Thái Âm":
    "Thái Âm là sao của sự tinh tế và chăm sóc. Ở cung này, bạn để ý chi tiết, giàu cảm xúc, chu đáo với người thân; khi tổn thương dễ thu mình lại.",
  "Tham Lang":
    "Tham Lang là sao của ham muốn khám phá. Ở cung này, bạn nhiều sở thích, giao tiếp rộng, học nhanh; cần chọn lọc để không dàn trải.",
  "Cự Môn":
    "Cự Môn là sao của lời nói và sự chất vấn. Ở cung này, bạn phân tích sắc, hỏi đến cùng; cách nói thẳng có lúc làm người nghe hiểu khác ý mình.",
  "Thiên Tướng":
    "Thiên Tướng là sao của sự công bằng và điều phối. Ở cung này, bạn giữ chữ tín, hay đứng ra dàn xếp; dễ nhận thêm phần việc của người khác.",
  "Thiên Lương":
    "Thiên Lương là sao che chở. Ở cung này, bạn hay khuyên bảo, bảo vệ người yếu thế, có tấm lòng; cần để người khác tự bước.",
  "Thất Sát":
    "Thất Sát là sao của sự quyết đoán. Ở cung này, bạn dám làm, chịu áp lực tốt, thích tự mở đường; nóng vội là điểm cần tiết chế.",
  "Phá Quân":
    "Phá Quân là sao của đổi mới. Ở cung này, bạn dám phá cách, tái tổ chức, làm lại cho tốt hơn; cần giữ những gì đang chạy tốt khi đổi.",
};

/** Phụ tinh có trong bộ an sao của trang lá số: nhóm và ý đọc theo hành vi. */
export const PHU_Y: Record<
  string,
  { nhom: "ho-tro" | "de-y" | "thai-tue" | "khac"; y: string }
> = {
  ...Object.fromEntries(
    Object.entries(additional).map(([name, y]) => [
      name,
      { nhom: NHOM_PHU_THEM[name] ?? "khac", y },
    ]),
  ),
  "Tả Phù": { nhom: "ho-tro", y: "dễ có người chung tay, làm tốt khi có đội" },
  "Hữu Bật": {
    nhom: "ho-tro",
    y: "khéo giữ quan hệ, được người khác giúp sức",
  },
  "Văn Xương": {
    nhom: "ho-tro",
    y: "thiên về chữ nghĩa, học và trình bày mạch lạc",
  },
  "Văn Khúc": {
    nhom: "ho-tro",
    y: "nhạy về ngôn từ, nghệ thuật, ăn nói có duyên",
  },
  "Lộc Tồn": {
    nhom: "ho-tro",
    y: "biết giữ, chắc chắn, cẩn thận với nguồn lực",
  },
  "Thiên Khôi": { nhom: "ho-tro", y: "gặp người đi trước nâng đỡ" },
  "Thiên Việt": { nhom: "ho-tro", y: "gặp người giúp đúng lúc cần" },
  "Hồng Loan": { nhom: "ho-tro", y: "duyên dáng, dễ tạo thiện cảm" },
  "Thiên Hỷ": { nhom: "ho-tro", y: "vui vẻ, mang không khí tươi tắn" },
  "Thiên Mã": {
    nhom: "khac",
    y: "nhiều chuyển động, hợp việc đi lại và đổi môi trường",
  },
  "Kình Dương": {
    nhom: "de-y",
    y: "quyết liệt, thẳng; nên dừng một nhịp khi va chạm",
  },
  "Đà La": {
    nhom: "de-y",
    y: "chậm mà dai, dễ lấn cấn; nên chia việc thành chặng ngắn",
  },
  "Hỏa Tinh": { nhom: "de-y", y: "bốc nhanh, nóng vội; cần nhịp nghỉ" },
  "Linh Tinh": {
    nhom: "de-y",
    y: "nhạy, hay lo âm ỉ; nên có cách xả căng thẳng đều",
  },
  "Địa Không": {
    nhom: "de-y",
    y: "ý tưởng khác thường, dễ hụt kế hoạch; nên có phương án dự phòng",
  },
  "Địa Kiếp": {
    nhom: "de-y",
    y: "dễ có thay đổi đột ngột; nên giữ quỹ thời gian dự trữ",
  },
  // Vòng Thái Tuế: mười hai sao đi theo chi năm sinh, đọc như "giọng" của cung trong quan hệ với người khác.
  "Thái Tuế": {
    nhom: "thai-tue",
    y: "muốn lên tiếng và giữ lập trường ở chủ đề này",
  },
  "Thiếu Dương": {
    nhom: "thai-tue",
    y: "nhanh nhạy, thích mở lời và giao tiếp",
  },
  "Tang Môn": {
    nhom: "thai-tue",
    y: "dễ ôm chuyện vào lòng; nên nói ra thay vì giữ",
  },
  "Thiếu Âm": { nhom: "thai-tue", y: "kín đáo, giữ ý, quan sát nhiều hơn nói" },
  "Quan Phù": {
    nhom: "thai-tue",
    y: "coi trọng giấy tờ, thủ tục, đúng quy định",
  },
  "Tử Phù": {
    nhom: "thai-tue",
    y: "hay lo xa; nên tách điều kiểm soát được khỏi điều không",
  },
  "Tuế Phá": {
    nhom: "thai-tue",
    y: "dám nói khác số đông, thích làm lại cho đúng",
  },
  "Long Đức": { nhom: "thai-tue", y: "hiền hòa, dễ được người khác tin cậy" },
  "Bạch Hổ": { nhom: "thai-tue", y: "mạnh mẽ, thẳng; hợp việc cần dứt khoát" },
  "Phúc Đức": { nhom: "thai-tue", y: "nhân hậu, sẵn lòng giúp" },
  "Điếu Khách": {
    nhom: "thai-tue",
    y: "nói nhiều, giỏi kể; nên giữ lời cho đúng chỗ",
  },
  "Trực Phù": { nhom: "thai-tue", y: "nghiêm túc, giữ nề nếp" },
};

/** Vòng Tràng Sinh: trạng thái của khí ở cung, đọc như nhịp năng lượng. */
export const TRANG_SINH_Y: Record<string, string> = {
  "Tràng Sinh": "khí mới nảy, hợp bắt đầu và học hỏi",
  "Mộc Dục": "khí đang tắm gội, nhiều thử nghiệm, dễ đổi ý",
  "Quan Đới": "khí đang chỉnh trang, chuẩn bị bước ra",
  "Lâm Quan": "khí đã vững, hợp nhận trách nhiệm và tự lập",
  "Đế Vượng": "khí lên cao nhất, mạnh và chủ động; cẩn thận làm quá",
  Suy: "khí bắt đầu lắng, hợp giữ nhịp và tinh lọc",
  Bệnh: "khí chậm lại, nhắc nghỉ ngơi và sắp xếp lại việc",
  Tử: "khí lắng sâu, hợp đúc kết và buông việc cũ",
  Mộ: "khí thu vào, hợp tích lũy và cất giữ",
  Tuyệt: "khí ở điểm thấp, hợp dọn dẹp để bắt đầu lại",
  Thai: "khí đang thành hình, ý tưởng mới manh nha",
  Dưỡng: "khí được nuôi dưỡng, hợp chuẩn bị và vun đắp",
};

/** Ý Tứ Hóa trên trang lá số. */
export const HOA_Y: Record<string, string> = {
  "Hóa Lộc": "điểm thuận, nơi dễ có nguồn lực và niềm vui",
  "Hóa Quyền": "nơi bạn muốn chủ động và nắm quyền quyết định",
  "Hóa Khoa": "nơi bạn dễ được ghi nhận nhờ hiểu biết và uy tín",
  "Hóa Kỵ": "nơi dễ vướng bận, cần để tâm và kiên nhẫn hơn",
};

/** Câu tự soi gợi ý cho từng cung. */
