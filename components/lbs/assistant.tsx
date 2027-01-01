"use client";
import { useAccount } from "../account/google-login";
import { Button } from "../ui/button";
import { gopY, loiVaiTro } from "@/lib/lbs/staff";
import { aiDangDung } from "@/lib/lbs/management";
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
  slug,
}: {
  result: Result;
  docs: Documents;
  rows: string[];
  slug: string;
  enter: (v: string) => void;
}) {
  const { user } = useAccount();
  const expanded = useExpandedField();
  const [draft, write] = useState("");
  const [response, reply] = useState("");
  const [model, setModel] = useState(false);
  useEffect(() => {
    if (aiDangDung() || bridge() || !navigator.onLine) return;
    const controller = new AbortController();
    fetch("/api/lbs/assistant", { signal: controller.signal })
      .then((r) => r.json())
      .then((data) => setModel(data.available === true))
      .catch(() => setModel(false));
    return () => controller.abort();
  }, []);
  const [comment, edit] = useState("");
  const [issue, report] = useState("");
  const [feedback, sent] = useState(false);
  const { ai } = loiVaiTro(slug);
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
                edit("");
                report("");
                sent(false);
                reply(
                  await answer(
                    draft,
                    result,
                    docs,
                    rows,
                    model,
                    slug,
                    [],
                    undefined,
                    user?.subject,
                  ),
                );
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
          <strong>{aiDangDung() ? "Trên máy" : ai.ten}</strong>
          <p role="status">{response}</p>
          {feedback ? (
            <small>Đã ghi nhận góp ý.</small>
          ) : (
            <div>
              <details>
                <summary>Góp ý cho quản trị</summary>
                <Textarea
                  aria-label="Góp ý"
                  placeholder="Bỏ thông tin riêng tư trước khi gửi báo lỗi"
                  value={comment}
                  maxLength={600}
                  onChange={(e) => edit(e.target.value)}
                />
              </details>
              {issue && <p role="alert">{issue}</p>}
              <div className="lbs-row">
                {(["thich", "bao-loi"] as const).map((type) => (
                  <Button
                    key={type}
                    onClick={() => {
                      try {
                        gopY(ai.ma, type, comment);
                        sent(true);
                      } catch {
                        report("Chưa lưu được góp ý.");
                      }
                    }}
                  >
                    {type === "thich" ? "Hữu ích" : "Báo lỗi"}
                  </Button>
                ))}
              </div>
            </div>
          )}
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
