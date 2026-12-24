import { hanhSao, TEN_HANH } from "@/lib/lbs/dictionary/la-so-them";
import { NHOM_PHU_THEM } from "@/lib/lbs/dictionary/an-phu-tinh";
import { PHU_Y } from "@/lib/lbs/dictionary/doc-cung-text";
import { SAO_CHINH } from "@/lib/lbs/dictionary/tu-dien-chi-tiet";
import { elements, majorStar } from "@/lib/lbs/stars";
import type { House } from "@/lib/types";

export function HouseInscription({
  h,
  detailed,
  byGroup,
  markers,
}: {
  h: House;
  detailed?: boolean;
  byGroup?: boolean;
  markers?: string[];
}) {
  const changes = new Map(
    h.transformations?.map((v) => {
      const [name, mark] = v.split(" · ");
      return [name, mark];
    }),
  );
  const minor = detailed
    ? [...h.minor].sort((a, b) => order(a) - order(b))
    : h.minor;
  return (
    <>
      <span className="inscription-meta">
        <span data-term={h.stemBranch}>{h.stemBranch}</span>
        {markers?.map((m) => (
          <b key={m} data-term={m}>
            {m}
          </b>
        ))}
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
                style={{ color: detailed && byGroup ? "#184937" : star.color }}
                title={star.description}
              >
                {detailed && star.code ? (
                  <>
                    {!byGroup &&
                      SAO_CHINH[s] &&
                      (SAO_CHINH[s].amDuong === "Dương" ? "+" : "−")}
                    {s} <span data-term={star.code}>({star.code})</span>
                    {changes.has(s) && <Mark name={changes.get(s)!} />}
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
        {minor.map((s) => (
          <MinorStar
            key={s}
            name={s}
            detailed={detailed}
            byGroup={byGroup}
            mark={changes.get(s)}
          />
        ))}
      </span>
      {!detailed && !!h.transformations?.length && (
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
function groupOf(name: string) {
  return NHOM_PHU_THEM[name] ?? PHU_Y[name]?.nhom;
}
function order(name: string) {
  const group = groupOf(name);
  return group === "ho-tro" ? 0 : group === "de-y" ? 2 : 1;
}
function Mark({ name }: { name: string }) {
  return (
    <span className="star-mark" data-term={name}>
      {name}
    </span>
  );
}
function MinorStar({
  mark,
  name,
  detailed,
  byGroup,
}: {
  name: string;
  mark?: string;
  detailed?: boolean;
  byGroup?: boolean;
}) {
  if (!detailed) return <span>{name}</span>;
  const element = hanhSao(name);
  const group = groupOf(name);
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
    <span data-term={name} data-change={mark} style={{ color }}>
      {name}
      {mark && <Mark name={mark} />}
    </span>
  );
}
