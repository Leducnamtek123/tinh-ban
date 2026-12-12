"use client";
import { useEffect, useRef, useState, type RefObject } from "react";
import { useSkyMotion } from "../sky/motion";
import type { Studio } from "./studio";
export function ArmillaryBanner({
  active = true,
  scrollAngle,
}: { active?: boolean; scrollAngle?: RefObject<number> } = {}) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const studio = useRef<Studio | null>(null);
  const [ready, setReady] = useState(false);
  const [visible, setVisible] = useState(false);
  const [requested, request] = useState(false);
  const { enabled } = useSkyMotion();
  useEffect(() => {
    const el = canvas.current;
    if (!el) return;
    const watch = new IntersectionObserver(([entry]) =>
      setVisible(entry.isIntersecting),
    );
    watch.observe(el);
    return () => watch.disconnect();
  }, []);
  const running = enabled && visible && active;
  useEffect(() => {
    if (running) request(true);
    studio.current?.setRunning(running);
  }, [running]);
  const playing = useRef(false);
  useEffect(() => {
    playing.current = running;
  }, [running]);
  useEffect(() => {
    if (!requested || !canvas.current) return;
    const el = canvas.current,
      abort = new AbortController();
    import("./studio")
      .then(async ({ openStudio }) => {
        if (abort.signal.aborted) return;
        const view = await openStudio(el, abort.signal, setReady, scrollAngle);
        if (abort.signal.aborted) {
          view.dispose();
          return;
        }
        studio.current = view;
        view.setRunning(playing.current);
      })
      .catch(() => {
        if (!abort.signal.aborted) setReady(false);
      });
    return () => {
      abort.abort();
      studio.current?.dispose();
      studio.current = null;
    };
  }, [requested, scrollAngle]);
  return (
    <div className="armillary" aria-hidden="true" data-ready={ready}>
      <img draggable={false}
        className="armillary-poster"
        src="/images/armillary/instrument.webp"
        width="640"
        height="512"
        alt=""
      />
      <canvas ref={canvas} />
    </div>
  );
}
