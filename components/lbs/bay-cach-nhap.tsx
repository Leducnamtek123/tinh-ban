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
import { Dialog, DialogContent, DialogTitle, DialogTrigger } from "../ui/dialog";
import { useConfirmation } from "./confirmation";
import { Button } from "../ui/button";
import { FormSelect } from "../ui/form-select";
import { SelectItem } from "../ui/select";
import { Textarea } from "../ui/textarea";
import { FieldError } from "../ui/field-error";
import { recognizeText } from "@/lib/lbs/ocr";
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
  suggestions?: string[];
  onPhoto?: (src: string) => void;
  initial?: string;
  disabled?: boolean;
};
export function QuickInput({
  onText,
  disabled,
  label = "Nhập nhanh",
  purpose = "text",
  codes = [],
  onPhoto,
  initial = "",
}: Props) {
  const [open, show] = useState(false);
  return (
    <Dialog open={open} onOpenChange={show}>
      <DialogTrigger asChild>
        <Button
          variant="secondary"
          type="button"
          className="quick-entry"
          disabled={disabled}
        >
          <Plus size={16} />
          {label}
        </Button>
      </DialogTrigger>
      {open && (
        <Editor
          {...{ label, onText, purpose, codes, onPhoto, initial }}
          close={() => show(false)}
        />
      )}
    </Dialog>
  );
}
function Editor({
  label,
  opener,
  ...props
}: Props & { close: () => void; opener?: HTMLElement }) {
  return (
    <DialogContent
      className="lbs-popup"
      aria-describedby={undefined}
      onCloseAutoFocus={(event) => {
        if (opener?.isConnected) {
          event.preventDefault();
          opener.focus({ preventScroll: true });
        }
      }}
    >
      <DialogTitle>{label}</DialogTitle>
      <Composer {...props} />
    </DialogContent>
  );
}
export function useExpandedField() {
  const [editing, set] = useState<Props & { opener?: HTMLElement }>();
  function open(props: Props) {
    if (!window.matchMedia("(max-width: 820px)").matches) return;
    const active = document.activeElement;
    set({ ...props, opener: active instanceof HTMLElement ? active : undefined });
  }
  const dialog = (
    <Dialog
      open={!!editing}
      onOpenChange={(value) => {
        if (!value) set(undefined);
      }}
    >
      {editing && <Editor {...editing} close={() => set(undefined)} />}
    </Dialog>
  );
  return { open, dialog };
}
function Composer({
  onText,
  purpose = "text",
  codes = [],
  onPhoto,
  initial,
  suggestions,
  close,
}: Props & { close: () => void }) {
  const { allowed, dialog } = useConfirmation();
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
  const reading = useRef<AbortController | null>(null);
  useEffect(() => {
    alive.current = true;
    return () => {
      alive.current = false;
      speech.current?.abort();
      reading.current?.abort();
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
  async function readLocally() {
    report("");
    wait(true);
    const controller = new AbortController();
    reading.current = controller;
    try {
      const text = await recognizeText(image, controller.signal);
      if (alive.current) write(text);
    } catch {
      if (alive.current)
        report("Chưa đọc được chữ. Hãy chọn ảnh rõ hơn hoặc nhập tay.");
    } finally {
      if (alive.current) wait(false);
    }
  }
  async function send() {
    if (!bridge()) {
      report("Chưa kết nối AI. Hãy điền tay hoặc dùng tệp chữ.");
      return;
    }
    if (!(await allowed("analyze_photo_with_ai"))) return;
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
      {dialog}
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
          <Button
            variant="secondary"
            type="button"
            disabled={busy}
            key={name}
            onClick={() => choose(i)}
          >
            <Icon size={17} />
            {listening && i === 1 ? "Dừng nghe" : name}
          </Button>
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
          <Button variant="secondary" type="button" onClick={frame}>
            Lấy khung hình
          </Button>
        </>
      )}
      {image && (
        <>
          <img alt="Ảnh vừa chọn" src={image} />
          {purpose !== "trait" && (
            <Button
              variant="secondary"
              type="button"
              disabled={busy}
              onClick={readLocally}
            >
              {busy ? "Đang đọc…" : "Đọc chữ trên máy"}
            </Button>
          )}
          {bridge() && (
            <Button
              variant="secondary"
              type="button"
              disabled={busy}
              onClick={send}
            >
              {busy ? "Đang đọc…" : "Đọc ảnh bằng AI"}
            </Button>
          )}
        </>
      )}
      {suggestions && (
        <FormSelect
          aria-label="Chọn nơi sinh"
          placeholder="Chọn thành phố"
          value={suggestions.includes(draft) ? draft : ""}
          onValueChange={write}
        >
          {suggestions.map((city) => (
            <SelectItem key={city} value={city}>
              {city}
            </SelectItem>
          ))}
        </FormSelect>
      )}
      <Textarea
        aria-label="Nội dung nhập"
        ref={field}
        value={draft}
        onChange={(e) => {
          report("");
          write(e.target.value);
        }}
        placeholder={
          suggestions
            ? "Hoặc nhập nơi sinh khác…"
            : purpose === "birth"
              ? "Tên An, nữ, sinh 15/05/1990 dương lịch lúc 8h30 tại Hà Nội"
              : "Nhập hoặc dán văn bản…"
        }
      />
      <FieldError id="composer-error" message={error} />
      <div className="lbs-row">
        <Button
          variant="secondary"
          type="button"
          onClick={() => choose(1)}
          aria-label="Micro"
        >
          <Mic size={18} />
        </Button>
        <Button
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
        </Button>
      </div>
    </div>
  );
}
