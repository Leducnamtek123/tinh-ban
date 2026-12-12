"use client";
import { useState, useEffect, useRef } from "react";
import dynamic from "next/dynamic";
import {
  ArrowDownRight,
  ArrowUpRight,
  Box,
  ChevronDown,
  Layers3,
} from "lucide-react";
import gsap from "gsap";
import type { Evidence, ThemeReading, ThemeId } from "@/lib/types";
import { folios, artPath } from "./catalog";
const Stage = dynamic(() => import("./stage"), {
  ssr: false,
  loading: () => null,
});
function startingId(): ThemeId | null {
  return folios.find((f) => location.hash === "#phien-" + f.id)?.id ?? null;
}
export function FolioReadings({
  themes,
  onEvidence,
  onTopicChange,
}: {
  themes: ThemeReading[];
  onEvidence: (e: Evidence, id: ThemeId, trigger: HTMLButtonElement) => void;
  onTopicChange: () => void;
}) {
  const [active, setActive] = useState<ThemeId | null>(null);
  const [live, setLive] = useState(false);
  const body = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const sync = () => {
      setActive(startingId());
      setLive(false);
      onTopicChange();
    };
    sync();
    window.addEventListener("hashchange", sync);
    return () => window.removeEventListener("hashchange", sync);
  }, [onTopicChange]);
  useEffect(() => {
    if (!active || !body.current) return;
    const mm = gsap.matchMedia();
    mm.add("(prefers-reduced-motion: no-preference)", () => {
      const el = body.current;
      if (!el) return;
      gsap.from(el, {
        y: 12,
        opacity: 0.35,
        duration: 0.32,
        ease: "power2.out",
        clearProps: "opacity,transform",
      });
      gsap.from(el.querySelectorAll(".insight"), {
        y: 6,
        duration: 0.32,
        stagger: 0.05,
        clearProps: "transform",
      });
    });
    return () => mm.revert();
  }, [active]);
  const theme = themes.find((t) => t.id === active),
    folio = folios.find((f) => f.id === active);
  function choose(id: ThemeId) {
    onTopicChange();
    const next = active === id ? null : id;
    setLive(false);
    setActive(next);
    history.replaceState(
      history.state,
      "",
      location.pathname +
        location.search +
        (next ? "#phien-" + next : "#luan-giai"),
    );
  }
  return (
    <section
      id="luan-giai"
      className="folio-section"
      aria-labelledby="folio-heading"
    >
      <div className="folio-section-head">
        <div>
          <h2 id="folio-heading">Luận giải theo chủ đề</h2>
          <p>
            Chọn một phiến để đọc lời luận và đối chiếu cung, sao trên thiên
            bàn.
          </p>
        </div>
        <Layers3 size={23} aria-hidden="true" />
      </div>
      <div className="folio-choices">
        {folios.map((f) => (
          <button
            type="button"
            key={f.id}
            id={"phien-" + f.id}
            aria-expanded={active === f.id}
            aria-controls={active === f.id ? "bai-" + f.id : undefined}
            className={"folio-choice " + f.id}
            onClick={() => choose(f.id)}
          >
            <img draggable={false} src={artPath(f.id, "webp")} alt="" width={224} height={134} />
            <span className="choice-label">
              <small>Cung {f.palace}</small>
              <strong>{f.name}</strong>
            </span>
            <ChevronDown size={17} />
          </button>
        ))}
      </div>
      {theme && folio && (
        <div
          ref={body}
          key={folio.id}
          id={"bai-" + folio.id}
          role="region"
          aria-labelledby={"phien-" + folio.id}
          className={"folio-report " + folio.id}
        >
          <aside className="object-pane">
            <figure>
              <div className="object-frame">
                {live ? (
                  <>
                    <img draggable={false}
                      className="frame-back"
                      src={artPath(folio.id, "webp")}
                      alt=""
                    />
                    <Stage folio={folio} />
                  </>
                ) : (
                  <button
                    className="object-launch"
                    onClick={() => setLive(true)}
                    aria-label={"Xoay vật phẩm 3D: " + folio.object}
                  >
                    <img draggable={false} src={artPath(folio.id, "webp")} alt={folio.object} />
                    <span>
                      <Box size={15} /> Xoay vật phẩm 3D
                    </span>
                  </button>
                )}
              </div>
              <figcaption>{folio.object}</figcaption>
            </figure>
            <p>Luận theo lá số gốc</p>
            <div className="principal-label">
              <ArrowDownRight size={16} /> Chính cung{" "}
              <strong>{theme.palace}</strong>
            </div>
          </aside>
          <div className="insight-list">
            {theme.insights.map((part) => (
              <article className="insight" key={part.heading}>
                <h3>{part.heading}</h3>
                <p>{part.text}</p>
                <div
                  className="evidence-list"
                  aria-label={"Căn cứ cho " + part.heading}
                >
                  {part.evidence.map((s, i) => (
                    <button
                      type="button"
                      key={i}
                      className="evidence"
                      onClick={(event) =>
                        onEvidence(s, theme.id, event.currentTarget)
                      }
                      aria-label={
                        "Xem cung " +
                        s.palace +
                        " tại " +
                        s.branch +
                        " trên thiên bàn: " +
                        (s.stars.join(", ") || "vô chính diệu")
                      }
                    >
                      <span className="source-type">{s.role}</span>
                      <b>
                        {s.palace} <em>tại {s.branch}</em>
                      </b>
                      <span className="source-stars">
                        {s.stars.join(" · ") || "Vô chính diệu"}
                      </span>
                      <ArrowUpRight size={14} />
                    </button>
                  ))}
                </div>
              </article>
            ))}
          </div>
        </div>
      )}
    </section>
  );
}
