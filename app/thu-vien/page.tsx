import Link from "next/link";
import { ArrowRight, Box, BookOpen } from "lucide-react";
export const metadata = { title: "Thư viện" };
export default function Library() {
  return (
    <div className="shell library">
      <p className="kicker">Kiến thức Tử Vi</p>
      <h1>Thư viện</h1>
      <p className="lead">Tìm hiểu biểu tượng Địa Chi và cách đọc một lá số.</p>
      <div className="library-grid">
        <Link className="lib-dragon" href="/thu-vien/tuoi-thin">
          <div className="lib-poster" />
          <div>
            <small>
              <Box size={14} /> Hiện vật 3D
            </small>
            <h2>Hình tượng rồng trong tuổi Thìn</h2>
            <p>Quan sát dáng rồng, vảy và viên ngọc từ nhiều góc độ.</p>
            <b>
              Đọc bài <ArrowRight size={16} />
            </b>
          </div>
        </Link>
        <Link className="lib-guide" href="/huong-dan">
          <BookOpen size={30} />
          <h2>Cách đọc lá số Tử Vi</h2>
          <p>Bốn bước để tìm cung Mệnh, đọc chính tinh và đối chiếu vận hạn.</p>
          <b>
            Mở hướng dẫn <ArrowRight size={16} />
          </b>
        </Link>
      </div>
      <Link className="guide-strip" href="/thu-vien/mau-3d">
        <Box size={19} /> Bảng chọn mẫu 3D <ArrowRight size={16} />
      </Link>
    </div>
  );
}
