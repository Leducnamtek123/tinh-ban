"use client";
import { Textarea } from "../ui/textarea";
import { privateText } from "@/lib/lbs/ai-bridge";
import { QuickInput } from "../lbs/bay-cach-nhap";
import { useEffect, useRef, useState } from "react";
import {
  ArrowUp,
  ArrowUpRight,
  Check,
  Copy,
  MessageCircle,
  Square,
} from "lucide-react";
import type { Birth, Evidence } from "@/lib/types";
import { chatHistory, questionLimit } from "@/lib/chat-history";

type Turn = {
  role: "user" | "assistant";
  content: string;
  sources?: Evidence[];
  next?: string;
  incomplete?: boolean;
};
const prompts = [
  "Công việc của tôi có điểm mạnh nào?",
  "Cách đọc cung Tài Bạch của tôi?",
  "Cung Phu Thê gợi điều gì về tình cảm?",
];

export function ChartChat({
  birth,
  palace,
  onEvidence,
}: {
  birth: Birth;
  palace: string;
  onEvidence: (e: Evidence, button: HTMLButtonElement) => void;
}) {
  const [turns, setTurns] = useState<Turn[]>([]),
    [draft, setDraft] = useState(""),
    [busy, setBusy] = useState(false),
    [error, setError] = useState(""),
    [copied, setCopied] = useState(-1);
  const request = useRef<AbortController | null>(null),
    log = useRef<HTMLDivElement>(null),
    input = useRef<HTMLTextAreaElement>(null),
    follow = useRef(true);
  useEffect(() => () => request.current?.abort(), []);
  useEffect(() => {
    if (follow.current && log.current)
      log.current.scrollTop = log.current.scrollHeight;
  }, [turns, busy]);
  async function ask(question: string, prior = turns) {
    const text = question.trim();
    if (!text || Array.from(text).length > questionLimit || request.current)
      return;
    const clean = prior.slice();
    if (clean.at(-1)?.incomplete) {
      clean.splice(-2);
    }
    const user: Turn = { role: "user", content: text },
      history = [...clean, user];
    const messages = chatHistory(
      history.map((turn) => ({
        ...turn,
        content: privateText(turn.content, birth.name),
      })),
    );
    const control = new AbortController();
    request.current = control;
    follow.current = true;
    setTurns([
      ...history,
      { role: "assistant", content: "", incomplete: true },
    ]);
    setError("");
    setDraft("");
    setBusy(true);
    let answer = "",
      complete = false;
    try {
      const res = await fetch("/api/tro-ly", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          birth: { ...birth, name: "" },
          messages,
          palace,
        }),
        signal: control.signal,
      });
      if (!res.ok)
        throw Error((await res.json()).error || "Chưa gửi được câu hỏi.");
      if (!res.body) throw Error("Thiếu phản hồi từ mô hình.");
      const reader = res.body.getReader(),
        decoder = new TextDecoder();
      let tail = "";
      while (true) {
        const { done, value } = await reader.read();
        tail += decoder.decode(value, { stream: !done });
        const lines = tail.split("\n");
        tail = lines.pop() ?? "";
        for (const line of lines) {
          if (!line) continue;
          const e = JSON.parse(line);
          if (e.error) throw Error(e.error);
          if (e.delta) {
            answer += e.delta;
            setTurns([
              ...history,
              { role: "assistant", content: answer, incomplete: true },
            ]);
          }
          if (e.done) {
            setTurns([
              ...history,
              {
                role: "assistant",
                content: e.answer,
                sources: e.sources,
                next: e.followUp,
              },
            ]);
            complete = true;
          }
        }
        if (done) break;
      }
      if (!complete) throw Error("Phản hồi chưa hoàn tất.");
    } catch (e) {
      setError(
        control.signal.aborted
          ? "Đã dừng trả lời."
          : e instanceof Error
            ? e.message
            : "Chưa kết nối được.",
      );
    } finally {
      request.current = null;
      setBusy(false);
    }
  }
  function retry() {
    const last = turns.at(-2);
    if (last?.role === "user") void ask(last.content, turns.slice(0, -2));
  }
  async function copy(text: string, i: number) {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(i);
    } catch {
      setError("Trình duyệt chưa cho phép sao chép.");
    }
  }
  return (
    <section className="chart-chat" aria-label="Trợ lý Tinh Bàn">
      <div className="chat-mast">
        <span className="ink-seal" aria-hidden="true">
          天機
        </span>
        <div>
          <h2>Trợ lý Tinh Bàn</h2>
          <small>Qwen3 · AI trên máy</small>
        </div>
      </div>
      <p className="chat-context">
        <i /> Đang dùng lá số này · cung {palace}
      </p>
      <div
        ref={log}
        className="chat-log"
        role="log"
        aria-label="Hội thoại"
        aria-live="off"
        onScroll={() => {
          const e = log.current;
          if (e)
            follow.current = e.scrollHeight - e.scrollTop - e.clientHeight < 55;
        }}
      >
        {!turns.length && (
          <div className="chat-empty">
            <MessageCircle size={22} />
            <h3>Bạn muốn hiểu điều gì?</h3>
            <p>Hỏi về một cung hoặc chọn câu hỏi để bắt đầu.</p>
            {prompts.map((q) => (
              <button key={q} onClick={() => ask(q)}>
                {q}
                <ArrowUpRight size={13} />
              </button>
            ))}
          </div>
        )}
        {turns.map((t, i) => (
          <div key={i} className={"chat-turn " + t.role}>
            <strong>{t.role === "user" ? "Bạn" : "Tinh Bàn"}</strong>
            {t.content && <p>{t.content}</p>}
            {busy && i === turns.length - 1 && !t.content && (
              <p className="chat-thinking">Đang đọc lá số…</p>
            )}
            {t.sources?.length ? (
              <div className="chat-sources">
                <small>Căn cứ trên thiên bàn</small>
                {t.sources.map((s, j) => (
                  <button
                    key={j}
                    onClick={(e) => onEvidence(s, e.currentTarget)}
                  >
                    {s.palace} tại {s.branch} ·{" "}
                    {s.stars.join(" · ") || "Vô chính diệu"}{" "}
                    <ArrowUpRight size={12} />
                  </button>
                ))}
              </div>
            ) : null}
            {t.role === "assistant" && !t.incomplete && (
              <button
                type="button"
                className="copy-answer"
                aria-label="Sao chép câu trả lời"
                onClick={() => copy(t.content, i)}
              >
                {copied === i ? <Check size={13} /> : <Copy size={13} />}{" "}
                {copied === i ? "Đã chép" : "Sao chép"}
              </button>
            )}
          </div>
        ))}
      </div>
      {error && (
        <div role="status" className="chat-error">
          {error}{" "}
          {turns.at(-1)?.incomplete && (
            <button type="button" onClick={retry}>
              Thử lại
            </button>
          )}
        </div>
      )}
      {!busy && turns.at(-1)?.next && (
        <button
          type="button"
          className="chat-follow"
          onClick={() => ask(turns.at(-1)!.next!)}
        >
          {turns.at(-1)?.next} <ArrowUpRight size={13} />
        </button>
      )}
      <QuickInput
        label="Nhập câu hỏi"
        initial={draft}
        onText={(v) => setDraft(Array.from(v).slice(0, questionLimit).join(""))}
      />
      <form
        noValidate
        className="chat-compose"
        onSubmit={(e) => {
          e.preventDefault();
          void ask(draft);
        }}
      >
        <label className="sr-only" htmlFor="chat-question">
          Câu hỏi cho trợ lý
        </label>
        <Textarea
          id="chat-question"
          ref={input}
          value={draft}
          rows={2}
          placeholder={
            turns.length ? "Hỏi tiếp về lá số…" : "Hỏi về lá số của bạn…"
          }
          onChange={(e) =>
            setDraft(
              Array.from(e.target.value).slice(0, questionLimit).join(""),
            )
          }
          onKeyDown={(e) => {
            if (
              e.key === "Enter" &&
              !e.shiftKey &&
              !e.nativeEvent.isComposing
            ) {
              e.preventDefault();
              void ask(draft);
            }
          }}
        />
        {busy ? (
          <button
            type="button"
            title="Dừng trả lời"
            aria-label="Dừng trả lời"
            onClick={() => request.current?.abort()}
          >
            <Square size={14} />
          </button>
        ) : (
          <button
            type="submit"
            title="Gửi câu hỏi"
            aria-label="Gửi câu hỏi"
            disabled={!draft.trim()}
          >
            <ArrowUp size={16} />
          </button>
        )}
      </form>
      <span className="sr-only" role="status">
        {busy
          ? "Trợ lý đang trả lời"
          : turns.length && !error
            ? "Đã nhận câu trả lời"
            : ""}
      </span>
      <small className="chat-note">
        Lời luận mang tính tham khảo. Bấm căn cứ để đối chiếu.
      </small>
    </section>
  );
}
