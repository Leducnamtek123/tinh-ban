import { majorStar } from "@/lib/lbs/stars";
import type { House } from "@/lib/types";

export function HouseInscription({ h }: { h: House }) {
  return (
    <>
      <span className="inscription-meta">
        <span>{h.stemBranch}</span>
        <span>
          ĐV {h.periodStart}–{h.periodEnd}
        </span>
      </span>
      <strong className="inscription-title">
        {h.title}
        {h.body && <i>Thân</i>}
      </strong>
      <span className="inscription-major">
        {h.major.length ? (
          h.major.map((s) => {
            const star = majorStar(s, h.branch);
            return (
              <span
                key={s}
                style={{ color: star.color }}
                title={star.description}
              >
                {star.label}
              </span>
            );
          })
        ) : (
          <em>Vô chính diệu</em>
        )}
      </span>
      <span className="inscription-minor">
        {h.minor.map((s) => (
          <span key={s}>{s}</span>
        ))}
      </span>
      {!!h.transformations?.length && (
        <span className="inscription-hoa">
          {h.transformations.map((s) => (
            <span key={s}>{s}</span>
          ))}
        </span>
      )}
      <span className="inscription-foot">
        <span>{h.phase}</span>
        <span>
          {[h.activePeriod && "ĐV", h.yearly && "TH"]
            .filter(Boolean)
            .join(" · ")}
        </span>
      </span>
    </>
  );
}
