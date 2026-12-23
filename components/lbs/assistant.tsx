"use client";
import { Button } from "../ui/button";
import { Textarea } from "../ui/textarea";
import { useState, useEffect } from "react";
import type { Result } from "@/lib/lbs/compute";
import { extractBirth } from "@/lib/lbs/nhap-sinh";
import { answer, bridge } from "@/lib/lbs/ai-bridge";
import type { Documents } from "@/lib/lbs/vault";
import { QuickInput, useExpandedField } from "./bay-cach-nhap";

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
  const expanded = useExpandedField();
  const [draft, write] = useState("");
  const [response, reply] = useState("");
  const [model, setModel] = useState(false);
  useEffect(() => {
    if (bridge() || !navigator.onLine) return;
    const controller = new AbortController();
    fetch("/api/lbs/assistant", { signal: controller.signal })
      .then((r) => r.json())
      .then((data) => setModel(data.available === true))
      .catch(() => setModel(false));
    return () => controller.abort();
  }, []);
  const [busy, wait] = useState(false);
  useEffect(() => () => window.speechSynthesis?.cancel(), []);
  return (
    <div>
      <p>
        {bridge()
          ? "Trợ lý AI"
          : model
            ? "AI cục bộ · Qwen"
            : "Trợ lý trên máy"}{" "}
        · {docs.length} tài liệu tham khảo đã bật
      </p>
      {expanded.dialog}
      <Textarea
        onClick={() =>
          expanded.open({
            label: "Hỏi trợ lý",
            initial: draft,
            onText: (v) => write(v.slice(0, 1500)),
          })
        }
        aria-label="Hỏi trợ lý"
        maxLength={1500}
        placeholder="Hỏi về cung Mệnh hoặc nhập thông tin sinh…"
        value={draft}
        onChange={(e) => write(e.target.value)}
      />
      <div className="lbs-row">
        <QuickInput
          label="Nhập câu hỏi"
          initial={draft}
          onText={(v) => write(v.slice(0, 1500))}
        />
        {extractBirth(draft).date ? (
          <Button variant="secondary" onClick={() => enter(draft)}>
            Lập lá số này
          </Button>
        ) : (
          <Button
            className="primary"
            disabled={!draft.trim() || busy}
            onClick={async () => {
              wait(true);
              try {
                reply(await answer(draft, result, docs, rows, model));
              } finally {
                wait(false);
              }
            }}
          >
            {busy ? "Đang đọc…" : "Hỏi"}
          </Button>
        )}
      </div>
      {response && (
        <>
          <p role="status">{response}</p>
          <Button
            variant="secondary"
            onClick={() => {
              speechSynthesis.cancel();
              const voice = new SpeechSynthesisUtterance(response);
              voice.lang = "vi-VN";
              speechSynthesis.speak(voice);
            }}
          >
            Đọc to
          </Button>
        </>
      )}
    </div>
  );
}
