import { BirthForm } from "@/components/birth-form";
import { Journey } from "@/components/journey/journey";
import "./trai-nghiem/journey.css";
import { FolioDeck } from "@/components/folios/hero-deck";
import { Board } from "@/components/board";
import { SectionIcon } from "@/components/section-icon";
import { ArrowRight, ArrowUpRight, BookOpen, Box, Grid2X2 } from "lucide-react";
import Link from "next/link";
import { sampleChart } from "@/lib/sample";
export default function Home() {
  const sample = sampleChart();
  return (
    <>
      <Journey chart={sample}>
        <BirthForm />
      </Journey>
      <div className="shell after-journey">
        <aside className="rail">
          <section className="panel example-panel">
            <div className="panel-heading">
              <SectionIcon>
                <Grid2X2 />
              </SectionIcon>
              <h2>Lá số tham khảo</h2>
            </div>
            <div className="preview-sheet">
              <Board chart={sample} small />
            </div>
            <div className="sample-meta">
              <span>Canh Ngọ · 1990</span>
              <span>Dương nam</span>
            </div>
            <Link className="rail-link" href="/la-so/mau">
              Khám phá lá số mẫu <ArrowRight size={16} />
            </Link>
            <Link className="sample-ai" href="/la-so/mau#tro-ly">
              Hỏi trợ lý trên lá số mẫu <ArrowUpRight size={14} />
            </Link>
          </section>
          <Link className="article-card" href="/thu-vien/tuoi-thin">
            <div className="article-copy">
              <span>
                <Box size={14} /> Hiện vật 3D
              </span>
              <h2>
                Hình tượng rồng
                <br />
                trong tuổi Thìn
              </h2>
              <small>
                Đọc bài <ArrowUpRight size={14} />
              </small>
            </div>
            <div
              className="dragon-thumb"
              role="img"
              aria-label="Rồng đỏ cuộn mình, sừng vàng"
            />
          </Link>
        </aside>
        <Link className="guide-strip" href="/huong-dan">
          <BookOpen size={21} />
          <span>
            <b>Lần đầu đọc lá số?</b> Bắt đầu với thiên bàn, cung Mệnh và chính
            tinh.
          </span>
          <ArrowRight size={18} />
        </Link>
        <FolioDeck />
      </div>
    </>
  );
}
