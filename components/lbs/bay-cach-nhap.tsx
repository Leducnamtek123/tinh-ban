"use client";
import { useEffect, useRef, useState } from "react";
import {
  Camera,
  Mic,
  Paperclip,
  Plus,
  ScanText,
  Video,
  Keyboard,
  SwitchCamera,
} from "lucide-react";
import { Dialog, DialogContent, DialogTitle } from "../ui/dialog";
import { analyze, bridge } from "@/lib/lbs/ai-bridge";

const ways = [
  ["Máy ảnh trực tiếp", SwitchCamera],
  ["Nói để nhập", Mic],
  ["Chụp ảnh", Camera],
  ["Quay phim", Video],
  ["Nhập liệu", Keyboard],
  ["Gửi tệp", Paperclip],
  ["Chuyển ngữ", ScanText],
] as const;
type Speech = {
  lang: string;
  start(): void;
  abort(): void;
  onresult: (e: { results: { transcript: string }[][] }) => void;
  onerror: () => void;
  onend: () => void;
};
type Props = {
  onText: (value: string) => void;
  label?: string;
  purpose?: "birth" | "trait" | "text";
  codes?: string[];
  onPhoto?: (src: string) => void;
  initial?: string;
};
export function QuickInput({
  onText,
  label = "Nhập nhanh",
  purpose = "text",
  codes = [],
  onPhoto,
  initial = "",
}: Props) {
  const [open, show] = useState(false);
  return (
    <Dialog open={open} onOpenChange={show}>
      <button type="button" className="quick-entry" onClick={() => show(true)}>
        <Plus size={16} />
        {label}
      </button>
      {open && (
        <DialogContent className="lbs-popup" aria-describedby={undefined}>
          <DialogTitle>{label}</DialogTitle>
          <Composer
            {...{ onText, purpose, codes, onPhoto, initial }}
            close={() => show(false)}
          />
        </DialogContent>
      )}
    </Dialog>
  );
}
function Composer({
  onText,
  purpose = "text",
  codes = [],
  onPhoto,
  initial,
  close,
}: Props & { close: () => void }) {
  const [draft, write] = useState(initial || "");
  const [image, preview] = useState("");
  const [error, report] = useState("");
  const [busy, wait] = useState(false);
  const [camera, activate] = useState(false);
  const [video, play] = useState("");
  const [listening, listen] = useState(false);
  const field = useRef<HTMLTextAreaElement>(null);
  const player = useRef<HTMLVideoElement>(null);
  const file = useRef<HTMLInputElement>(null);
  const speech = useRef<Speech | null>(null);
  const alive = useRef(true);
  useEffect(() => {
    alive.current = true;
    return () => {
      alive.current = false;
      speech.current?.abort();
    };
  }, []);
  useEffect(
    () => () => {
      if (video) URL.revokeObjectURL(video);
    },
    [video],
  );
  useEffect(() => {
    if (!camera) return;
    let disposed = false;
    let stream: MediaStream | undefined;
    const stop = () => stream?.getTracks().forEach((t) => t.stop());
    async function start() {
      try {
        stream = await navigator.mediaDevices.getUserMedia({
          video: { facingMode: "environment" },
        });
        if (disposed || !player.current) stop();
        else player.current.srcObject = stream;
      } catch {
        report("Chưa mở được máy ảnh. Kiểm tra quyền truy cập.");
        activate(false);
      }
    }
    void start();
    return () => {
      disposed = true;
      stop();
    };
  }, [camera]);
  function choose(i: number) {
    report("");
    if (i === 0) {
      preview("");
      play("");
      activate(true);
      return;
    }
    if (i === 1) {
      if (listening) {
        speech.current?.abort();
        return;
      }
      const api = window as unknown as {
        SpeechRecognition?: new () => Speech;
        webkitSpeechRecognition?: new () => Speech;
      };
      const Recognition = api.SpeechRecognition || api.webkitSpeechRecognition;
      if (!Recognition) {
        report("Trình duyệt chưa hỗ trợ nhập giọng nói.");
        return;
      }
      const recognition = new Recognition();
      speech.current = recognition;
      recognition.lang = "vi-VN";
      recognition.onresult = (e) =>
        write((v) => (v + " " + e.results[0][0].transcript).trim());
      recognition.onend = () => listen(false);
      recognition.onerror = () => report("Chưa nhận được lời nói.");
      try {
        recognition.start();
        listen(true);
      } catch {
        report("Không mở được micro.");
      }
      return;
    }
    if (i === 4 && purpose === "birth" && !draft) {
      onText("");
      close();
      return;
    }
    if (i === 4 || i === 6) {
      field.current?.focus();
      if (i === 6 && navigator.clipboard?.readText)
        void navigator.clipboard
          .readText()
          .then(write)
          .catch(() => report("Dán văn bản vào ô bên dưới."));
      return;
    }
    if (!file.current) return;
    file.current.accept =
      i === 2
        ? "image/*"
        : i === 3
          ? "video/*"
          : "image/*,video/*,text/plain,.txt,.md,.csv";
    if (i === 5) file.current.removeAttribute("capture");
    else file.current.setAttribute("capture", "environment");
    file.current.click();
  }
  async function read(f: File) {
    preview("");
    if (f.size > 25000000) {
      report("Chọn tệp dưới 25 MB.");
      return;
    }
    activate(false);
    play("");
    if (f.type.startsWith("video/")) {
      play(URL.createObjectURL(f));
      return;
    }
    if (f.type.startsWith("image/")) {
      const reader = new FileReader();
      reader.onload = () => preview(String(reader.result));
      reader.onerror = () => report("Không đọc được ảnh.");
      reader.readAsDataURL(f);
    } else if (
      f.size <= 100000 &&
      (f.type.startsWith("text/") || /\.(txt|md|csv)$/i.test(f.name))
    )
      write(await f.text());
    else report("Chọn ảnh, video hoặc tệp chữ nhỏ hơn 100 KB.");
  }
  function frame() {
    const v = player.current;
    if (!v?.videoWidth) return;
    const canvas = document.createElement("canvas");
    canvas.width = v.videoWidth;
    canvas.height = v.videoHeight;
    canvas.getContext("2d")?.drawImage(v, 0, 0);
    preview(canvas.toDataURL("image/jpeg", 0.9));
    activate(false);
    play("");
  }
  async function send() {
    if (!bridge()) {
      report("Chưa kết nối AI. Hãy điền tay hoặc dùng tệp chữ.");
      return;
    }
    if (!confirm("Đồng ý gửi ảnh này một lần cho trợ lý AI để đọc thông tin?"))
      return;
    wait(true);
    try {
      const text = await analyze(image, purpose, codes);
      if (alive.current) write(text);
    } catch {
      report("AI chưa đọc được ảnh. Hãy kiểm tra và điền tay.");
    } finally {
      wait(false);
    }
  }
  return (
    <div className="lbs-compose">
      <input
        hidden
        type="file"
        ref={file}
        onChange={(e) => {
          const f = e.target.files?.[0];
          if (f) void read(f).catch(() => report("Không đọc được tệp."));
          e.target.value = "";
        }}
      />
      <div className="lbs-ways">
        {ways.map(([name, Icon], i) => (
          <button type="button" key={name} onClick={() => choose(i)}>
            <Icon size={17} />
            {listening && i === 1 ? "Dừng nghe" : name}
          </button>
        ))}
      </div>
      {(camera || video) && (
        <>
          <video
            key={video}
            ref={player}
            src={video || undefined}
            muted
            autoPlay
            playsInline
            controls={!!video}
          />
          <button type="button" onClick={frame}>
            Lấy khung hình
          </button>
        </>
      )}
      {image && (
        <>
          <img alt="Ảnh vừa chọn" src={image} />
          <button type="button" disabled={busy} onClick={send}>
            {busy ? "Đang đọc…" : "Đọc ảnh bằng AI"}
          </button>
        </>
      )}
      <textarea
        aria-label="Nội dung nhập"
        ref={field}
        value={draft}
        onChange={(e) => write(e.target.value)}
        placeholder={
          purpose === "birth"
            ? "Tên An, nữ, sinh 15/05/1990 dương lịch lúc 8h30 tại Hà Nội"
            : "Nhập hoặc dán văn bản…"
        }
      />
      {error && <p role="alert">{error}</p>}
      <div className="lbs-row">
        <button type="button" onClick={() => choose(1)} aria-label="Micro">
          <Mic size={18} />
        </button>
        <button
          type="button"
          className="primary"
          disabled={busy || (!draft.trim() && !(image && onPhoto))}
          onClick={() => {
            if (image) onPhoto?.(image);
            if (draft.trim()) onText(draft.trim());
            close();
          }}
        >
          Xong
        </button>
      </div>
    </div>
  );
}
