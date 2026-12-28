import { HouseInscription } from "./house-inscription";
import { BoardLinks } from "./board-links";
import { formatDate, type Chart } from "@/lib/types";
// Traditional Vietnamese board: Tỵ–Thân across the top; Tý and Sửu across the bottom.
export const position = [
  [4, 3],
  [4, 2],
  [4, 1],
  [3, 1],
  [2, 1],
  [1, 1],
  [1, 2],
  [1, 3],
  [1, 4],
  [2, 4],
  [3, 4],
  [4, 4],
];
export function Board({
  chart,
  small = false,
  hidden = false,
  selected,
  onSelect,
  annotations,
  lookup,
  facts,
  byGroup,
}: {
  chart: Chart;
  small?: boolean;
  hidden?: boolean;
  selected?: string;
  lookup?: (term: string) => void;
  facts?: string[][];
  byGroup?: boolean;
  annotations?: string[][];
  onSelect?: (name: string) => void;
}) {
  const picked = chart.houses.findIndex((h) => h.title === selected);
  return (
    <div
      className={"board" + (small ? " miniature" : "")}
      aria-label={small ? "Lá số thu nhỏ" : "Bảng 12 cung"}
    >
      {chart.houses.map((h, i) => {
        const [row, col] = position[i];
        const marks = annotations?.[i] ?? [];
        const heading: string[] = lookup
          ? marks.filter((m) => m === "Tuần" || m === "Triệt")
          : [];
        const bits = !small ? (
          <>
            <HouseInscription
              markers={heading}
              h={h}
              detailed={!!lookup}
              byGroup={byGroup}
            />
            {marks
              .filter((m) => !heading.includes(m))
              .map((text) => (
                <span className="lbs-mark" data-term={text} key={text}>
                  {text}
                </span>
              ))}
          </>
        ) : (
          <>
            <span className="cell-meta">
              {h.branch}
              <span>{h.periodStart}</span>
            </span>
            <strong>{h.title}</strong>
            <span className="star">
              {h.major.join(" · ") || "Vô chính diệu"}
            </span>
          </>
        );
        const style = { gridRow: row, gridColumn: col };
        return onSelect ? (
          <button
            type="button"
            key={i}
            style={style}
            className={"cell" + (selected === h.title ? " chosen" : "")}
            data-relation={
              picked < 0
                ? undefined
                : (i - picked + 12) % 12 === 6
                  ? "opposite"
                  : [4, 8].includes((i - picked + 12) % 12)
                    ? "trine"
                    : undefined
            }
            data-destiny={h.title === "Mệnh"}
            aria-pressed={selected === h.title}
            onClick={(event) => {
              const term =
                event.target instanceof HTMLElement
                  ? event.target.closest<HTMLElement>("[data-term]")?.dataset
                      .term
                  : null;
              if (lookup && term) lookup(term);
              else onSelect(h.title);
            }}
          >
            {bits}
          </button>
        ) : (
          <div
            key={i}
            style={style}
            className="cell"
            data-body={h.body}
            data-destiny={h.title === "Mệnh"}
          >
            {bits}
          </div>
        );
      })}
      {!small && <BoardLinks index={picked} positions={position} />}
      <div className="board-core">
        {!small && (
          <>
            <span className="board-han" aria-hidden="true" lang="zh-Hant">
              紫微斗數
            </span>
          </>
        )}
        <i className="ink-seal" lang="zh-Hant" aria-hidden="true">
          星盤
        </i>
        <span className="board-calligraphy">Tử Vi</span>
        <b>{hidden ? "Lá số Tử Vi" : chart.name || "Lá số Tử Vi"}</b>
        {small ? (
          <small>
            {chart.yearName} · {chart.cuc}
          </small>
        ) : (
          <dl className="board-facts">
            {[
              ...(!hidden
                ? [
                    ["Dương lịch", formatDate(chart.solar)],
                    [
                      "Âm lịch",
                      formatDate(chart.lunar) +
                        (chart.lunar.leap ? " nhuận" : ""),
                    ],
                    ["Giờ sinh", chart.hourName],
                  ]
                : []),
              ["Âm dương", chart.polarity],
              ["Ngũ hành cục", chart.cuc],
              ["Mệnh tại", chart.destinyBranch],
              ["Thân cư", chart.bodyHouse],
              ...(facts ?? []),
              ["Năm xem", String(chart.viewYear)],
            ].map(([k, v]) => (
              <div key={k}>
                <dt>{k}</dt>
                <dd>{v}</dd>
              </div>
            ))}
          </dl>
        )}
      </div>
    </div>
  );
}
