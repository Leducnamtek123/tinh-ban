"use client";
import { useEffect, useState, useRef } from "react";
import { ChevronDown } from "lucide-react";
import { Board } from "../board";
import { formatDate } from "@/lib/types";
import type { Result } from "@/lib/lbs/compute";
import { useSearchParams } from "next/navigation";
import { reading, yearElement } from "@/lib/lbs/readings";
import { chapters } from "@/lib/lbs/tuvi";
import { schools } from "@/lib/lbs/systems";
import { calculationNote, hourLabel } from "@/lib/lbs/chart-rules";
import { Lines } from "./reader";
import { Diagram } from "./diagrams";

import { exportReport } from "@/lib/lbs/export-report";
export function Report({
  result,
  system,
  rows,
  hidden,
  hide,
}: {
  result: Result;
  system: readonly [string, string, string, boolean];
  rows: string[];
  hidden: boolean;
  hide: () => void;
}) {
  const query = useSearchParams();
  const [mono, toggle] = useState(query.get("dt") === "1");
  const content = useRef<HTMLElement>(null);
  const [expanded, setExpanded] = useState([0]);
  useEffect(() => {
    function followChapter() {
      const match = /^#chuong-(\d+)$/.exec(location.hash);
      if (!match) return;
      const chapter = document.getElementById(match[0].slice(1));
      if (!chapter || !content.current?.contains(chapter)) return;
      const index = Number(match[1]);
      setExpanded((open) => (open.includes(index) ? open : [...open, index]));
      chapter.scrollIntoView();
    }
    followChapter();
    window.addEventListener("hashchange", followChapter);
    return () => window.removeEventListener("hashchange", followChapter);
  }, []);
  const { chart, profile } = result;
  const tuvi = system[0] === "tu-vi" && chart;
  const chaptersForSystem = tuvi
    ? chapters(result).slice(1)
    : [
        { title: system[1], lines: rows },
        {
          title: "Dữ liệu và phương pháp",
          lines: [
            "Tính trên máy theo giờ Việt Nam (UTC+7).",
            profile.mode === "unknown"
              ? "Chưa có giờ sinh, chỉ trình bày phần tính được từ ngày sinh."
              : "Dữ liệu được tính từ ngày và giờ sinh đã chọn.",
          ],
        },
      ];
  const pages = [
    {
      title: "Thư mở đầu",
      lines: [
        "Bạn có thể bắt đầu với câu hỏi mình muốn làm rõ, rồi tìm phần tương ứng trong mục lục.",
        "Khi đọc, hãy ghi lại những điều phù hợp với trải nghiệm và cả những điểm bạn muốn xem xét lại.",
      ],
    },
    ...chaptersForSystem,
    {
      title: "Lời kết · Sáu bước áp dụng",
      lines: [
        "1. Chọn một câu hỏi cụ thể.",
        "2. Tìm chương liên quan.",
        "3. Ghi lại căn cứ của lời luận.",
        "4. Đối chiếu với một việc đã xảy ra.",
        "5. Chọn một thay đổi nhỏ để thử.",
        "6. Hẹn ngày xem lại kết quả.",
      ],
    },
  ];
  return (
    <>
      <div className="lbs-row lbs-tools">
        <button className="primary" onClick={() => window.print()}>
          Xuất PDF
        </button>
        <button onClick={hide}>{hidden ? "Hiện tên" : "Ẩn tên"}</button>
        <details>
          <summary>Thêm …</summary>
          <div>
            <button aria-pressed={mono} onClick={() => toggle(!mono)}>
              In đen trắng
            </button>
            <button onClick={() => window.print()}>In</button>
            <button onClick={() => exportReport(content.current!, true)}>
              Mở thẻ mới
            </button>
            <button onClick={() => exportReport(content.current!, false)}>
              Tải HTML
            </button>
          </div>
        </details>
      </div>
      <section className="lbs-card lbs-report" data-mono={mono} ref={content}>
        <header>
          <h1>Luận giải {system[1]}</h1>
          {!hidden && (
            <p>
              {profile.birth.name} · {formatDate(result.dates.solar)}{" "}
              {hourLabel(profile)}
              {profile.place && " · " + profile.place}
            </p>
          )}
          <p>
            Năm xem {profile.birth.viewYear} ·{" "}
            {profile.calc_options.lunar_meridian === "utc7"
              ? "Lịch Việt Nam"
              : "Lịch Trung Quốc"}
            {tuvi ? " · " + schools[profile.calc_options.tuvi_school] : ""}
          </p>
          {tuvi && <p>{calculationNote(result, hidden)}</p>}
          {!hidden && (
            <div className="report-emblem">
              <strong>{(tuvi || result.dates).yearName}</strong>
              <p>{yearElement((tuvi || result.dates).lunar.year)}</p>
              {chart && (
                <div className="report-pillars">
                  {reading(result, "bat-tu")
                    .slice(0, 4)
                    .map((row) => {
                      const [key, value] = row.split(" · ");
                      return (
                        <div key={key}>
                          {key}
                          <b>{value}</b>
                        </div>
                      );
                    })}
                </div>
              )}
            </div>
          )}
          <p>
            Mã báo cáo · TB-{system[0].toUpperCase()}-{profile.birth.viewYear}
          </p>
          <p>
            Bản đọc dùng để tự chiêm nghiệm. Hãy đối chiếu với hoàn cảnh thực tế
            trước khi đưa ra quyết định.
          </p>
        </header>
        <nav className="report-index" aria-label="Mục lục">
          <h2>Mục lục</h2>
          <ol>
            {pages.map((p, i) => (
              <li key={i}>
                <a
                  href={"#chuong-" + i}
                  onClick={() =>
                    setExpanded((open) =>
                      open.includes(i) ? open : [...open, i],
                    )
                  }
                >
                  {p.title}
                  <span />
                  <b>{i + 3}</b>
                </a>
              </li>
            ))}
          </ol>
        </nav>
        {pages.map((page, i) => (
          <article key={i} id={"chuong-" + i} className="report-chapter">
            <h2>
              <span>{String(i + 1).padStart(2, "0")}</span> {page.title}
              <button
                type="button"
                aria-label={page.title}
                aria-expanded={expanded.includes(i)}
                onClick={() =>
                  setExpanded((open) =>
                    open.includes(i)
                      ? open.filter((id) => id !== i)
                      : [...open, i],
                  )
                }
              >
                <ChevronDown size={18} />
              </button>
            </h2>
            {i === 1 &&
              (tuvi ? (
                <div className="board-scroll">
                  <Board chart={tuvi} hidden={hidden} />
                </div>
              ) : !hidden || system[0] !== "than-so" ? (
                <Diagram id={system[0]} result={result} />
              ) : null)}
            <Lines lines={page.lines} />
          </article>
        ))}
      </section>
    </>
  );
}
