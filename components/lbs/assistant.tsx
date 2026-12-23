"use client";
import { useState, useEffect } from "react";
import type { Result } from "@/lib/lbs/compute";
import { extractBirth } from "@/lib/lbs/nhap-sinh";
import { answer, bridge } from "@/lib/lbs/ai-bridge";
import type { Documents } from "@/lib/lbs/vault";
import { QuickInput } from "./bay-cach-nhap";

export function Assistant({
  result,
  docs,
  rows,
  enter,
}: {
  result: Result;
  docs: Documents;
  rows: string[];
  enter: (v: string) => void;
}) {
  const [draft, write] = useState("");
  const [response, reply] = useState("");
  const [busy, wait] = useState(false);
  useEffect(() => () => window.speechSynthesis?.cancel(), []);
  return (
    <div>
      <p>
        {bridge() ? "Trợ lý AI" : "Trợ lý trên máy"} · {docs.length} tài liệu
        tham khảo đã bật
      </p>
      <textarea
        aria-label="Hỏi trợ lý"
        placeholder="Hỏi về cung Mệnh hoặc nhập thông tin sinh…"
        value={draft}
        onChange={(e) => write(e.target.value)}
      />
      <div className="lbs-row">
        <QuickInput label="Nhập câu hỏi" initial={draft} onText={write} />
        {extractBirth(draft).date ? (
          <button onClick={() => enter(draft)}>Lập lá số này</button>
        ) : (
          <button
            className="primary"
            disabled={!draft.trim() || busy}
            onClick={async () => {
              wait(true);
              try {
                reply(await answer(draft, result, docs, rows));
              } finally {
                wait(false);
              }
            }}
          >
            {busy ? "Đang đọc…" : "Hỏi"}
          </button>
        )}
      </div>
      {response && (
        <>
          <p role="status">{response}</p>
          <button
            onClick={() => {
              speechSynthesis.cancel();
              const voice = new SpeechSynthesisUtterance(response);
              voice.lang = "vi-VN";
              speechSynthesis.speak(voice);
            }}
          >
            Đọc to
          </button>
        </>
      )}
    </div>
  );
}
