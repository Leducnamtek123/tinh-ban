import { hanhSao, TEN_HANH } from "@/lib/lbs/dictionary/la-so-them";
import { NHOM_PHU_THEM } from "@/lib/lbs/dictionary/an-phu-tinh";
import { PHU_Y } from "@/lib/lbs/dictionary/doc-cung-text";
import { elements, majorStar } from "@/lib/lbs/stars";
import type { House } from "@/lib/types";

export function HouseInscription({
  h,
  detailed,
  byGroup,
}: {
  h: House;
  detailed?: boolean;
  byGroup?: boolean;
}) {
  return (
    <>
      <span className="inscription-meta">
        <span data-term={h.stemBranch}>{h.stemBranch}</span>
        <span data-term="Đại vận">
          ĐV {h.periodStart}–{h.periodEnd}
        </span>
      </span>
      <strong data-term={"Cung " + h.title} className="inscription-title">
        {h.title}
        {h.body && <i>Thân</i>}
      </strong>
      <span className="inscription-major">
        {h.major.length ? (
          h.major.map((s) => {
            const star = majorStar(s, h.branch);
            return (
              <span
                data-term={s}
                key={s}
                style={{ color: star.color }}
                title={star.description}
              >
                {detailed && star.code ? (
                  <>
                    {s} <span data-term={star.code}>({star.code})</span>
                  </>
                ) : (
                  star.label
                )}
              </span>
            );
          })
        ) : (
          <em>Vô chính diệu</em>
        )}
      </span>
      <span className="inscription-minor">
        {h.minor.map((s) => (
          <MinorStar key={s} name={s} detailed={detailed} byGroup={byGroup} />
        ))}
      </span>
      {!!h.transformations?.length && (
        <span className="inscription-hoa">
          {h.transformations.map((s) => (
            <span key={s} data-term={s}>
              {s}
            </span>
          ))}
        </span>
      )}
      <span className="inscription-foot">
        <span data-term={h.phase}>{h.phase}</span>
        <span>
          {[h.activePeriod && "ĐV", h.yearly && "TH"]
            .filter(Boolean)
            .join(" · ")}
        </span>
      </span>
    </>
  );
}
function MinorStar({
  name,
  detailed,
  byGroup,
}: {
  name: string;
  detailed?: boolean;
  byGroup?: boolean;
}) {
  if (!detailed) return <span>{name}</span>;
  const element = hanhSao(name);
  const group = NHOM_PHU_THEM[name] ?? PHU_Y[name]?.nhom;
  const color = byGroup
    ? group === "ho-tro"
      ? "#17543b"
      : group === "de-y"
        ? "#993523"
        : undefined
    : element
      ? elements[TEN_HANH[element] as keyof typeof elements]
      : undefined;
  return (
    <span data-term={name} style={{ color }}>
      {name}
    </span>
  );
}
