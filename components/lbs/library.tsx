"use client";
import { useState } from "react";
import { systems } from "@/lib/lbs/systems";
import { cleanText, type Documents } from "@/lib/lbs/vault";
import { QuickInput, useExpandedField } from "./bay-cach-nhap";

export function Library({
  docs,
  update,
  admin,
}: {
  docs: Documents;
  update: (docs: Documents) => boolean;
  admin: boolean;
}) {
  const expanded = useExpandedField();
  const [shared, change] = useState(false);
  const [scope, setScope] = useState("all");
  const [draft, write] = useState("");
  const [error, report] = useState("");
  const options = [["all", "Mọi cách xem"], ...systems, ["traits", "Bẩm sinh"]];
  const editable = admin || !shared;
  return (
    <section className="lbs-card lbs-knowledge">
      <h1>Thư viện kiến thức</h1>
      <div className="lbs-row">
        {["Của tôi", "Thư viện chung"].map((v, i) => (
          <button
            key={v}
            aria-pressed={shared === !!i}
            onClick={() => change(!!i)}
          >
            {v}
          </button>
        ))}
      </div>
      <p>
        Bản demo lưu trên trình duyệt. Liên kết chỉ lưu địa chỉ. Tài liệu đang
        bật được gửi kèm khi bạn hỏi AI.
      </p>
      {editable && (
        <>
          <label>
            Áp dụng cho
            <select
              aria-label="Áp dụng cho"
              value={scope}
              onChange={(e) => setScope(e.target.value)}
            >
              {options.map(([id, v]) => (
                <option key={id} value={id}>
                  {v}
                </option>
              ))}
            </select>
          </label>
          {expanded.dialog}
          <label>
            Tài liệu
            <textarea
              onClick={() =>
                expanded.open({
                  label: "Tài liệu",
                  initial: draft,
                  onText: write,
                })
              }
              aria-label="Tài liệu"
              value={draft}
              onChange={(e) => write(e.target.value)}
              placeholder="Văn bản hoặc đường dẫn https…"
            />
          </label>
          <div className="lbs-row">
            <QuickInput initial={draft} onText={write} />
            <button
              className="primary"
              onClick={() => {
                try {
                  if (docs.length >= 60) throw Error("Đã đủ 60 tài liệu.");
                  const text = cleanText(draft);
                  if (
                    update([...docs, { text, active: true, scope, shared }])
                  ) {
                    write("");
                    report("");
                  }
                } catch (e) {
                  report(e instanceof Error ? e.message : "Kiểm tra tài liệu.");
                }
              }}
            >
              Lưu tài liệu
            </button>
          </div>
          {error && <p role="alert">{error}</p>}
        </>
      )}
      {docs.map(
        (d, i) =>
          d.shared === shared && (
            <details key={i}>
              <summary>
                {options.find(([k]) => d.scope === k)?.[1]} ·{" "}
                {d.text.slice(0, 50)}
              </summary>
              <p>{d.text}</p>
              {editable && (
                <div className="lbs-row">
                  <button
                    onClick={() =>
                      update(
                        docs.map((v, j) =>
                          i === j ? { ...v, active: !v.active } : v,
                        ),
                      )
                    }
                  >
                    {d.active ? "Tắt" : "Bật"}
                  </button>
                  <button
                    onClick={() => update(docs.filter((_, j) => j !== i))}
                  >
                    Xóa
                  </button>
                </div>
              )}
            </details>
          ),
      )}
    </section>
  );
}
