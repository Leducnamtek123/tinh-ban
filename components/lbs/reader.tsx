"use client";
import { FormSelect } from "../ui/form-select";
import { SelectItem } from "../ui/select";
import { useState, useEffect, useRef } from "react";
import { elements, dignity } from "@/lib/lbs/stars";
import { Board } from "../board";
import { Options } from "./birth";
import { Dialog, DialogContent, DialogTitle } from "../ui/dialog";
import { downloadBoard } from "@/lib/lbs/png";
import {
  annotations,
  annual,
  chapters,
  schoolReading,
  annualTopics,
  annualReading,
  topicText,
} from "@/lib/lbs/tuvi";
import { topics, schools, branches, stems } from "@/lib/lbs/systems";
import { overview, palaceReading } from "@/lib/lbs/interpretation";
import { excluded } from "@/lib/lbs/ai-bridge";
import type { Result } from "@/lib/lbs/compute";
import type { Profile } from "@/lib/lbs/systems";
import { ChevronLeft, ChevronRight, Ellipsis } from "lucide-react";

export function Lines({ lines }: { lines: string[] }) {
  return (
    <>
      {lines.map((line, i) => (
        <p key={i}>{line}</p>
      ))}
    </>
  );
}
function Book({
  result,
  hidden,
  close,
}: {
  result: Result;
  hidden: boolean;
  close: () => void;
}) {
  const pages = chapters(result);
  const [index, turn] = useState(0);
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
      if (e.key === "ArrowRight") move(1);
      if (e.key === "ArrowLeft") move(-1);
    }
    window.addEventListener("keydown", keys);
    return () => window.removeEventListener("keydown", keys);
  });
  useEffect(() => {
    viewport.current?.scrollTo(0, 0);
  }, [index]);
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
        <DialogTitle>Mệnh thư</DialogTitle>
        <div
          ref={viewport}
          className="lbs-pages"
          onTouchStart={(e) => (start.current = e.touches[0].clientX)}
          onTouchEnd={(e) => {
            const diff = start.current - e.changedTouches[0].clientX;
            if (Math.abs(diff) > 60) move(Math.sign(diff));
          }}
        >
          {pages.map((page, i) => (
            <article key={i} data-open={i === index}>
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
                      <path d="M0 -85 L0 -79 M0 -51 Q39 -22 0 0 Q-39 -22 0 -51Z" />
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
              {i === 0 && !hidden && <h3>{result.profile.birth.name}</h3>}
              {i === 1 && (
                <div className="board-scroll">
                  <Board
                    chart={result.chart!}
                    hidden={hidden}
                    onSelect={(name) => {
                      const n = pages.findIndex((p) => p.title === name);
                      if (n >= 0) turn(n);
                    }}
                  />
                </div>
              )}
              <Lines lines={page.lines} />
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
          <button onClick={() => window.print()}>In cả cuốn</button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
export function TuVi({
  result,
  update,
  hidden,
}: {
  result: Result;
  update: (p: Profile) => void;
  hidden: boolean;
}) {
  const chart = result.chart!;
  const profile = result.profile;
  const [selected, pick] = useState("Mệnh");
  const house = chart.houses.find((h) => h.title === selected)!;
  const [general, readGeneral] = useState(false);
  const [book, showBook] = useState(false);
  const [tab, select] = useState(0);
  const [topic, choose] = useState(0);
  const [annualTopic, chooseAnnual] = useState(0);
  const [moving, toggle] = useState(false);
  const [simple, simplify] = useState(false);
  const [wide, expand] = useState(false);
  const [present, project] = useState(false);
  const [foot, showFoot] = useState(true);
  const first = chart.houses.find((h) => h.activePeriod)?.periodStart;
  const start = first ? chart.lunar.year + first - 1 : chart.viewYear;
  function year(value: number) {
    update({ ...profile, birth: { ...profile.birth, viewYear: value } });
  }
  useEffect(() => {
    function key(e: KeyboardEvent) {
      if (
        book ||
        e.ctrlKey ||
        e.metaKey ||
        e.altKey ||
        e.target instanceof HTMLInputElement ||
        e.target instanceof HTMLTextAreaElement ||
        (e.target instanceof Element &&
          e.target.closest(
            '[role="combobox"],[role="listbox"],[role="alertdialog"]',
          )) ||
        document.querySelector('[role="dialog"]')
      )
        return;
      switch (e.key.toLowerCase()) {
        case "escape":
          project(false);
          expand(false);
          break;
        case "l":
          toggle((v) => !v);
          break;
        case "p":
          project((v) => !v);
          break;
        case "b":
          simplify((v) => !v);
          break;
        case "c":
          showFoot((v) => !v);
          break;
        case "f":
          expand((v) => !v);
          break;
      }
    }
    window.addEventListener("keydown", key);
    return () => window.removeEventListener("keydown", key);
  }, [book]);
  const tabs = ["Lá số", "Luận cung", "Mệnh thư", "Tiểu vận", "Chuyên đề"];
  return (
    <div className={present ? "lbs-present" : wide ? "lbs-wide" : ""}>
      <div className="lbs-tabs">
        {tabs.map((name, i) => (
          <button
            key={name}
            aria-pressed={i === tab}
            onClick={() => (i === 2 ? showBook(true) : select(i))}
          >
            {name}
          </button>
        ))}
      </div>
      <div className="lbs-row lbs-year">
        <button
          aria-label="Năm trước"
          onClick={() => year(chart.viewYear - 1)}
          disabled={chart.viewYear <= Math.max(chart.lunar.year, 1900)}
        >
          <ChevronLeft size={16} />
        </button>
        <FormSelect
          aria-label="Năm xem vận hạn"
          onValueChange={(value) => year(+value)}
          value={chart.viewYear}
        >
          {Array.from(
            { length: 2200 - Math.max(chart.lunar.year, 1900) },
            (_, i) => 2199 - i,
          )
            .reverse()
            .map((y) => (
              <SelectItem value={String(y)} key={y}>
                {y} · {stems[(y + 6) % 10]} {branches[(y + 8) % 12]}
              </SelectItem>
            ))}
        </FormSelect>
        <button
          aria-label="Năm sau"
          onClick={() => year(chart.viewYear + 1)}
          disabled={chart.viewYear === 2199}
        >
          <ChevronRight size={16} />
        </button>
        <details>
          <summary aria-label="Tùy chọn lá số">
            <Ellipsis />
          </summary>
          <div
            onClick={(e) =>
              e.currentTarget.closest("details")?.removeAttribute("open")
            }
          >
            <button aria-pressed={moving} onClick={() => toggle(!moving)}>
              Sao lưu · L
            </button>
            <button
              onClick={() =>
                downloadBoard(chart, hidden, annotations(result, moving, foot))
              }
            >
              Tải ảnh PNG
            </button>
            <button onClick={() => simplify(!simple)}>
              {simple ? "Đủ chữ" : "Bớt chữ"} · B
            </button>
            <button aria-pressed={foot} onClick={() => showFoot(!foot)}>
              Chân cung · C
            </button>
            <button onClick={() => expand(!wide)}>Toàn màn hình · F</button>
            <button onClick={() => project(!present)}>Trình chiếu · P</button>
            <button onClick={() => window.print()}>In / PDF</button>
          </div>
        </details>
        {(present || wide) && (
          <button
            onClick={() => {
              project(false);
              expand(false);
            }}
          >
            Đóng
          </button>
        )}
      </div>
      {tab === 0 && (
        <>
          <div className="board-scroll" data-simple={simple} data-foot={foot}>
            <Board
              chart={chart}
              annotations={annotations(result, moving, foot)}
              selected={selected}
              hidden={hidden}
              onSelect={(v) => {
                readGeneral(false);
                pick(v);
                select(1);
              }}
            />
          </div>
          <details>
            <summary>Chú giải thiên bàn</summary>
            <p>
              {Object.entries(dignity)
                .map(([code, title]) => code + " · " + title)
                .join("　")}
            </p>
            <p>
              {Object.entries(elements).map(([element, color]) => (
                <strong key={element} style={{ color }}>
                  {element}　
                </strong>
              ))}
            </p>
            ĐV là đại vận, LN là lưu niên, TH là tiểu hạn. Đường liền nối tam
            hợp, đường đứt nối cung xung chiếu. L. là Tứ Hóa năm xem, ĐV. là Tứ
            Hóa đại vận. Chạm cung để đọc.
          </details>
        </>
      )}
      {tab === 1 && (
        <>
          <div className="lbs-row">
            <button aria-pressed={!general} onClick={() => readGeneral(false)}>
              Theo cung
            </button>
            <button aria-pressed={general} onClick={() => readGeneral(true)}>
              Tổng quan mệnh cục
            </button>
          </div>
          {general ? (
            <Lines lines={overview(chart)} />
          ) : (
            <>
              <FormSelect
                aria-label="Cung cần đọc"
                value={selected}
                onValueChange={(value) => pick(value)}
              >
                {chart.houses.map((h) => (
                  <SelectItem key={h.title} value={h.title}>
                    {h.title}
                  </SelectItem>
                ))}
              </FormSelect>
              <h2>
                {house.title} · {house.stemBranch}
              </h2>
              <p>
                {[
                  ...house.major,
                  ...house.minor,
                  ...house.transformations,
                ].join(" · ")}
              </p>
              <Lines lines={palaceReading(chart, house)} />
            </>
          )}
          <button onClick={() => select(0)}>Về thiên bàn</button>
        </>
      )}
      {tab === 3 && (
        <>
          {!first && (
            <p>Năm này nằm ngoài đại vận đã tính. Hiển thị từ năm xem.</p>
          )}
          {Array.from({ length: 10 }, (_, i) => start + i)
            .filter((y) => y >= 1900 && y <= 2199)
            .map((y) => (
              <section key={y}>
                <p>{annual(result, y)}</p>
                <button
                  onClick={() => {
                    year(y);
                    select(0);
                  }}
                >
                  Xem năm {y}
                </button>
              </section>
            ))}
        </>
      )}
      {tab === 4 && (
        <>
          <label>
            Chuyên đề năm {chart.viewYear}
            <FormSelect
              aria-label="Chuyên đề"
              value={annualTopic}
              onValueChange={(value) => chooseAnnual(+value)}
            >
              {annualTopics.map(([title], i) => (
                <SelectItem key={title} value={String(i)}>
                  {title}
                </SelectItem>
              ))}
            </FormSelect>
          </label>
          <Lines lines={annualReading(result, annualTopic)} />
          <h3>Luận theo chủ đề</h3>
          <TopicChooser value={topic} choose={choose} />
          <Lines lines={topicText(chart, topic)} />
          <p>{annual(result, chart.viewYear)}</p>
        </>
      )}
      <details>
        <summary>
          Huyền học · {schools[profile.calc_options.tuvi_school]}
        </summary>
        <div className="lbs-fields">
          <Options
            settings={profile.calc_options}
            change={(calc_options) => update({ ...profile, calc_options })}
          />
        </div>
        <details>
          <summary>Quy tắc từng trường phái</summary>
          <p>
            Nam phái và Vân Đằng dùng vị trí sao cùng Tứ Hóa năm sinh. Tam Hợp
            xét cung đang chọn, hai cung hợp và cung đối diện.
          </p>
          <p>
            Tứ Hóa phái lấy can từng cung để tìm sao hóa và cung nhận, kèm tự
            hóa và cung xung Kỵ. Khâm Thiên xét thêm lai nhân, hóa ra từ chính
            cung và hóa về phía đối cung.
          </p>
          <p>Trung Châu chưa có bộ tính riêng.</p>
        </details>
        {!excluded.includes(selected) && (
          <Lines lines={schoolReading(result, house)} />
        )}
      </details>
      {book && (
        <Book result={result} hidden={hidden} close={() => showBook(false)} />
      )}
    </div>
  );
}
export function TopicChooser({
  value,
  choose,
}: {
  value: number;
  choose: (v: number) => void;
}) {
  return (
    <FormSelect
      aria-label="Chủ đề"
      value={value}
      onValueChange={(value) => choose(+value)}
    >
      {topics.map(([title], i) => (
        <SelectItem value={String(i)} key={title}>
          {title}
        </SelectItem>
      ))}
    </FormSelect>
  );
}
