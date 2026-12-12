const shots = [
  { id: "tinh-nghi", enter: 0.097, exit: 0.237 },
  { id: "an-ngoc", enter: 0.436, exit: 0.539 },
] as const;
export { shots };

// Coalesce seeks while the decoder is busy. Scroll position always wins,
// including when a jump crosses an entire shot or changes direction.
export function bindFilm(
  video: HTMLVideoElement,
  shot: (typeof shots)[number],
) {
  let target = 0,
    amount = 0,
    disposed = false,
    loaded = false;
  const clamp = (v: number) => Math.max(0, Math.min(1, v));
  function seek() {
    if (disposed || !loaded || !Number.isFinite(video.duration)) return;
    const seconds = target * Math.max(0, video.duration - 1 / 24);
    if (!video.seeking && Math.abs(video.currentTime - seconds) > 1 / 48)
      video.currentTime = seconds;
    video.style.opacity = String(amount);
    video.parentElement?.style.setProperty(
      "--" + shot.id + "-exposure",
      String(amount),
    );
  }
  const ready = () => {
    loaded = true;
    seek();
  };
  video.addEventListener("loadeddata", ready);
  video.addEventListener("seeked", seek);
  return {
    update(p: number) {
      const t = (p - shot.enter) / (shot.exit - shot.enter);
      const fade = clamp(Math.min(t, 1 - t) * 5.5);
      amount = fade * fade * (3 - 2 * fade);
      target = clamp(t);
      if (
        p >= shot.enter - 0.08 &&
        p < shot.exit + 0.035 &&
        !video.hasAttribute("src")
      ) {
        video.preload = "auto";
        video.src = "/journey/" + shot.id + ".mp4";
        video.load();
      }
      if (amount > 0) seek();
      else {
        video.style.opacity = "0";
        video.parentElement?.style.setProperty(
          "--" + shot.id + "-exposure",
          "0",
        );
      }
    },
    dispose() {
      disposed = true;
      video.parentElement?.style.removeProperty("--" + shot.id + "-exposure");
      video.removeEventListener("loadeddata", ready);
      video.removeEventListener("seeked", seek);
      video.removeAttribute("src");
      video.load();
      video.style.opacity = "0";
    },
  };
}
