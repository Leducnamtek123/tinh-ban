"use client";
import { useCallback, useEffect, useRef, useState } from "react";
import { prepare } from "@/lib/lbs/entry";
import Link from "next/link";
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  CalendarRange,
  Eye,
  EyeOff,
  Info,
  Printer,
} from "lucide-react";
import { Board } from "./board";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  formatDate,
  type Chart,
  type Birth,
  type Evidence,
  type ThemeId,
} from "@/lib/types";
import { FolioReadings } from "./folios/readings";
import { ChartChat } from "./assistant/chat";
import { folios } from "./folios/catalog";
export function ChartReader({
  chart,
  sample = false,
  birth,
}: {
  chart: Chart;
  birth: Birth;
  sample?: boolean;
}) {
  const [sel, select] = useState("Mệnh");
  const [tab, setTab] = useState("cung");
  const [openedChat, markChatOpened] = useState(false);
  useEffect(() => {
    if (tab === "ai") markChatOpened(true);
  }, [tab]);
  const [hidden, hide] = useState(false);
  const [trace, setTrace] = useState<{
    source: Evidence;
    topic: ThemeId | "assistant";
  } | null>(null);
  const returnButton = useRef<HTMLButtonElement | null>(null);
  const clearTrace = useCallback(() => {
    setTrace(null);
    returnButton.current = null;
  }, []);
  function fromReading(
    source: Evidence,
    topic: ThemeId | "assistant",
    trigger: HTMLButtonElement,
  ) {
    returnButton.current = trigger;
    setTrace({ source, topic });
    select(source.palace);
    setTab("cung");
    requestAnimationFrame(() => {
      document.getElementById("giai-cung")?.focus({ preventScroll: true });
      document
        .getElementById(
          matchMedia("(max-width:820px)").matches ? "giai-cung" : "thien-ban",
        )
        ?.scrollIntoView({ block: "start" });
    });
  }
  function openChat() {
    setTab("ai");
    setTrace(null);
    requestAnimationFrame(() => {
      document.getElementById("giai-cung")?.scrollIntoView({ block: "start" });
      document.getElementById("chat-question")?.focus({ preventScroll: true });
    });
  }
  useEffect(() => {
    const sync = () => {
      if (location.hash === "#tro-ly") openChat();
    };
    sync();
    window.addEventListener("hashchange", sync);
    return () => window.removeEventListener("hashchange", sync);
  }, []);
  const cited = (star: string) =>
    trace?.source.stars.some((s) => s === star || s.startsWith(star + " · "));
  const h = chart.houses.find((x) => x.title === sel)!;
  const selectedIndex = chart.houses.indexOf(h);
  const related = (offset: number) =>
    chart.houses[(selectedIndex + offset) % 12];
  const period = chart.houses.find((x) => x.activePeriod);
  const yearly = chart.houses.find((x) => x.yearly)!;
  function go(s: string) {
    setTrace(null);
    select(s);
    setTab("cung");
    if (matchMedia("(max-width: 820px)").matches)
      requestAnimationFrame(() =>
        document
          .getElementById("giai-cung")
          ?.scrollIntoView({ block: "start" }),
      );
  }
  return (
    <div className="shell reader">
      <Link className="back" href={sample ? "/" : "/?sua=1#nhap-lieu"}>
        <ArrowLeft size={15} />
        {sample ? "Lập lá số của bạn" : "Sửa thông tin sinh"}
      </Link>
      <div className="reader-head">
        <div>
          <p className="kicker">
            {sample ? "Lá số tham khảo" : "Kết quả lập lá số"}
          </p>
          <h1>{hidden ? "Lá số Tử Vi" : chart.name || "Lá số của bạn"}</h1>
          <p>
            {chart.polarity} · {chart.yearName} · {chart.cuc}
          </p>
        </div>
        <div className="actions">
          <Button
            variant="outline"
            aria-pressed={hidden}
            onClick={() => hide(!hidden)}
          >
            {hidden ? <Eye /> : <EyeOff />}
            {hidden ? "Hiện tên, ngày sinh" : "Ẩn tên, ngày sinh"}
          </Button>
          <Button variant="outline" onClick={openChat}>
            Hỏi trợ lý
          </Button>
          <Button onClick={() => window.print()}>
            <Printer />
            In lá số
          </Button>
        </div>
      </div>
      <Link
        className="quick-entry"
        href="/ho-so"
        onClick={() => prepare({ birth })}
      >
        Xem hồ sơ 360 <ArrowRight size={15} />
      </Link>
      {chart.themes?.length > 0 && (
        <FolioReadings
          themes={chart.themes}
          onEvidence={fromReading}
          onTopicChange={clearTrace}
        />
      )}
      <div className="read-layout" id="thien-ban">
        <section className="panel chart-pane">
          <div className="chart-label">
            <h2>Thiên bàn 12 cung</h2>
            <span>Năm xem {chart.viewYear}</span>
          </div>

          <div
            className="board-scroll"
            tabIndex={0}
            role="region"
            aria-label="Thiên bàn đủ 12 cung"
          >
            <Board chart={chart} hidden={hidden} selected={sel} onSelect={go} />
          </div>
          <div className="ink-key">
            <span>Chính tinh</span>
            <span>Phụ tinh</span>
            <span>Tứ Hóa</span>
          </div>
          <details className="atlas-guide">
            <summary>Cách đọc ký hiệu trên bàn</summary>
            <dl>
              <div>
                <dt>Chính tinh</dt>
                <dd>
                  Sao chính tọa thủ. “Vô chính diệu” là cung không có chính tinh
                  tọa thủ.
                </dd>
              </div>
              <div>
                <dt>Phụ tinh và Tứ Hóa</dt>
                <dd>
                  Các sao đi cùng và các hóa tinh theo năm sinh, ghi riêng trong
                  từng cung.
                </dd>
              </div>
              <div>
                <dt>Dấu Thân</dt>
                <dd>Đánh dấu cung an Thân trên lá số này.</dd>
              </div>
              <div>
                <dt>Đường nối</dt>
                <dd>
                  Nét liền nối ba cung tam hợp. Nét đứt nối cung đang chọn với
                  cung đối diện.
                </dd>
              </div>
            </dl>
          </details>
          <div className="board-key">
            <span>
              Tam hợp · {related(4).title} và {related(8).title}
            </span>
            <span>Xung chiếu · {related(6).title}</span>
          </div>
          <p className="board-hint">
            <Info size={15} /> ĐV là đại vận (tuổi âm), TH là tiểu hạn của năm
            xem. Dòng cuối mỗi cung ghi giai đoạn Tràng Sinh.
          </p>
        </section>
        <aside className="panel details" id="giai-cung" tabIndex={-1}>
          {trace && tab === "cung" && (
            <div className="trace-context">
              <div>
                <strong>
                  Căn cứ ·{" "}
                  {trace.topic === "assistant"
                    ? "Trợ lý"
                    : folios.find((f) => f.id === trace.topic)?.name}
                </strong>
                <small>
                  {trace.source.role} · {trace.source.palace} tại{" "}
                  {trace.source.branch}
                </small>
              </div>
              <button
                type="button"
                onClick={() => {
                  const b = returnButton.current;
                  if (trace.topic === "assistant") setTab("ai");
                  requestAnimationFrame(() => {
                    b?.focus({ preventScroll: true });
                    b?.scrollIntoView({ block: "center" });
                  });
                }}
              >
                {trace.topic === "assistant"
                  ? "Về hội thoại ↑"
                  : "Về lời luận ↑"}
              </button>
            </div>
          )}
          <Tabs value={tab} onValueChange={setTab}>
            <TabsList className="read-tabs">
              <TabsTrigger value="cung">Đọc cung</TabsTrigger>
              <TabsTrigger value="ai">Trợ lý AI</TabsTrigger>
              <TabsTrigger value="van">Vận hạn</TabsTrigger>
              <TabsTrigger value="data">Dữ liệu</TabsTrigger>
            </TabsList>
            <TabsContent
              value="ai"
              forceMount={openedChat || undefined}
              className="ai-tab"
            >
              <ChartChat
                birth={birth}
                palace={sel}
                onEvidence={(e, b) => fromReading(e, "assistant", b)}
              />
            </TabsContent>
            <TabsContent value="cung">
              <div className="detail-top">
                <BookOpen size={22} />
                <span>
                  {h.stemBranch}
                  {h.body ? " · Thân cư" : ""}
                </span>
              </div>
              <h2>Cung {h.title}</h2>
              <p className="soft">{h.topic}</p>
              <dl className="palace-facts">
                <div>
                  <dt>Đại vận</dt>
                  <dd>
                    {h.periodStart}–{h.periodEnd} tuổi âm
                  </dd>
                </div>
                <div>
                  <dt>Vòng Tràng Sinh</dt>
                  <dd>{h.phase}</dd>
                </div>
              </dl>
              <h3>Chính tinh</h3>
              <div className="chips">
                {(h.major.length ? h.major : ["Vô chính diệu"]).map((s) => (
                  <span
                    key={s}
                    className={
                      cited(s) ||
                      (trace && !h.major.length && !trace.source.stars.length)
                        ? "cited"
                        : undefined
                    }
                  >
                    {s}
                  </span>
                ))}
              </div>
              <p>{h.reading}</p>
              {h.transformations?.length > 0 && (
                <>
                  <h3>Tứ Hóa năm sinh</h3>
                  <p>
                    {h.transformations.map((s, i) => (
                      <span key={s}>
                        {i > 0 ? " / " : ""}
                        <span className={cited(s) ? "cited" : undefined}>
                          {s}
                        </span>
                      </span>
                    ))}
                  </p>
                </>
              )}
              <h3>Phụ tinh trong cung</h3>
              <p>
                {h.minor.length
                  ? h.minor.map((s, i) => (
                      <span key={s}>
                        {i > 0 ? " · " : ""}
                        <span className={cited(s) ? "cited" : undefined}>
                          {s}
                        </span>
                      </span>
                    ))
                  : "Không có phụ tinh thuộc nhóm đang hiển thị."}
              </p>
              <Link className="text-link" href="/huong-dan">
                Cách đối chiếu các cung <ArrowRight size={15} />
              </Link>
            </TabsContent>
            <TabsContent value="van">
              <div className="detail-top">
                <CalendarRange size={22} />
                <span>Tuổi âm {chart.age}</span>
              </div>
              <h2>Vận năm {chart.viewYear}</h2>
              <h3>Đại vận hiện tại</h3>
              <p>
                {period
                  ? "Cung " +
                    period.title +
                    ", từ " +
                    period.periodStart +
                    " đến " +
                    period.periodEnd +
                    " tuổi âm."
                  : "Năm xem nằm ngoài 12 khoảng đại vận của bàn này."}
              </p>
              <h3>Cung tiểu hạn</h3>
              <p>
                {yearly.title} tại {yearly.branch}. Đọc các sao trong cung này
                cùng với đại vận đang đi.
              </p>
              <Button variant="outline" onClick={() => go(yearly.title)}>
                Đọc cung {yearly.title}
                <ArrowRight />
              </Button>
            </TabsContent>
            <TabsContent value="data">
              <h2>Dữ liệu lập bàn</h2>
              <dl className="facts">
                {[
                  ...(!hidden
                    ? [
                        ["Dương lịch", formatDate(chart.solar)],
                        [
                          "Âm lịch",
                          formatDate(chart.lunar) +
                            (chart.lunar.leap ? " (nhuận)" : ""),
                        ],
                        [
                          "Tháng / ngày",
                          chart.monthName + " / " + chart.dayName,
                        ],
                        ["Giờ sinh", chart.hourName],
                      ]
                    : []),
                  ["Mệnh tại", chart.destinyBranch],
                  ["Thân cư", chart.bodyHouse],
                  ["Ngũ hành cục", chart.cuc],
                  ["Năm xem", chart.viewYear],
                ].map(([a, b]) => (
                  <div key={a}>
                    <dt>{a}</dt>
                    <dd>{b}</dd>
                  </div>
                ))}
              </dl>
              <p className="soft">
                Quy ước Mệnh–Thân theo tháng âm và canh giờ, dùng lịch Việt Nam
                UTC+7.
              </p>
            </TabsContent>
          </Tabs>
        </aside>
      </div>
      <p className="reading-note">
        Lời đọc diễn tả ý nghĩa biểu tượng trong Tử Vi truyền thống và mang tính
        tham khảo.
      </p>
    </div>
  );
}
