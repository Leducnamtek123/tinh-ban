"use client";
import {
  createContext,
  useContext,
  useEffect,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { SoundGlyph } from "../ui/navigation-icons";
import { Pause, Play, Repeat1 } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogTitle,
  DialogTrigger,
} from "../ui/dialog";

const tracks = [
  {
    id: "son-thuy-thanh-am",
    name: "Sơn Thủy Thanh Âm",
    han: "山水清音",
    group: "Cầm vận",
    seconds: 7449,
  },
  {
    id: "lan-dinh-cam-van",
    name: "Lan Đình Cầm Vận",
    han: "蘭亭琴韻",
    group: "Cầm vận",
    seconds: 193,
  },
  {
    id: "nhat-nguyet-tinh-ha",
    name: "Nhật Nguyệt Tinh Hà",
    han: "日月星河",
    group: "Tinh không",
    seconds: 3763,
  },
  {
    id: "van-du-tinh-hai",
    name: "Vân Du Tinh Hải",
    han: "雲遊星海",
    group: "Tinh không",
    seconds: 1819,
  },
];
type Track = (typeof tracks)[number];

const fmt = (s: number) =>
  (s >= 3600 ? Math.floor(s / 3600) + ":" : "") +
  String(Math.floor(s / 60) % 60).padStart(s >= 3600 ? 2 : 1, "0") +
  ":" +
  String(s % 60).padStart(2, "0");
const Music = createContext<{
  current: Track;
  playing: boolean;
  choose: (t: Track) => void;
  error: string;
} | null>(null);

export function MusicProvider({ children }: { children: ReactNode }) {
  const audio = useRef<HTMLAudioElement>(null);
  const [current, setCurrent] = useState(tracks[0]);
  const [playing, setPlaying] = useState(false);
  const [error, setError] = useState("");
  const autoStart = useRef(true);
  useEffect(() => {
    const el = audio.current!;
    const selected = tracks[Math.floor(Math.random() * tracks.length)];
    setCurrent(selected);
    el.src = "/music/" + selected.id + ".m4a";
    el.volume = 0.32;
    let active = true;
    const unlock = (event: Event) => {
      if (
        !event.isTrusted ||
        !autoStart.current ||
        (event.target instanceof Element &&
          event.target.closest(".music-category"))
      )
        return;
      start();
    };
    function remove() {
      document.removeEventListener("click", unlock, true);
      document.removeEventListener("keydown", unlock, true);
      document.removeEventListener("touchend", unlock, true);
    }
    function start() {
      void el
        .play()
        .then(() => {
          if (active) remove();
        })
        .catch(() => {});
    }
    document.addEventListener("click", unlock, true);
    document.addEventListener("keydown", unlock, true);
    document.addEventListener("touchend", unlock, true);
    start();
    return () => {
      active = false;
      remove();
    };
  }, []);
  function choose(track: Track) {
    const el = audio.current!;
    autoStart.current = false;
    setError("");
    if (track.id === current.id && !el.paused) {
      el.pause();
      return;
    }
    if (track.id !== current.id) {
      el.src = "/music/" + track.id + ".m4a";
      setCurrent(track);
    }
    void el.play().catch((e: DOMException) => {
      if (e.name !== "AbortError")
        setError("Chưa phát được bản nhạc. Bạn nhấn phát để thử lại.");
    });
  }
  return (
    <Music.Provider value={{ current, playing, choose, error }}>
      {children}
      <audio
        ref={audio}

        loop
        preload="none"
        onPlay={() => setPlaying(true)}
        onPause={() => setPlaying(false)}
        onError={() => setError("Chưa tải được tệp nhạc.")}
      />
    </Music.Provider>
  );
}

export function MusicLibrary() {
  const music = useContext(Music)!;
  return (
    <Dialog>
      <DialogTrigger asChild>
        <button
          type="button"
          className="chrome-tool"
          aria-label="Mở thư viện nhạc"
          title="Thư viện nhạc"
        >
          <SoundGlyph size={21} />
          <span>Nhạc</span>
        </button>
      </DialogTrigger>
      <DialogContent className="music-dialog">
        <DialogTitle>Nhạc nền</DialogTitle>
        <DialogDescription>Chọn nhạc cho hành trình của bạn.</DialogDescription>
        {["Cầm vận", "Tinh không"].map((group) => (
          <section key={group} className="music-category">
            <h3>{group}</h3>
            {tracks
              .filter((t) => t.group === group)
              .map((t) => {
                const selected = music.current.id === t.id,
                  playing = selected && music.playing;
                return (
                  <button
                    key={t.id}
                    type="button"
                    data-selected={selected}
                    aria-label={(playing ? "Tạm dừng " : "Phát ") + t.name}
                    onClick={() => music.choose(t)}
                  >
                    {playing ? <Pause size={17} /> : <Play size={17} />}
                    <span>
                      <b>{t.name}</b>
                      <small lang="zh-Hant">{t.han}</small>
                    </span>
                    {selected && <Repeat1 size={16} aria-label="Lặp lại" />}
                    <time>{fmt(t.seconds)}</time>
                  </button>
                );
              })}
          </section>
        ))}
        <div className="music-status" role="status">
          {music.error ||
            (music.playing ? "Đang phát · " : "Đã chọn · ") +
              music.current.name +
              " · Lặp lại"}
        </div>
      </DialogContent>
    </Dialog>
  );
}
