import type { Result } from "./compute";
import { reading } from "./readings";
import { systems } from "./systems";

type Method = (typeof systems)[number][0];
const prompts: Record<Method, [string, string]> = {
  "tu-vi": [
    "Đối chiếu Mệnh với cách bạn hành động bên ngoài.",
    "Gán tính cách cố định từ một sao.",
  ],
  "bat-tu": [
    "Đọc Nhật chủ cùng can chi của các trụ còn lại.",
    "Tách một trụ khỏi bối cảnh tiết khí.",
  ],
  "am-lich": [
    "Kiểm tra lịch và mốc tiết khí khi so hai ngày.",
    "Dùng riêng con giáp năm sinh để kết luận về một người.",
  ],
  "ngu-hanh": [
    "Đối chiếu hành nổi bật với thói quen phân bổ công sức.",
    "Xem một hành ít xuất hiện là thiếu sót của bản thân.",
  ],
  "kinh-dich": [
    "Viết ra một việc có thể thay đổi khi đọc hào động.",
    "Dùng quẻ để quyết định thay người trong cuộc.",
  ],
  "bat-trach": [
    "Thử đổi hướng chỗ ngồi rồi ghi nhận mức tập trung.",
    "Bỏ qua ánh sáng hay lối đi chỉ vì một hướng được gợi ý.",
  ],
  "ve-da": [
    "Đọc vị trí Mặt Trăng theo đúng hệ thiên văn đang dùng.",
    "Đánh đồng cung của hai hệ hoàng đạo.",
  ],
  "than-so": [
    "Tìm một ví dụ thực tế phù hợp với từ khóa của số chủ đạo.",
    "Dùng con số để xếp loại người khác.",
  ],
  "chiem-tinh": [
    "Đọc vị trí hành tinh cùng góc chiếu và bối cảnh giao tiếp.",
    "Kết luận về cách ứng xử chỉ từ cung Mặt Trời.",
  ],
  tarot: [
    "Đặt một câu hỏi mở theo hình tượng của lá bài.",
    "Xem lá bài như lời dự báo chắc chắn.",
  ],
  nhip: [
    "So sánh ghi chép cá nhân với nhịp giả định.",
    "Dùng đồ thị để quyết định lịch làm việc hay đánh giá năng lực.",
  ],
};
export function reflections(result: Result) {
  return systems.map(([id, title, , needsTime]) => {
    const [tryIt, avoid] = prompts[id];
    if (needsTime && !result.chart)
      return { title, tryIt, avoid, evidence: "", missing: true };
    const evidence =
      id === "tu-vi"
        ? "Mệnh · " +
          (result.chart?.houses
            .find((h) => h.title === "Mệnh")
            ?.major.join(", ") || "Vô chính diệu")
        : reading(result, id).filter(
            (line) => !line.startsWith("Âm lịch ·"),
          )[0];
    return { title, tryIt, avoid, evidence, missing: !evidence };
  });
}
export function reflectionFor(title: string) {
  const system = systems.find((item) => item[1] === title);
  return system
    ? prompts[system[0]]
    : [
        "So sánh lựa chọn với một tình huống thực tế bạn còn nhớ.",
        "Dùng hình dáng để kết luận cố định về con người.",
      ];
}
