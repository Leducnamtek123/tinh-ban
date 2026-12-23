"use client";
import { useRef } from "react";
import { Board } from "../board";
import { formatDate } from "@/lib/types";
import type { Result } from "@/lib/lbs/compute";
import { chapters } from "@/lib/lbs/tuvi";
import { schools } from "@/lib/lbs/systems";
import { Lines } from "./reader";
import { Diagram } from "./diagrams";

// Export the rendered document only. React has already escaped profile text.
function exportReport(source: HTMLElement, newTab: boolean) {
  const copy = source.cloneNode(true) as HTMLElement;
  copy.querySelectorAll("button,select").forEach((el) => el.remove());
  const styles = [
    ...document.querySelectorAll<HTMLLinkElement>('link[rel="stylesheet"]'),
  ]
    .map((link) => {
      try {
        return [...(link.sheet?.cssRules || [])]
          .map((rule) => rule.cssText)
          .join("\n");
      } catch {
        return "";
      }
    })
    .join("\n");
  const html =
    '<!doctype html><html lang="vi"><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>Luận giải Tinh Bàn</title><style>' +
    styles +
    '</style><body><main class="lbs">' +
    copy.outerHTML +
    "</main></body></html>";
  const url = URL.createObjectURL(
    new Blob([html], { type: "text/html;charset=utf-8" }),
  );
  if (newTab) window.open(url, "_blank", "noopener,noreferrer");
  else {
    const link = document.createElement("a");
    link.href = url;
    link.download = "luan-giai.html";
    link.click();
  }
  setTimeout(() => URL.revokeObjectURL(url), 60000);
}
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
      <section className="lbs-card lbs-report" ref={content}>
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
