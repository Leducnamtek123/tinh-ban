"use client";
import { useEffect, useRef } from "react";

// Source order also selects the film gate when the address bar or orientation changes.
const gates = [
  ["mobile", "(max-aspect-ratio: 3/5)"],
  ["tablet", "(max-aspect-ratio: 29/25)"],
  ["cinema", "(aspect-ratio > 103/50)"],
  ["wide", "(min-width: 0px)"],
] as const;
const still = (gate: string) => "/journey/observatory-" + gate + "-first.webp";
const clip = (gate: string) => "/journey/observatory-" + gate + ".mp4";

export function OpeningStill() {
  return <picture aria-hidden="true">
    {gates.slice(0, -1).map(([gate, media]) =>
      <source key={gate} media={media} srcSet={still(gate)} />
    )}
    <img className="flight-poster" src={still("wide")} width="1440" height="900"
      alt="" draggable={false} fetchPriority="high" />
  </picture>;
}

export function OpeningFilm({live}: {live: boolean}) {
  const ref = useRef<HTMLVideoElement>(null);
  useEffect(() => {
    const film = ref.current;
    if (!film) return;
    const queries = gates.map(([, media]) => matchMedia(media));
    const reduce = matchMedia("(prefers-reduced-motion: reduce)");
    const visibility = () => {
      if (live || document.hidden || reduce.matches) film.pause();
      else void film.play().catch(() => {});
    };
    const resize = () => {
      if (reduce.matches) { film.pause(); return; }
      const gate = gates[queries.findIndex(query => query.matches)][0];
      if (!film.currentSrc.endsWith(clip(gate))) film.load();
      visibility();
    };
    for (const query of queries) query.addEventListener("change",resize);
    reduce.addEventListener("change",resize);
    document.addEventListener("visibilitychange",visibility);
    visibility();
    return () => {
      for (const query of queries) query.removeEventListener("change",resize);
      reduce.removeEventListener("change",resize);
      document.removeEventListener("visibilitychange",visibility);
    };
  }, [live]);
  return <video ref={ref} className="preview-globe" muted loop autoPlay playsInline
    preload="auto" aria-hidden="true" disablePictureInPicture draggable={false}>
    {gates.map(([gate, media]) =>
      <source key={gate} media={media + " and (prefers-reduced-motion: no-preference)"}
        src={clip(gate)} type="video/mp4" />
    )}
  </video>;
}
