import Link from "next/link";
import { ArrowLeft, ArrowRight } from "lucide-react";
import DragonStage from "@/components/dragon/lazy";
export const metadata = { title: "Hình tượng rồng trong tuổi Thìn" };
export default function DragonArticle() {
  return (
    <article className="shell dragon-page">
      <Link href="/thu-vien" className="back">
        <ArrowLeft size={15} /> Thư viện
      </Link>
      <p className="kicker">Địa Chi · Tuổi Thìn</p>
      <h1>Hình tượng rồng trong tuổi Thìn</h1>
      <p className="lead">
        Quan sát dáng rồng cuộn mình, sừng vàng và viên ngọc qua mô hình ba
        chiều.
      </p>
      <DragonStage />
      <div className="article-body">
        <h2>Thìn trong vòng Địa Chi</h2>
        <p>
          Thìn là chi thứ năm trong chu kỳ mười hai Địa Chi, đứng sau Mão và
          trước Tỵ. Trong cách gọi tuổi ở Việt Nam, Thìn gắn với hình tượng
          rồng. Giáp Thìn, Bính Thìn hay Mậu Thìn đều có cùng địa chi, còn thiên
          can thay đổi theo năm.
        </p>
        <h2>Nhìn gần mô hình</h2>
        <p>
          Xoay ngang để thấy các vòng uốn của thân rồng. Nhìn từ phía trước,
          viên ngọc nằm trong vuốt; nhìn nghiêng, bờm trắng chạy từ đầu xuống
          lưng. Mô hình là một cách thể hiện mỹ thuật đương đại của hình tượng
          rồng.
        </p>
        <h2>Từ tuổi Thìn đến giờ Thìn</h2>
        <p>
          Tuổi Thìn gọi theo năm sinh âm lịch. Giờ Thìn là khoảng từ 07:00 đến
          trước 09:00 trong ngày. Khi lập lá số, hãy chọn canh giờ từ giờ sinh
          thực tế; năm sinh và giờ sinh là hai dữ liệu riêng.
        </p>
        <p className="credit">
          Mô hình{" "}
          <a href="https://mint.gg/free-3d-models/chinese-dragon">
            Chinese Dragon · Mint
          </a>
          , giấy phép{" "}
          <a href="https://creativecommons.org/publicdomain/zero/1.0/">
            CC0 1.0
          </a>
          .
        </p>
        <Link href="/" className="primary-link">
          Lập lá số của bạn <ArrowRight size={16} />
        </Link>
      </div>
    </article>
  );
}
