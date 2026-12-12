"use client";
import { useEffect, useRef, useState } from "react";

import { usePathname } from "next/navigation";
import { useSkyMotion } from "./motion";

export function SkyBackdrop() {
  const voyage = usePathname() === "/";
  const canvas = useRef<HTMLCanvasElement>(null);
  const { enabled } = useSkyMotion();
  const [wide, setWide] = useState(false);
  useEffect(() => {
    const screen = matchMedia("(min-width:651px)");
    const sync = () => setWide(screen.matches);
    sync();
    screen.addEventListener("change", sync);
    return () => screen.removeEventListener("change", sync);
  }, []);
  useEffect(() => {
    if (voyage || !enabled || !wide || !canvas.current) return;
    const el = canvas.current;
    let active = true;
    let dispose: (() => void) | undefined;
    import("./stars")
      .then(({ mountStars }) => {
        if (active) dispose = mountStars(el);
      })
      .catch(() => {
        /* The painted sky and CSS mist remain available. */
      });
    return () => {
      active = false;
      dispose?.();
    };
  }, [enabled, wide, voyage]);
  return (
    <>
      <div
        hidden={voyage}
        className="sky-backdrop"
        data-running={enabled}
        aria-hidden="true"
      >
        <div className="sky-mist" />
        {enabled &&
          (wide ? (
            <canvas ref={canvas} />
          ) : (
            <div className="sky-glints">
              <i />
              <i />
              <i />
              <i />
            </div>
          ))}
      </div>
    </>
  );
}
