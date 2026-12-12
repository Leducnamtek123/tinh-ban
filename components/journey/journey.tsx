"use client";
import Link from "next/link";
import { ArrowRight, ArrowUpRight } from "lucide-react";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { useSkyMotion } from "../sky/motion";
import { SiteBar } from "../header";
import { OpeningStill } from "./opening-film";
import { MobilePreview } from "./mobile-preview";
import { scrollPresentation } from "./scroll-presentation";
import { Board } from "../board";
import { folios } from "../folios/catalog";
import type { Chart } from "@/lib/types";
import type { Flight } from "./flight";

export function Journey({
  chart,
  children,
}: {
  chart: Chart;
  children: ReactNode;
}) {
  const track = useRef<HTMLDivElement>(null),
    stage = useRef<HTMLDivElement>(null),
    canvas = useRef<HTMLCanvasElement>(null);
  const view = useRef<Flight | null>(null),
    position = useRef(0);
  const { enabled } = useSkyMotion();
  const [ready, setReady] = useState(false);
  useEffect(() => {
    if (!enabled || !canvas.current) return;
    const abort = new AbortController(),
      el = canvas.current;
    (async () => {
      const loadingFlight = import("./flight");
      const fonts = Promise.all([
        document.fonts.load("20px HanBrush", "紫微斗數"),
        document.fonts.load("24px VietBrush", "Lá số Tử Vi"),
        ...["400", "600"].map((weight) =>
          document.fonts.load(
            weight + " 24px Lora",
            chart.houses
              .flatMap((h) => [h.title, h.branch, ...h.major])
              .join(" ") + " Mệnh tại Thân cư Ngọ Thủy Thổ",
          ),
        ),
      ]).catch(() => {});
      if (abort.signal.aborted) return;
      const { mountFlight } = await loadingFlight;
      if (abort.signal.aborted) return;
      const instance = await mountFlight(
        el,
        chart,
        abort.signal,
        setReady,
        fonts,
        () => position.current,
        () => stage.current?.querySelector("video")?.currentTime ?? 0,
      );
      if (abort.signal.aborted) {
        instance.dispose();
        return;
      }
      view.current = instance;
      instance.setPosition(position.current);
      instance.setRunning(true);
    })().catch(() => {
      if (!abort.signal.aborted) setReady(false);
    });
    return () => {
      abort.abort();
      setReady(false);
      view.current?.dispose();
      view.current = null;
    };
  }, [enabled, chart]);
  useEffect(() => {
    const runway = track.current,
      frame = stage.current;
    if (!runway || !frame) return;
    const layers = scrollPresentation(frame, enabled);
    let raf = 0, travel = 1, origin = 0;
    function draw() {
      raf = 0;
      const p = Math.min(1, Math.max(0, (window.scrollY - origin) / travel));
      position.current = p;
      view.current?.setPosition(p);
      layers.paint(p);
    }
    function queue() {
      if (!raf) raf = requestAnimationFrame(draw);
    }
    function size() {
      const box = runway!.getBoundingClientRect();
      origin = box.top + window.scrollY;
      const h = frame!.clientHeight,
        w = frame!.clientWidth;
      travel = Math.max(1, box.height - h);
      layers.resize(w, h);
      queue();
    }
    const ro = new ResizeObserver(size);
    ro.observe(frame);
    ro.observe(runway);
    size();
    window.addEventListener("scroll", queue, { passive: true });
    return () => {
      ro.disconnect();
      layers.dispose();
      cancelAnimationFrame(raf);
      window.removeEventListener("scroll", queue);
    };
  }, [enabled]);
  return (
    <article className="voyage" data-motion={enabled ? "on" : "off"}>
      <div className="flight-runway" ref={track}>
        <div
          className="flight-screen"
          data-ready={ready && enabled}
          ref={stage}
        >
          <picture className="film-panorama" aria-hidden="true">
            <source
              media="(max-width:700px)"
              srcSet="/journey/son-thuy-1600.webp"
            />
            <img
              draggable={false}
              src="/journey/son-thuy-2880.webp"
              alt=""
              width="2172"
              height="724"
              fetchPriority="high"
            />
          </picture>
          <img
            className="river-backplate"
            src="/journey/dawn-river-small.webp"
            alt=""
            draggable={false}
            loading="lazy"
          />
          <div className="film-mist" aria-hidden="true" />
          <div className="instrument-backdrop" aria-hidden="true" />
          <OpeningStill />
          <MobilePreview live={ready && enabled} />
          <canvas
            ref={canvas}
            className="flight-canvas"
            aria-label="Huyền châu, đò mui nan, thủy tạ và sơn thủy viên ấn trong hành trình lập lá số"
          />
          <div className="film-fallback-chart" aria-hidden="true">
            <Board chart={chart} small />
          </div>
          <div className="film-vignette" aria-hidden="true" />
          <SiteBar home />
          <div className="film-titles">
            <div className="film-caption">
              <span lang="zh-Hant" className="film-han">
                紫微斗數
              </span>
              <h1>Tử Vi</h1>
              <p>Cuộn theo ánh sao xuống bến sông.</p>
            </div>
            <div className="film-caption">
              <span className="ink-seal" lang="zh-Hant">
                命
              </span>
              <p>Ánh sao theo mũi thuyền về bến.</p>
            </div>
            <div className="film-caption">
              <span className="ink-seal" lang="zh-Hant">
                印
              </span>
              <p>Một dấu son mở đầu trang giấy dó.</p>
            </div>
            <div className="film-caption">
              <span className="ink-seal" lang="zh-Hant">
                星盤
              </span>
              <p>
                Lá số {chart.yearName} · {chart.cuc}
              </p>
            </div>
          </div>
          <div className="film-progress" aria-hidden="true">
            <i />
          </div>
        </div>
      </div>
      <section id="lap-ban" className="voyage-finish">
        <div className="finish-info">
          <span className="ink-seal" aria-hidden="true">
            星盤
          </span>
          <h2>Lá số của bạn</h2>
          <p>
            Nhập ngày và canh giờ sinh để mở thiên bàn, đọc ba phiến luận và hỏi
            trợ lý về các cung sao của bạn.
          </p>
          <div className="finish-links">
            {folios.map((f) => (
              <Link key={f.id} href={"/la-so/mau#phien-" + f.id}>
                {f.name} <ArrowUpRight size={13} />
              </Link>
            ))}
          </div>
          <Link className="finish-chat" href="/la-so/mau#tro-ly">
            Hỏi thử trên lá số mẫu <ArrowRight size={15} />
          </Link>
        </div>
        {children}
      </section>
    </article>
  );
}
