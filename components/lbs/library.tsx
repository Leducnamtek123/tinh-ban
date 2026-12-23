"use client";
import { FormSelect } from "../ui/form-select";
import { SelectItem } from "../ui/select";
import { Button } from "../ui/button";
import { Textarea } from "../ui/textarea";
import { FieldError } from "../ui/field-error";
import { useConfirmation } from "./confirmation";
import { useState, useRef } from "react";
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
  const { ask, dialog } = useConfirmation();
  const field = useRef<HTMLTextAreaElement>(null);
  const [draft, setDraft] = useState("");
  const [error, report] = useState("");
  function write(value: string) {
    setDraft(value);
    report("");
  }
  const options = [["all", "Mọi cách xem"], ...systems, ["traits", "Bẩm sinh"]];
  const editable = admin || !shared;
  return (
    <section className="lbs-card lbs-knowledge">
      {dialog}
      <h1>Thư viện kiến thức</h1>
      <div className="lbs-row">
        {["Của tôi", "Thư viện chung"].map((v, i) => (
          <Button
            variant="secondary"
            key={v}
            aria-pressed={shared === !!i}
            onClick={() => change(!!i)}
          >
            {v}
          </Button>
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
            <FormSelect
              aria-label="Áp dụng cho"
              value={scope}
              onValueChange={(value) => setScope(value)}
            >
              {options.map(([id, v]) => (
                <SelectItem key={id} value={id}>
                  {v}
                </SelectItem>
              ))}
            </FormSelect>
          </label>
          {expanded.dialog}
          <label>
            Tài liệu
            <Textarea
              ref={field}
              aria-invalid={!!error}
              aria-describedby={error ? "document-error" : undefined}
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
          <FieldError id="document-error" message={error} />
          <div className="lbs-row">
            <QuickInput initial={draft} onText={write} />
            <Button
              className="primary"
              onClick={() => {
                try {
                  if (docs.length >= 60) throw Error("Đã đủ 60 tài liệu.");
                  const text = cleanText(draft);
                  if (
                    update([...docs, { text, active: true, scope, shared }])
                  ) {
                    write("");
                  }
                } catch (e) {
                  field.current?.focus();
                  report(e instanceof Error ? e.message : "Kiểm tra tài liệu.");
                }
              }}
            >
              Lưu tài liệu
            </Button>
          </div>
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
                  <Button
                    variant="secondary"
                    onClick={() =>
                      update(
                        docs.map((v, j) =>
                          i === j ? { ...v, active: !v.active } : v,
                        ),
                      )
                    }
                  >
                    {d.active ? "Tắt" : "Bật"}
                  </Button>
                  <Button
                    variant="secondary"
                    onClick={async () => {
                      if (
                        await ask({
                          title: "Xóa tài liệu?",
                          description: d.shared
                            ? "Tài liệu sẽ bị xóa khỏi thư viện chung trên máy này."
                            : "Tài liệu sẽ bị xóa khỏi thư viện cá nhân trên máy này.",
                          action: "Xóa tài liệu",
                          destructive: true,
                        })
                      )
                        update(docs.filter((_, j) => j !== i));
                    }}
                  >
                    Xóa
                  </Button>
                </div>
              )}
            </details>
          ),
      )}
    </section>
  );
}
