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
      <Link className="back" href="/lap-la-so">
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
      <h2>Sử dụng Tinh Bàn 360</h2>
      {[
        [
          "/lap-la-so",
          "Nhập thông tin sinh",
          "Chọn Nhập nhanh để dán một câu, nói hoặc gửi tệp. Kiểm tra lịch, giới tính, giờ và năm xem trước khi xác nhận. Nếu chưa biết giờ, chọn Chưa biết để xem các phần tính được.",
        ],
        [
          "/ho-so?mau=1",
          "Đọc và in Mệnh thư",
          "Chạm tên sao để tra nghĩa, chạm nền cung để đọc. Mở Mệnh thư, chọn chương trong mục lục hoặc vuốt để lật trang. Trong Xuất và in, chọn khoảng trang và ẩn thông tin cá nhân trước khi lưu PDF.",
        ],
        [
          "/chuyen-de",
          "Chuyên đề",
          "Chọn kỳ và chủ đề. Mở từng căn cứ để đối chiếu. Khi cần tải gói JSON, kiểm tra nội dung tệp và bật quyền sử dụng trong phiên.",
        ],
        [
          "/tu-soi",
          "Tự soi bẩm sinh",
          "Chọn phần, mở khung ảnh để đánh dấu. Kiểm tra các lựa chọn trước khi lưu bằng chữ. Ảnh và nét vẽ chỉ có trong trang.",
        ],
        [
          "/so-sanh",
          "So sánh hồ sơ",
          "Lưu từng lá số, chọn tối đa ba người, rồi chọn chủ đề. Nhập khoảng sống chung theo tuổi người đầu tiên. Khi nhập lại JSON, giữ đúng thứ tự hồ sơ.",
        ],
        [
          "/ca-nhan",
          "Kho cá nhân",
          "Mở Quản lý kho để sao lưu hoặc nhập tệp .lbs. Các quyền lưu, xuất và xử lý ảnh có thể thay đổi trong Hồ sơ của tôi.",
        ],
        [
          "/kien-thuc",
          "Trợ lý và thư viện",
          "Chọn phạm vi áp dụng cho từng tài liệu. Bật tài liệu cần tham khảo rồi mở Hỏi trợ lý ở lá số. Khi ngoại tuyến, trợ lý dựa vào dữ liệu trên máy.",
        ],
        [
          "/ngay-tot",
          "Lịch và ngày lễ",
          "Chọn lịch, nhập ngày và chọn việc cần xem. Chạm một ngày trên lịch để đọc chi tiết.",
        ],
        [
          "/tai-khoan",
          "Tài khoản demo",
          "Vào Cá nhân hóa để đổi cỡ chữ và cách mở lá số. Chọn vai trò quản trị để xem hàng chờ, quyền, nhật ký và kết nối mẫu.",
        ],
      ].map(([href, title, text]) => (
        <section key={href}>
          <ArrowRight size={16} />
          <div>
            <h3>
              <Link href={href}>{title}</Link>
            </h3>
            <p>{text}</p>
          </div>
        </section>
      ))}
      <div className="method-note">
        <h2>Quy ước của Tinh Bàn</h2>
        <p>
          Bản này hỗ trợ ngày sinh 1900–2099, lịch Việt Nam theo múi giờ cố định
          UTC+7. Giờ Tý kéo dài từ 23:00 đến 00:59 và giữ nguyên ngày đã nhập.
          Tháng nhuận dùng số thứ tự của tháng âm ghi trên lịch. Bàn hiển thị 14
          chính tinh, phụ tinh, Tứ Hóa, vòng Thái Tuế và Tràng Sinh trong 12
          cung. Nếu chưa biết canh giờ sinh, bạn có thể xem các phần theo ngày
          sinh trong Tinh Bàn 360. Từng hồ sơ 360 cho phép chọn lịch Việt Nam
          hoặc lịch Trung Quốc (UTC+8).
        </p>
      </div>
      <Link className="primary-link" href="/la-so/mau">
        Thực hành với lá số mẫu <ArrowRight size={16} />
      </Link>
    </article>
  );
}
