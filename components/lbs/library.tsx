"use client";

import { useRef, useState } from "react";
import { BookOpen, ChevronDown, FileText, Link2, Trash2 } from "lucide-react";
import { FormSelect } from "../ui/form-select";
import { SelectItem } from "../ui/select";
import { Button } from "../ui/button";
import { Textarea } from "../ui/textarea";
import { FieldError } from "../ui/field-error";
import { useConfirmation } from "./confirmation";
import { systems } from "@/lib/lbs/systems";
import { cleanText, type Documents } from "@/lib/lbs/vault";
import { QuickInput, useExpandedField } from "./bay-cach-nhap";

const options = [["all", "Mọi cách xem"], ...systems, ["traits", "Bẩm sinh"]];
const emptyDraft = { text: "", scope: "all", error: "" };

export function Library({
  docs,
  update,
  admin,
  shared,
  onChangeLibrary,
}: {
  docs: Documents;
  update: (docs: Documents) => boolean;
  admin: boolean;
  shared: boolean;
  onChangeLibrary: (shared: boolean) => void;
}) {
  const expanded = useExpandedField();
  const { ask, dialog } = useConfirmation();
  const field = useRef<HTMLTextAreaElement>(null);
  const [drafts, setDrafts] = useState({
    personal: emptyDraft,
    shared: emptyDraft,
  });
  const key = shared ? "shared" : "personal";
  const draft = drafts[key];
  const editable = admin || !shared;
  const visible = docs
    .map((doc, index) => ({ doc, index }))
    .filter(({ doc }) => doc.shared === shared)
    .reverse();

  function edit(changes: Partial<typeof emptyDraft>) {
    setDrafts((current) => ({
      ...current,
      [key]: { ...current[key], ...changes, error: "" },
    }));
  }
  function write(text: string) {
    edit({ text });
  }
  function save() {
    try {
      if (docs.length >= 60)
        throw Error("Đã đủ 60 tài liệu. Xóa bớt để thêm tài liệu mới.");
      const text = cleanText(draft.text);
      if (
        update([...docs, { text, active: true, scope: draft.scope, shared }])
      ) {
        write("");
      }
    } catch (e) {
      const error = e instanceof Error ? e.message : "Kiểm tra tài liệu.";
      setDrafts((current) => ({
        ...current,
        [key]: { ...current[key], error },
      }));
      field.current?.focus();
    }
  }
  async function remove(doc: Documents[number]) {
    const confirmed = await ask({
      title: "Xóa tài liệu?",
      description: doc.shared
        ? "Tài liệu sẽ bị xóa khỏi thư viện chung trên máy này."
        : "Tài liệu sẽ bị xóa khỏi thư viện cá nhân trên máy này.",
      action: "Xóa tài liệu",
      destructive: true,
    });
    if (confirmed && update(docs.filter((item) => item !== doc))) {
      field.current?.focus({ preventScroll: true });
    }
  }

  return (
    <section className="lbs-card lbs-knowledge">
      {dialog}
      <h1>Thư viện kiến thức</h1>
      <div className="library-tabs" role="group" aria-label="Chọn thư viện">
        {["Của tôi", "Thư viện chung"].map((label, i) => (
          <Button
            variant="secondary"
            key={label}
            aria-pressed={shared === (i === 1)}
            onClick={() => onChangeLibrary(i === 1)}
          >
            {label}
          </Button>
        ))}
      </div>
      <div className={editable ? "lbs-split" : undefined}>
        {editable && (
          <div className="library-editor">
            <h2>{shared ? "Thêm vào thư viện chung" : "Thêm tài liệu"}</h2>
            <label>
              Áp dụng cho
              <FormSelect
                aria-label="Áp dụng cho"
                value={draft.scope}
                onValueChange={(scope) => edit({ scope })}
              >
                {options.map(([id, label]) => (
                  <SelectItem key={id} value={id}>
                    {label}
                  </SelectItem>
                ))}
              </FormSelect>
            </label>
            {expanded.dialog}
            <label>
              Tài liệu
              <Textarea
                ref={field}
                aria-invalid={!!draft.error}
                aria-describedby={
                  draft.error ? "document-error" : "document-hint"
                }
                onClick={() =>
                  expanded.open({
                    label: "Tài liệu",
                    initial: draft.text,
                    onText: write,
                  })
                }
                aria-label="Tài liệu"
                value={draft.text}
                onChange={(e) => write(e.target.value)}
                placeholder="Dán văn bản hoặc liên kết…"
              />
            </label>
            <FieldError id="document-error" message={draft.error} />
            <p id="document-hint">
              Lưu tại trình duyệt. Liên kết chỉ lưu địa chỉ.
            </p>
            <div className="lbs-row lbs-actions">
              <QuickInput initial={draft.text} onText={write} />
              <Button className="primary" onClick={save}>
                Lưu tài liệu
              </Button>
            </div>
          </div>
        )}
        <section className="library-shelf" aria-label="Tài liệu đã lưu">
          <h2 aria-live="polite">Đã lưu ({visible.length})</h2>
          {!visible.length ? (
            <div className="library-empty">
              <BookOpen aria-hidden size={36} strokeWidth={1.35} />
              <div>
                <strong>
                  {shared
                    ? "Chưa có tài liệu chung"
                    : "Chưa có tài liệu cá nhân"}
                </strong>
                <p>
                  {editable
                    ? "Trợ lý dùng tài liệu đang bật khi bạn hỏi về cách xem tương ứng."
                    : "Quản trị viên có thể thêm tài liệu để mọi người cùng xem."}
                </p>
              </div>
            </div>
          ) : (
            <>
              <p>
                {visible.filter(({ doc }) => doc.active).length} tài liệu đang
                bật cho trợ lý.
                {!editable && " Chỉ quản trị viên được chỉnh sửa."}
              </p>
              {visible.map(({ doc, index }) => {
                const Icon = /^https?:\/\//i.test(doc.text) ? Link2 : FileText;
                return (
                  <details key={index} name="library-document">
                    <summary>
                      <Icon size={18} aria-hidden />
                      <span>
                        <strong>{doc.text.slice(0, 100)}</strong>
                        <small>
                          {options.find(([id]) => doc.scope === id)?.[1] ??
                            doc.scope}
                          {" · "}
                          {doc.active ? "Đang bật" : "Đã tắt"}
                        </small>
                      </span>
                      <ChevronDown size={16} aria-hidden />
                    </summary>
                    <p>{doc.text}</p>
                    {editable && (
                      <div className="lbs-row">
                        <Button
                          variant="secondary"
                          onClick={() =>
                            update(
                              docs.map((item) =>
                                item === doc
                                  ? { ...item, active: !item.active }
                                  : item,
                              ),
                            )
                          }
                        >
                          {doc.active ? "Tắt" : "Bật"}
                        </Button>
                        <Button variant="secondary" onClick={() => remove(doc)}>
                          <Trash2 aria-hidden /> Xóa
                        </Button>
                      </div>
                    )}
                  </details>
                );
              })}
            </>
          )}
        </section>
      </div>
    </section>
  );
}
