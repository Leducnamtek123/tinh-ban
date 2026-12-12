import { previewTransform } from "./mobile-preview";

const clamp = (v: number) => Math.min(1, Math.max(0, v));

// The camera and its annotations share one scroll sample. Update only the
// layers that paint it: inherited properties would restyle the entire header,
// preview atlas and chart at each sample, even when those layers are hidden.
export function scrollPresentation(frame: HTMLElement, motion: boolean) {
  const layer = (selector: string) => frame.querySelector<HTMLElement>(selector)!.style;
  const panorama = layer(".film-panorama");
  const river = layer(".river-backplate");
  const mist = layer(".film-mist");
  const backdrop = layer(".instrument-backdrop");
  const poster = layer(".flight-poster");
  const paper = layer(".film-fallback-chart");
  const progress = layer(".film-progress i");
  const strip = layer(".preview-strip");
  const opening = layer(".preview-opening");
  const frames = layer(".preview-frames");
  const captions = Array.from(frame.querySelectorAll<HTMLElement>(".film-caption"));
  const timeline = motion &&
    CSS.supports("view-timeline", "--voyage-scroll block") &&
    CSS.supports("animation-range", "contain 0% contain 1.6%");
  let pan = 0;

  return {
    resize(width: number, height: number) {
      const worldWidth = Math.max(height * 3, width * 1.4);
      pan = worldWidth - width;
      panorama.width = worldWidth + "px";
      panorama.setProperty("--pan-end", -pan + "px");
    },
    paint(p: number) {
      if (!timeline) {
        panorama.transform = `translate3d(${-pan * p}px,0,0)`;
        panorama.opacity = String(clamp((p - .1) * 18));
        mist.transform = `translateX(${(p - .5) * 15}%)`;
        progress.transform = `scaleX(${p})`;
        if (motion) {
          const alpha = clamp(1 - p / .022);
          strip.transform = previewTransform(p);
          opening.opacity = String(alpha);
          frames.opacity = String(1 - alpha);
        }
      }
      river.opacity = String(motion ? clamp((p - .14) / .1) : 0);
      backdrop.opacity = String(clamp(1.55 - p * 10));
      poster.opacity = String(clamp(1 - p * (motion ? 55 : 2.8)));
      if (!motion) paper.opacity = String(clamp((p - .69) / .21));

      const exposure = [
        clamp(1 - p / .16),
        clamp(1 - Math.abs(p - .274) / .105),
        clamp(1 - Math.abs(p - .453) / .071),
        clamp((p - .89) / .08),
      ];
      captions.forEach(({style}, i) => {
        style.opacity = String(exposure[i]);
        style.transform = motion ? `translateY(${(1 - exposure[i]) * 12}px)` : "none";
      });
    },
    dispose() {
      // Inline fallback poses must yield to the timeline when motion is enabled again.
      for (const element of [panorama, mist, progress, strip, opening, frames, paper]) {
        element.removeProperty("transform");
        element.removeProperty("opacity");
      }
    },
  };
}

