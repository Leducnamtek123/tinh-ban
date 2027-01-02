"use client";
import { useAccount } from "../account/google-login";
import { FormSelect } from "../ui/form-select";
import { SelectItem } from "../ui/select";
import { useState, useEffect } from "react";
import { elements, dignity } from "@/lib/lbs/stars";
import { Board } from "../board";
import { Options, ZiPeriod } from "./birth";
import { ChartComparison } from "./chart-comparison";
import { calculationNote, chartPatterns } from "@/lib/lbs/chart-rules";
import { reading } from "@/lib/lbs/readings";
import { majorStar } from "@/lib/lbs/stars";
import { Book } from "./book";
import { downloadBoard } from "@/lib/lbs/png";
import {
  annotations,
  annual,
  schoolReading,
  annualTopics,
  annualReading,
  topicText,
} from "@/lib/lbs/tuvi";
import { topics, schools, branches, stems } from "@/lib/lbs/systems";
import { Topics } from "./topics";
import { preferences } from "@/lib/lbs/preferences";
import { tuDien, type MucTuDien } from "@/lib/lbs/dictionary/tu-dien";
import { TermDialog } from "./dictionary";
import { detailsFor } from "@/lib/lbs/chart-details";
import { docDaiVan, hoaGiai } from "@/lib/lbs/dictionary/dai-van-hoa-giai";
import { yearElement } from "@/lib/lbs/readings";
import {
  overview,
  palaceReading,
  chartLords,
  originPalace,
} from "@/lib/lbs/interpretation";
import { excluded } from "@/lib/lbs/ai-bridge";
import type { Result } from "@/lib/lbs/compute";
import type { Profile } from "@/lib/lbs/systems";
import { MobileDock } from "./mobile-dock";
import { cucMenh } from "@/lib/lbs/dictionary/la-so-them";
import {
  LayoutGrid,
  ScrollText,
  BookOpen,
  Calendar,
  Compass,
  ChevronLeft,
  ChevronRight,
  Ellipsis,
} from "lucide-react";

export function ReadingLines({
  lines,
  result,
  group,
}: {
  lines: string[];
  result: Result;
  group: string;
}) {
  const [entry, show] = useState<MucTuDien>();
  const side = group === "Phương Tây" ? "tay" : "dong";
  const terms = tuDien()
    .filter((t) => t.he === side || t.he === "chung")
    .sort((a, b) => b.ten.length - a.ten.length);
  const options = terms.map((t) =>
    t.ten.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"),
  );
  const pattern = new RegExp(
    "(?<![\\p{L}\\p{N}])(" + options.join("|") + ")(?![\\p{L}\\p{N}])",
    "giu",
  );
  return (
    <>
      {lines.map((line, i) => (
        <p key={i}>
          {line.split(pattern).map((word, j) => {
            if (j % 2 === 0) return word;
            const term = terms.find(
              (t) => t.ten.toLowerCase() === word.toLowerCase(),
            );
            return (
              <button
                type="button"
                key={j}
                className="lookup-word"
                onClick={() => show(term)}
              >
                {word}
              </button>
            );
          })}
        </p>
      ))}
      {entry && (
        <TermDialog
          term={entry}
          result={result}
          close={() => show(undefined)}
          link
        />
      )}
    </>
  );
}
export function Lines({ lines }: { lines: string[] }) {
  return (
    <>
      {lines.map((line, i) => (
        <p key={i}>{line}</p>
      ))}
    </>
  );
}
export function TuVi({
  result,
  update,
  openCopy,
  hidden,
}: {
  result: Result;
  update: (p: Profile) => void;
  openCopy: (copy: Result) => void;
  hidden: boolean;
}) {
  const chart = result.chart!;
  const profile = result.profile;
  const [selected, pick] = useState("Mệnh");
  const [month, chooseMonth] = useState(0);
  const [comparing, compare] = useState(false);
  const house = chart.houses.find((h) => h.title === selected)!;
  const [general, readGeneral] = useState(false);
  const { user } = useAccount();
  const [book, showBook] = useState(
    () => preferences(user?.subject).first === "menh-thu",
  );
  const [tab, select] = useState(() =>
    preferences(user?.subject).first === "dai-van" ? 3 : 0,
  );
  const [topic, choose] = useState(0);
  const [annualTopic, chooseAnnual] = useState(0);
  const [term, lookup] = useState("");
  const [group, byGroup] = useState(true);
  const { lord, bodyLord } = chartLords(chart);
  const info = detailsFor(result);
  const monthIndex = info!.them.cung.findIndex((c) => c.thang === month);
  const monthly = chart.houses[monthIndex];
  const patterns = chartPatterns(chart);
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
  const tabs = [
    "Lá số",
    "Luận cung",
    "Mệnh thư",
    "Đại vận",
    "Chuyên đề",
    "Tiểu vận",
  ];
  function changeTab(index: number) {
    if (index === 2) return showBook(true);
    select(index);
    requestAnimationFrame(() =>
      document
        .querySelector(index === 5 ? ".annual-period" : ".lbs-reading")
        ?.scrollIntoView(),
    );
  }
  return (
    <div className={present ? "lbs-present" : wide ? "lbs-wide" : ""}>
      {!present && !wide && (
        <MobileDock
          active={tab}
          items={tabs.map((name, i) => ({
            name,
            icon: [
              LayoutGrid,
              ScrollText,
              BookOpen,
              Calendar,
              Compass,
              Calendar,
            ][i],
            select: () => changeTab(i),
          }))}
        />
      )}
      <div className="lbs-tabs">
        {tabs.map((name, i) => (
          <button
            key={name}
            aria-pressed={i === tab}
            onClick={() => changeTab(i)}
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
        {tab === 0 && (
          <FormSelect
            className="view-month"
            aria-label="Tháng xem âm lịch"
            value={month}
            onValueChange={(v) => chooseMonth(Number(v))}
          >
            <SelectItem value="0">Cả năm</SelectItem>
            {branches.map((_, i) => (
              <SelectItem key={i} value={String(i + 1)}>
                Tháng {i + 1}
              </SelectItem>
            ))}
          </FormSelect>
        )}
        <details>
          <summary aria-label="Tùy chọn lá số">
            <Ellipsis />
          </summary>
          <div
            onClick={(e) =>
              e.currentTarget.closest("details")?.removeAttribute("open")
            }
          >
            <button aria-pressed={group} onClick={() => byGroup(!group)}>
              {group ? "Màu theo ngũ hành" : "Màu theo nhóm sao"}
            </button>
            <button aria-pressed={moving} onClick={() => toggle(!moving)}>
              Sao lưu · L
            </button>
            <button
              onClick={() =>
                downloadBoard(result, hidden, annotations(result, moving, foot))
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
      {comparing && !hidden && (
        <ChartComparison
          result={result}
          close={() => compare(false)}
          openCopy={openCopy}
        />
      )}
      {tab === 0 && (
        <>
          {monthly && (
            <div className="monthly-house">
              <span role="status">
                Tháng {month} âm · {monthly.title} tại {monthly.branch}
              </span>
              <button
                onClick={() => {
                  pick(monthly.title);
                  readGeneral(false);
                  changeTab(1);
                }}
              >
                Đọc cung
              </button>
            </div>
          )}
          {profile.birth.hour === 0 && (
            <p className="day-rule">{calculationNote(result, hidden)}</p>
          )}
          <div className="board-scroll" data-simple={simple} data-foot={foot}>
            <Board
              chart={chart}
              lookup={lookup}
              byGroup={group}
              facts={
                hidden
                  ? []
                  : [
                      ["Năm sinh", chart.yearName],
                      ["Tuổi mụ", String(chart.age)],
                      [
                        "Cục và Mệnh",
                        cucMenh(chart.cuc, yearElement(chart.lunar.year)) ||
                          "Chưa tính",
                      ],
                      [
                        "Thuận nghịch",
                        (chart.lunar.year % 2 === 0) ===
                        (profile.birth.gender === "nam")
                          ? "Thuận lý"
                          : "Nghịch lý",
                      ],
                      ["Bản mệnh", yearElement(chart.lunar.year)],
                      ["Tháng · Ngày", chart.monthName + " · " + chart.dayName],
                      ["Mệnh · Thân chủ", lord + " · " + bodyLord],
                      ["Lai nhân", originPalace(chart)?.title ?? "Chưa tính"],
                      [
                        "Tiểu hạn",
                        chart.houses.find((h) => h.yearly)?.title ??
                          "Chưa tính",
                      ],
                    ]
              }
              annotations={annotations(result, moving, foot)}
              selected={monthly?.title ?? selected}
              hidden={hidden}
              onSelect={(v) => {
                readGeneral(false);
                pick(v);
                changeTab(1);
              }}
            />
          </div>
          {!hidden && (
            <div className="chart-actions">
              <button onClick={() => compare(true)}>
                Đối chiếu giờ và quy tắc
              </button>
            </div>
          )}
          <details className="chart-basis">
            <summary>Căn cứ lập số và Tứ Hóa</summary>
            <p>{calculationNote(result, hidden)}</p>
            <p>
              Lịch{" "}
              {profile.calc_options.lunar_meridian === "utc7"
                ? "Việt Nam (UTC+7)"
                : "Trung Quốc (UTC+8)"}{" "}
              · {schools[profile.calc_options.tuvi_school]}. Giờ sinh theo
              UTC+7. Năm Tử Vi theo năm âm lịch.
            </p>
            <p>
              Chủ Mệnh {lord} và Chủ Thân {bodyLord} tra theo chi năm{" "}
              {chart.yearName.split(" ")[1]}. Độ sáng tra theo sao và địa chi
              trên bảng Nam phái.
            </p>
            <p>
              Đẩu Quân tính từ Thái Tuế tại {branches[info!.them.lnChi]}, đếm
              ngược tới tháng sinh rồi đếm thuận tới giờ sinh. Tháng Giêng ở{" "}
              {branches[info!.them.thangMotChi]}.
            </p>
            <h3>Tứ Hóa theo can năm sinh</h3>
            <ReadingLines
              group="Tử Vi"
              result={result}
              lines={chart.houses.flatMap((h) =>
                h.transformations.map((t) => h.title + " · " + t),
              )}
            />
          </details>
          <details>
            <summary>Cách cục và bộ sao · {patterns.length}</summary>
            {patterns.length ? (
              <ReadingLines group="Tử Vi" result={result} lines={patterns} />
            ) : (
              <p>Chưa gặp bộ sao nào trong danh mục đang xét.</p>
            )}
          </details>
          {!hidden && (
            <details>
              <summary>Đối chiếu Tứ Trụ</summary>
              <p>
                Tứ Trụ dùng ngày sinh gốc và đổi năm tại Lập Xuân. Mốc đổi ngày
                ở trên chỉ áp dụng cho Tử Vi.
              </p>
              <Lines lines={reading(result, "bat-tu")} />
            </details>
          )}
          {term && (
            <TermDialog
              result={result}
              term={term}
              close={() => lookup("")}
              read={(v) => {
                readGeneral(false);
                pick(v);
                changeTab(1);
              }}
            />
          )}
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
            Hóa đại vận.{" "}
            {group
              ? "Màu xanh chỉ nhóm hỗ trợ, đỏ chỉ nhóm cần để ý."
              : "Dấu + chỉ Dương, dấu − chỉ Âm."}{" "}
            Chạm tên sao hoặc cung để tra nghĩa. Chạm nền ô để đọc cung. Tháng
            hạn tính theo Đẩu Quân.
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
              <ReadingLines
                group="Tử Vi"
                result={result}
                lines={palaceReading(chart, house)}
              />
              {!excluded.includes(house.title) && (
                <details>
                  <summary>Căn cứ luận cung {house.title}</summary>
                  <p>
                    Chính tinh tại {house.branch} ·{" "}
                    {house.major
                      .map((s) => majorStar(s, house.branch).label)
                      .join(", ") || "Vô chính diệu"}
                  </p>
                  <p>
                    Đọc theo {schools[profile.calc_options.tuvi_school]} · Từ
                    điển Tinh Bàn
                  </p>
                  <ReadingLines
                    group="Tử Vi"
                    result={result}
                    lines={schoolReading(result, house)}
                  />
                </details>
              )}
            </>
          )}
          <button onClick={() => select(0)}>Về thiên bàn</button>
        </>
      )}
      {(tab === 3 || tab === 5) && (
        <>
          <details open>
            <summary>Đại vận · {chart.houses.length} chặng</summary>
            {docDaiVan(chart, info).map((p) => (
              <details key={p.chi} open={p.dangDi}>
                <summary>
                  {p.tuoi.join("–")} tuổi · {p.cung} · {p.nam?.join("–")}{" "}
                  {p.dangDi && " · Đang đi"}
                </summary>
                <p>{p.loi}</p>
                {!p.khongLuan && (
                  <>
                    <p>
                      {p.chinh.join(", ") || "Vô chính diệu"} · Chiếu từ{" "}
                      {p.chieu} · Hội {p.hoi.join(", ")}
                    </p>
                    <p>{p.hoa.map((x) => x.hoa + " · " + x.sao).join(", ")}</p>
                  </>
                )}
              </details>
            ))}
          </details>
          <details>
            <summary>Hóa giải</summary>
            {hoaGiai(chart, info).map((p, i) => (
              <section key={i}>
                <h3>
                  {p.cung} ·{" "}
                  {p.lop === "nam"
                    ? "Năm xem"
                    : p.lop === "goc"
                      ? "Lá số gốc"
                      : "Đại vận"}
                </h3>
                <p>{p.ly}</p>
                <Lines lines={p.viec} />
              </section>
            ))}
          </details>
          <h2 className="annual-period">Tiểu vận</h2>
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
          <Topics result={result} />
          <details>
            <summary>Đối chiếu theo năm xem</summary>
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
          </details>
        </>
      )}
      <details>
        <summary>
          Huyền học · {schools[profile.calc_options.tuvi_school]}
        </summary>
        <div className="lbs-fields">
          {profile.mode === "branch" && profile.birth.hour === 0 && (
            <ZiPeriod
              value={profile.zi_period}
              change={(zi_period) => update({ ...profile, zi_period })}
            />
          )}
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
