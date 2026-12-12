import Link from "next/link";
import { ArrowLeft, ArrowRight } from "lucide-react";
export const metadata = { title: "Hướng dẫn đọc lá số" };
const steps = [
  [
    "Kiểm tra dữ liệu ở thiên bàn",
    "Ô giữa ghi ngày sinh và ngũ hành cục. Mở thẻ Dữ liệu để đối chiếu hai loại lịch và can chi trước khi đọc sao. Ví dụ, ngày 15/05/1990 dương lịch là ngày 21 tháng 4 âm lịch theo UTC+7.",
  ],
  [
    "Tìm cung Mệnh và cung an Thân",
    "Trên bàn mẫu, Mệnh đặt tại Sửu và Thân cư Tài Bạch. Chọn cung Mệnh để xem các chính tinh trước; sau đó mở cung an Thân để đối chiếu chủ đề của hai cung.",
  ],
  [
    "Đọc chính tinh rồi đến phụ tinh",
    "Tên cung cho biết chủ đề. Chính tinh là nhóm sao chính của cung đó. Nếu cung vô chính diệu, xem cung đối diện trước khi đọc các phụ tinh. Chọn từng ô trên bàn để biết tên và ý nghĩa của nhóm sao.",
  ],
  [
    "Phân biệt lá số gốc và năm xem",
    "Đại vận là từng khoảng mười tuổi âm, bắt đầu theo số cục và đi thuận hoặc nghịch. Thẻ Vận hạn chỉ ra khoảng tuổi hiện tại và cung tiểu hạn của năm đã chọn.",
  ],
];
export default function Guide() {
  return (
    <article className="shell prose-page">
      <Link className="back" href="/">
        <ArrowLeft size={15} /> Lập lá số
      </Link>
      <p className="kicker">Hướng dẫn</p>
      <h1>Cách đọc lá số Tử Vi</h1>
      <p className="lead">
        Bắt đầu ở ô giữa, rồi đọc từng cung theo câu hỏi của bạn.
      </p>
      {steps.map(([h, p], i) => (
        <section key={h}>
          <span className="step-no">{String(i + 1).padStart(2, "0")}</span>
          <div>
            <h2>{h}</h2>
            <p>{p}</p>
          </div>
        </section>
      ))}
      <div className="method-note">
        <h2>Quy ước của Tinh Bàn</h2>
        <p>
          Bản này hỗ trợ ngày sinh 1900–2099, lịch Việt Nam theo múi giờ cố định
          UTC+7. Giờ Tý kéo dài từ 23:00 đến 00:59 và giữ nguyên ngày đã nhập.
          Tháng nhuận dùng số thứ tự của tháng âm ghi trên lịch. Bàn hiển thị 14
          chính tinh, 12 phụ tinh chọn lọc, Tứ Hóa, vòng Thái Tuế và Tràng Sinh trong 12 cung. Nếu chưa biết canh giờ
          sinh, hãy đối chiếu giấy tờ hoặc hỏi người thân trước khi lập.
        </p>
      </div>
      <Link className="primary-link" href="/la-so/mau">
        Thực hành với lá số mẫu <ArrowRight size={16} />
      </Link>
    </article>
  );
}
