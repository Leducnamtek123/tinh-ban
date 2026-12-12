import { OpeningFilm } from "./opening-film";
import times from "./preview-times.json";
// Scroll frames are baked from this journey's camera and 3D geometry.
// CSS drives the temporary filmstrip even before React hydrates.
const columns = 14,
  rows = 8;
function slot(i: number) {
  return `translate3d(${(-(i % columns) * 100) / columns}%,${(-Math.floor(i / columns) * 100) / rows}%,0)`;
}
const starts = times.map((p, i) => (i ? (p + times[i - 1]) / 2 : 0));
const poses =
  starts
    .map((p, i) => (p * 100).toFixed(5) + "%{transform:" + slot(i) + "}")
    .join("") +
  "100%{transform:" +
  slot(times.length - 1) +
  "}";
export function previewTransform(p: number) {
  const next = starts.findIndex((t) => t > p);
  const i = next === -1 ? times.length - 1 : Math.max(0, next - 1);
  return slot(i);
}
export function MobilePreview({live}: {live:boolean}) {
  return (
    <div className="voyage-preview" aria-hidden="true">
      <style>{`@keyframes voyage-poses{${poses}}`}</style>
      <div className="preview-frames">
        <div className="preview-strip" />
      </div>
      <div className="preview-opening">
        <OpeningFilm live={live} />
      </div>
    </div>
  );
}
