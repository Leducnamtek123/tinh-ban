"use client";
import { useEffect, useRef, useState } from "react";
import {
  ChevronLeft,
  ChevronRight,
  Play,
  Pause,
  RotateCcw,
} from "lucide-react";
import type { Group } from "three";
import gsap from "gsap";
import { artPath, type Folio } from "./catalog";
import { makeCamera } from "./camera";
import { loadFolio } from "./subject";
import { makeStudio } from "./world";
import { disposeModel } from "../three/dispose-model";
export default function FolioStage({ folio }: { folio: Folio }) {
  const canvas = useRef<HTMLCanvasElement>(null),
    action = useRef<{
      turn: (r: number) => void;
      reset: () => void;
      toggle: () => void;
    } | null>(null);
  const [status, setStatus] = useState<"loading" | "ready" | "error">(
    "loading",
  );
  const [running, showRunning] = useState(true);
  useEffect(() => {
    const el = canvas.current!;
    const abort = new AbortController();
    const mq = matchMedia("(prefers-reduced-motion: reduce)");
    let playing = !mq.matches;
    showRunning(playing);
    let studio: ReturnType<typeof makeStudio>;
    try {
      studio = makeStudio(el, folio.floor);
    } catch {
      setStatus("error");
      return;
    }
    const { cam, orbit, resize, turn } = makeCamera(el);
    let subject: Group | undefined,
      frame = 0,
      previous = 0,
      visible = true;
    function motion(value: boolean) {
      playing = value;
      showRunning(value);
    }
    const change = () => motion(!mq.matches);
    mq.addEventListener("change", change);
    action.current = {
      turn: (rad) => {
        motion(false);
        turn(rad);
      },
      reset: () => orbit.reset(),
      toggle: () => motion(!playing),
    };
    const ro = new ResizeObserver(() => {
      const w = el.clientWidth,
        h = el.clientHeight;
      if (w && h) {
        studio.renderer.setSize(w, h, false);
        resize(w, h);
      }
    });
    ro.observe(el);
    const io = new IntersectionObserver(
      (es) => (visible = es[0].isIntersecting),
    );
    io.observe(el);
    function render(now: number) {
      frame = requestAnimationFrame(render);
      if (!visible || document.hidden || now - previous < 32) return;
      const dt = Math.min(0.065, (now - previous) / 1000);
      previous = now;
      orbit.autoRotate = playing;
      orbit.update(dt);
      studio.renderer.render(studio.scene, cam);
    }
    loadFolio(folio, abort.signal)
      .then((obj) => {
        if (abort.signal.aborted) {
          disposeModel(obj);
          return;
        }
        subject = obj;
        studio.scene.add(obj);
        if (!mq.matches) {
          gsap.from(obj.rotation, {
            y: -0.18,
            duration: 0.8,
            ease: "power2.out",
          });
        }
        setStatus("ready");
        frame = requestAnimationFrame(render);
      })
      .catch(() => {
        if (!abort.signal.aborted) setStatus("error");
      });
    return () => {
      abort.abort();
      action.current = null;
      cancelAnimationFrame(frame);
      io.disconnect();
      ro.disconnect();
      mq.removeEventListener("change", change);
      orbit.dispose();
      if (subject) {
        gsap.killTweensOf(subject.rotation);
        disposeModel(subject);
      }
      studio.dispose();
    };
  }, [folio]);
  const enabled = status === "ready";
  return (
    <div className="folio-stage">
      <canvas ref={canvas} aria-label={"Mô hình 3D " + folio.object} />
      {!enabled && (
        <div className="stage-poster">
          <img draggable={false} alt={folio.object} src={artPath(folio.id, "webp")} />
          <span role="status">
            {status === "loading"
              ? "Đang mở vật phẩm…"
              : "Ảnh dựng của vật phẩm"}
          </span>
        </div>
      )}
      {enabled && (
        <div className="folio-hud">
          <button
            type="button"
            aria-label="Xoay sang trái"
            onClick={() => action.current?.turn(-Math.PI / 10)}
          >
            <ChevronLeft />
          </button>
          <button
            type="button"
            aria-label={running ? "Dừng xoay" : "Tự xoay"}
            aria-pressed={running}
            onClick={() => action.current?.toggle()}
          >
            {running ? <Pause /> : <Play />}
          </button>
          <button
            type="button"
            aria-label="Xoay sang phải"
            onClick={() => action.current?.turn(Math.PI / 10)}
          >
            <ChevronRight />
          </button>
          <button
            type="button"
            aria-label="Góc nhìn ban đầu"
            onClick={() => action.current?.reset()}
          >
            <RotateCcw />
          </button>
        </div>
      )}
    </div>
  );
}
