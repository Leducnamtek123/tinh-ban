"use client";
import { useState, useEffect, useRef, useMemo } from "react";
import { Board } from "../board";
import { Dialog, DialogContent, DialogTitle } from "../ui/dialog";
import { Button } from "../ui/button";
import { Checkbox } from "../ui/checkbox";
import { Input } from "../ui/input";
import { FieldError } from "../ui/field-error";
import { FormSelect } from "../ui/form-select";
import { SelectItem } from "../ui/select";
import { chartPages, otherPages, type Page } from "@/lib/lbs/book";
import { calculationNote, hourLabel } from "@/lib/lbs/chart-rules";
import { formatDate } from "@/lib/types";
import { branches } from "@/lib/lbs/systems";
import { exportReport } from "@/lib/lbs/export-report";
import type { Result } from "@/lib/lbs/compute";

function Ring({ points }: { points: number[] }) {
  const coords = branches.map((_, i) => [
    Math.sin((i * Math.PI) / 6) * 90,
    -Math.cos((i * Math.PI) / 6) * 90,
  ]);
  return (
    <svg
      viewBox="-125 -125 250 250"
      width="290"
      className="book-ring"
      aria-label="Các chi liên hệ"
    >
      <circle r="90" fill="none" stroke="#ab945d" />
      <polyline
        points={points
          .concat(points[0])
          .map((i) => coords[i].join(","))
          .join(" ")}
        fill="none"
        stroke="#9c3426"
        strokeWidth="2"
      />
      {coords.map(([x, y], i) => (
        <g key={i}>
          <circle
            cx={x}
            cy={y}
            r="4"
            fill={points.includes(i) ? "#9c3426" : "#ab945d"}
          />
          <text x={x * 1.21} y={y * 1.21 + 4} fontSize="11" textAnchor="middle">
            {branches[i]}
          </text>
        </g>
      ))}
    </svg>
  );
}
function BranchGrid({ labels, title }: { labels: string[]; title: string }) {
  return (
    <svg
      viewBox="0 0 312 242"
      role="img"
      aria-label={title}
      className="book-ring"
    >
      {labels.map((label, i) => (
        <g
          key={branches[i]}
          transform={
            "translate(" +
            ((i % 3) * 104 + 1) +
            " " +
            (Math.floor(i / 3) * 60 + 1) +
            ")"
          }
        >
          <rect
            width="100"
            height="56"
            fill={label === "—" ? "none" : "#f0e1bb"}
            rx="6"
            stroke="#aa905e"
          />
          <text x="50" y="21" fill="#604927" textAnchor="middle" fontSize="12">
            {branches[i]}
          </text>
          <text
            x="50"
            y="41"
            fill="#163c2e"
            textAnchor="middle"
            fontSize={label.length > 12 ? 9 : 13}
            fontWeight="600"
          >
            {label}
          </text>
        </g>
      ))}
    </svg>
  );
}
export function ReadingBook({
  title,
  lines,
  result,
  hidden = true,
}: {
  title: string;
  lines: string[];
  result?: Result;
  hidden?: boolean;
}) {
  const [open, show] = useState(false);
  return (
    <>
      <Button className="open-book" onClick={() => show(true)}>
        Mệnh thư
      </Button>
      {open && (
        <Book
          result={result}
          hidden={hidden}
          custom={otherPages(title, lines)}
          close={() => show(false)}
        />
      )}
    </>
  );
}
export function Book({
  result,
  custom,
  hidden,
  close,
}: {
  result?: Result;
  custom?: Page[];
  hidden: boolean;
  close: () => void;
}) {
  const pages = useMemo(() => custom ?? chartPages(result!), [custom, result]);
  const [continuous, flow] = useState(false);
  const [anonymous, hide] = useState(hidden);
  const [range, scope] = useState("all");
  const [from, setFrom] = useState("1");
  const [to, setTo] = useState(String(pages.length));
  const [mono, toggle] = useState(false);
  const valid =
    /^\d+$/.test(from) &&
    /^\d+$/.test(to) &&
    +from >= 1 &&
    +to <= pages.length &&
    +from <= +to;
  const invalid = range === "some" && !valid;
  const [index, turn] = useState(0);
  const fromScroll = useRef<number | null>(null);
  const start = useRef(0);
  const viewport = useRef<HTMLDivElement>(null);
  function move(step: number) {
    turn((n) => Math.min(pages.length - 1, Math.max(0, n + step)));
  }
  useEffect(() => {
    function keys(e: KeyboardEvent) {
      if (
        e.target instanceof Element &&
        e.target.closest(
          '[role="combobox"],[role="listbox"],[role="alertdialog"]',
        )
      )
        return;
      if (e.target instanceof HTMLInputElement || continuous) return;
      if (e.key === "ArrowRight") move(1);
      if (e.key === "ArrowLeft") move(-1);
    }
    window.addEventListener("keydown", keys);
    return () => window.removeEventListener("keydown", keys);
  });
  useEffect(() => {
    if (continuous && fromScroll.current === index) {
      fromScroll.current = null;
      return;
    }
    fromScroll.current = null;
    if (continuous)
      viewport.current?.children[index]?.scrollIntoView({ block: "start" });
    else viewport.current?.scrollTo(0, 0);
  }, [index, continuous]);
  return (
    <Dialog
      open
      onOpenChange={(v) => {
        if (!v) close();
      }}
    >
      <DialogContent
        className="lbs-popup lbs-book"
        aria-describedby={undefined}
      >
        <div className="book-head">
          <DialogTitle>Mệnh thư</DialogTitle>
          <Button
            variant="outline"
            aria-pressed={continuous}
            onClick={() => flow(!continuous)}
          >
            {continuous ? "Lật trang" : "Đọc liền"}
          </Button>
          <details className="book-export">
            <summary>Xuất và in</summary>
            <div>
              <FormSelect
                value={range}
                aria-label="Phạm vi xuất"
                onValueChange={scope}
              >
                <SelectItem value="all">Cả cuốn</SelectItem>
                <SelectItem value="one">Trang đang xem</SelectItem>
                <SelectItem value="some">Khoảng trang</SelectItem>
              </FormSelect>
              {range === "some" && (
                <>
                  <div className="lookup-filters">
                    <label>
                      Từ trang
                      <Input
                        inputMode="numeric"
                        value={from}
                        onChange={(e) => setFrom(e.target.value)}
                      />
                    </label>
                    <label>
                      Đến trang
                      <Input
                        inputMode="numeric"
                        value={to}
                        onChange={(e) => setTo(e.target.value)}
                      />
                    </label>
                  </div>
                  <FieldError
                    id="range-error"
                    message={
                      invalid
                        ? "Chọn khoảng từ 1 đến " + pages.length
                        : undefined
                    }
                  />
                </>
              )}
              {result && (
                <label>
                  <Checkbox
                    checked={anonymous}
                    onCheckedChange={(v) => hide(v === true)}
                  />{" "}
                  Ẩn tên và ngày sinh
                </label>
              )}
              <label>
                <Checkbox
                  checked={mono}
                  onCheckedChange={(v) => toggle(v === true)}
                />{" "}
                In đen trắng
              </label>
              <Button
                disabled={invalid}
                onClick={() => exportReport(viewport.current!, false, true)}
              >
                Tải HTML
              </Button>
              <Button disabled={invalid} onClick={() => window.print()}>
                In / PDF
              </Button>
            </div>
          </details>
        </div>
        <div
          ref={viewport}
          className="lbs-pages"
          data-mono={mono}
          data-flow={continuous}
          onScroll={(e) => {
            if (!continuous) return;
            const el = e.currentTarget;
            const threshold =
              el.getBoundingClientRect().top + el.clientHeight * 0.3;
            const first = Array.from(el.children).findIndex(
              (article) => article.getBoundingClientRect().bottom > threshold,
            );
            const page =
              el.scrollTop + el.clientHeight >= el.scrollHeight - 1
                ? pages.length - 1
                : first;
            if (page >= 0 && page !== index) {
              fromScroll.current = page;
              turn(page);
            }
          }}
          onTouchStart={(e) => (start.current = e.touches[0].clientX)}
          onTouchEnd={(e) => {
            const diff = start.current - e.changedTouches[0].clientX;
            if (!continuous && Math.abs(diff) > 60) move(Math.sign(diff));
          }}
        >
          {pages.map((page, i) => (
            <article
              key={i}
              data-cover={i === 0}
              data-system={page.cover}
              data-open={continuous || i === index}
              data-skip={
                range === "one"
                  ? i !== index
                  : range === "some" && valid && (i + 1 < +from || i + 1 > +to)
              }
            >
              {i === 0 && (
                <svg
                  aria-hidden="true"
                  viewBox="-100 -100 200 200"
                  width="155"
                  fill="none"
                  stroke="currentColor"
                >
                  <circle r="93" />
                  <circle r="85" />
                  {branches.map((b, j) => (
                    <g key={b} transform={"rotate(" + j * 30 + ")"}>
                      <path
                        d={
                          page.cover === "Phương Tây"
                            ? "M0 -85V-79 M0 -52L15 -15L-15 -15Z"
                            : page.cover === "Phương Đông"
                              ? "M0 -85V-79 M0 -52L18 -32L0 0L-18 -32Z"
                              : page.cover === "Bẩm sinh"
                                ? "M0 -85V-79 M0 -50Q22 -30 0 0Q-10 -25 0 -50"
                                : "M0 -85 L0 -79 M0 -51 Q39 -22 0 0 Q-39 -22 0 -51Z"
                        }
                      />
                      <text
                        y="-61"
                        fontSize="11"
                        stroke="none"
                        fill="currentColor"
                        textAnchor="middle"
                      >
                        {b}
                      </text>
                    </g>
                  ))}
                </svg>
              )}
              <h2>{page.title}</h2>
              {i === 0 && result && !anonymous && (
                <>
                  <h3>{result.profile.birth.name}</h3>
                  {!custom && (
                    <p>
                      {formatDate(result.dates.solar)} ·{" "}
                      {hourLabel(result.profile)}
                      <br />
                      {calculationNote(result, false)}
                    </p>
                  )}
                </>
              )}
              {i === 1 && result?.chart && !custom && (
                <div className="board-scroll">
                  <Board
                    chart={result.chart!}
                    hidden={anonymous}
                    onSelect={(name) => {
                      const n = pages.findIndex((p) => p.title === name);
                      if (n >= 0) turn(n);
                    }}
                  />
                </div>
              )}
              {page.labels && (
                <BranchGrid labels={page.labels} title={page.title} />
              )}
              {page.points && <Ring points={page.points} />}
              {(anonymous && i === 0 ? [] : page.lines).map((line, n) => (
                <p
                  key={n}
                  className={page.title === "Ghi chú" ? "note-line" : undefined}
                >
                  {line}
                </p>
              ))}
              <small>
                {i + 1} / {pages.length}
              </small>
            </article>
          ))}
        </div>
        <div className="lbs-row">
          <button
            aria-label="Trang trước"
            disabled={!index}
            onClick={() => move(-1)}
          >
            ‹
          </button>
          <FormSelect
            aria-label="Mục lục"
            value={index}
            onValueChange={(value) => turn(Number(value))}
          >
            {pages.map((p, i) => (
              <SelectItem value={String(i)} key={i}>
                {i + 1}. {p.title}
              </SelectItem>
            ))}
          </FormSelect>
          <button
            aria-label="Trang sau"
            disabled={index === pages.length - 1}
            onClick={() => move(1)}
          >
            ›
          </button>
          <button disabled={invalid} onClick={() => window.print()}>
            {range === "all" ? "In cả cuốn" : "In"}
          </button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
