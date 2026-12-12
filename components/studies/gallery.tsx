"use client";
import { useEffect, useRef, useState } from "react";
import { Check, Copy, Expand, Plus } from "lucide-react";
import { families, imageFor, type Study } from "./catalog";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogTitle,
} from "../ui/dialog";
import { Button } from "../ui/button";
import { Preview } from "./preview";

const storageKey = "tinhban.studies.v1";
export function StudyGallery() {
  const [group, setGroup] = useState(0),
    [choices, setChoices] = useState<string[]>([]);
  const [status, setStatus] = useState(""),
    [open, setOpen] = useState<Study | null>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  const family = families[group];
  useEffect(() => {
    try {
      const saved: unknown = JSON.parse(
        localStorage.getItem(storageKey) ?? "[]",
      );
      if (Array.isArray(saved))
        setChoices(
          families.flatMap(
            (f) => f.studies.find((s) => saved.includes(s.code))?.code ?? [],
          ),
        );
    } catch {
      /* Selection still works in private browsing. */
    }
  }, []);
  function select(s: Study) {
    const next = families.flatMap((f) =>
      f === family
        ? choices.includes(s.code)
          ? []
          : [s.code]
        : (f.studies.find((it) => choices.includes(it.code))?.code ?? []),
    );
    setChoices(next);
    setStatus("");
    try {
      localStorage.setItem(storageKey, JSON.stringify(next));
    } catch {}
  }
  async function copy() {
    try {
      await navigator.clipboard.writeText(choices.join(" – "));
      setStatus("Đã sao chép bộ mã.");
    } catch {
      setStatus("Bạn có thể chọn và sao chép dãy mã bên cạnh.");
    }
  }
  return (
    <div className="shell study-room">
      <div className="study-heading">
        <h1>Bảng chọn mẫu 3D</h1>
        <p>
          Mở từng khung hình để xem chất liệu và xoay hiện vật. Bạn có thể chọn
          một mẫu cho mỗi nhóm.
        </p>
      </div>
      <div className="study-workspace">
        <nav className="study-families" aria-label="Nhóm hiện vật">
          {families.map((f, i) => (
            <button
              key={f.title}
              type="button"
              aria-pressed={i === group}
              onClick={() => {
                setGroup(i);
                setStatus("");
              }}
            >
              {f.title}
              <span>
                {f.studies.find((s) => choices.includes(s.code))?.code ??
                  f.studies.length}
              </span>
            </button>
          ))}
        </nav>
        <section className="study-shelf" aria-label={family.title}>
          <h2>{family.title}</h2>
          <div className="study-grid">
            {family.studies.map((s) => {
              const picked = choices.includes(s.code);
              return (
                <article key={s.code} className="specimen" data-picked={picked}>
                  <button
                    className="specimen-frame"
                    type="button"
                    aria-label={"Xem " + s.title}
                    onClick={(e) => {
                      trigger.current = e.currentTarget;
                      setOpen(s);
                    }}
                  >
                    <img draggable={false} src={imageFor(s)} alt={s.title} />
                    <span>
                      <Expand size={16} />
                    </span>
                  </button>
                  <div className="specimen-info">
                    <small>{s.code}</small>
                    <h3>{s.title}</h3>
                    <p>{s.detail}</p>
                    <Button
                      variant={picked ? "default" : "outline"}
                      aria-pressed={picked}
                      onClick={() => select(s)}
                    >
                      {picked ? <Check size={16} /> : <Plus size={16} />}{" "}
                      {picked ? "Đã chọn" : "Chọn mẫu"} {s.code}
                    </Button>
                  </div>
                </article>
              );
            })}
          </div>
          <div className="study-selection">
            <div>
              <strong>Bộ mẫu đã chọn</strong>
              <p>{choices.length ? choices.join(" – ") : "Chưa chọn mẫu"}</p>
            </div>
            <Button disabled={!choices.length} variant="outline" onClick={copy}>
              <Copy size={15} /> Sao chép mã
            </Button>
            {status && <span role="status">{status}</span>}
          </div>
        </section>
      </div>
      <Dialog
        open={open !== null}
        onOpenChange={(v) => {
          if (!v) setOpen(null);
        }}
      >
        <DialogContent
          className="specimen-dialog"
          onCloseAutoFocus={(e) => {
            const target = trigger.current;
            if (target) {
              e.preventDefault();
              target.focus();
            }
          }}
        >
          {open && (
            <>
              <DialogTitle>
                {open.code} · {open.title}
              </DialogTitle>
              <DialogDescription>{open.detail}</DialogDescription>
              <Preview key={open.code} study={open} />
            </>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
