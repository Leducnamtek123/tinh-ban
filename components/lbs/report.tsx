"use client";
import { useState, useRef } from "react";
import { Board } from "../board";
import { formatDate } from "@/lib/types";
import type { Result } from "@/lib/lbs/compute";
import { chapters } from "@/lib/lbs/tuvi";
import { schools } from "@/lib/lbs/systems";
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
  const [mono, toggle] = useState(false);
  const content = useRef<HTMLElement>(null);
  const { chart, profile } = result;
  const tuvi = system[0] === "tu-vi" && chart;
  const pages = tuvi
    ? chapters(result).slice(1)
    : [{ title: system[1], lines: rows }];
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
              {profile.time}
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
          {tuvi && (
            <>
              <h2>Mục lục</h2>
              <ol>
                {pages.map((p, i) => (
                  <li key={i}>
                    <a href={"#chuong-" + i}>{p.title}</a>
                  </li>
                ))}
              </ol>
            </>
          )}
        </header>
        {pages.map((page, i) => (
          <article key={i} id={"chuong-" + i}>
            <h2>{page.title}</h2>
            {i === 0 &&
              (tuvi ? (
                <div className="board-scroll">
                  <Board chart={tuvi} hidden={hidden} />
                </div>
              ) : (
                <Diagram id={system[0]} result={result} />
              ))}
            <Lines lines={page.lines} />
          </article>
        ))}
      </section>
    </>
  );
}
