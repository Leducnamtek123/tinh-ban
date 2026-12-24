"use client";
import { useState } from "react";
import Link from "next/link";
import { ChevronRight } from "lucide-react";
import {
  NHOM_TU_DIEN,
  timMuc,
  timTrongTuDien,
  type NhomTuDien,
  type MucTuDien,
} from "@/lib/lbs/dictionary/tu-dien";
import {
  chiTiet,
  voiLaSo,
  deBaiAi,
} from "@/lib/lbs/dictionary/tu-dien-chi-tiet";
import { detailsFor } from "@/lib/lbs/chart-details";
import type { Result } from "@/lib/lbs/compute";
import { answer } from "@/lib/lbs/ai-bridge";
import { Input } from "../ui/input";
import { Button } from "../ui/button";
import { FormSelect } from "../ui/form-select";
import { SelectItem } from "../ui/select";
import { Dialog, DialogTitle, DialogContent } from "../ui/dialog";

export function TermDialog({
  term,
  result,
  close,
  read,
  link,
}: {
  term: string | MucTuDien;
  result?: Result;
  close: () => void;
  read?: (title: string) => void;
  link?: boolean;
}) {
  const [reply, set] = useState("");
  const [busy, wait] = useState(false);
  const entry = typeof term === "string" ? timMuc(term) : term;
  const chart = result?.chart ?? null;
  const info = result ? detailsFor(result) : null;
  const detail = entry ? chiTiet(entry) : null;
  const local = entry
    ? voiLaSo(
        entry,
        chart,
        info?.them ?? null,
        typeof term === "string" ? term : entry.ten,
      )
    : null;
  const house =
    entry?.nhom === "cung"
      ? entry.ten
      : chart?.houses[local?.chi[0] ?? -1]?.title;
  return (
    <Dialog
      open
      onOpenChange={(open) => {
        if (!open) close();
      }}
    >
      <DialogContent
        aria-describedby={undefined}
        className="lbs-popup term-panel"
      >
        <DialogTitle>{entry?.ten ?? String(term)}</DialogTitle>
        {entry && detail && local ? (
          <>
            <p>{entry.nghia}</p>
            {!entry.khongLuan && (
              <>
                <div className="term-facts">
                  {detail.tinhChat.map((t) => (
                    <div key={t.nhan}>
                      <small>{t.nhan}</small>
                      <strong>{t.gia}</strong>
                    </div>
                  ))}
                </div>
                {chart && (
                  <>
                    <h3>Trên lá số đang xem</h3>
                    {[...local.viTri, ...local.luan].map((line, i) => (
                      <p key={i}>{line}</p>
                    ))}
                    {house && read && (
                      <Button
                        onClick={() => {
                          close();
                          read(house);
                        }}
                      >
                        Đọc cung {house}
                      </Button>
                    )}
                  </>
                )}
                {detail.doSang && (
                  <details>
                    <summary>Độ sáng theo địa chi</summary>
                    <p>
                      {detail.doSang
                        .map((d) => d.chi + " (" + d.ky + ")")
                        .join(" · ")}
                    </p>
                  </details>
                )}
                {detail.truc && (
                  <p>
                    Đối cung · {detail.truc.doi}. Tam hợp ·{" "}
                    {detail.truc.tamHop.join(", ")}.
                  </p>
                )}
                {detail.diCung.length > 0 && (
                  <details>
                    <summary>Khi đi cùng sao khác</summary>
                    {detail.diCung.map((t) => (
                      <p key={t}>{t}</p>
                    ))}
                  </details>
                )}
                {detail.luanGiai.map((t) => (
                  <p key={t}>{t}</p>
                ))}
                {result && (
                  <Button
                    disabled={busy}
                    onClick={async () => {
                      wait(true);
                      try {
                        set(
                          await answer(
                            "Giải thích " + entry.ten,
                            result,
                            [
                              {
                                scope: "all",
                                shared: false,
                                active: true,
                                text: deBaiAi(entry, detail, local),
                              },
                            ],
                            [entry.nghia, ...local.luan],
                          ),
                        );
                      } finally {
                        wait(false);
                      }
                    }}
                  >
                    {busy ? "Đang đọc…" : "Hỏi trợ lý"}
                  </Button>
                )}
                {reply && <p role="status">{reply}</p>}
              </>
            )}
          </>
        ) : (
          <p>Chưa có mục từ riêng cho ký hiệu này.</p>
        )}
        {(read || link) && (
          <Link
            href={
              "/tu-dien?q=" + encodeURIComponent(entry?.ten ?? String(term))
            }
          >
            Mở Từ điển
          </Link>
        )}
      </DialogContent>
    </Dialog>
  );
}

export function Dictionary({
  result,
  initial,
}: {
  result?: Result;
  initial: string;
}) {
  const [query, search] = useState(initial);
  const [group, filter] = useState<NhomTuDien | "tat-ca">("tat-ca");
  const [selected, open] = useState<MucTuDien>();
  const entries = timTrongTuDien(query.trim(), group);
  return (
    <section className="lbs-card">
      <h1>Từ điển</h1>
      <div className="lookup-filters">
        <Input
          aria-label="Tra từ"
          placeholder="Tìm sao, cung, thuật ngữ…"
          value={query}
          onChange={(e) => search(e.target.value)}
        />
        <FormSelect
          aria-label="Nhóm thuật ngữ"
          value={group}
          onValueChange={(v) => filter(v as typeof group)}
        >
          <SelectItem value="tat-ca">Tất cả nhóm</SelectItem>
          {Object.entries(NHOM_TU_DIEN).map(([id, name]) => (
            <SelectItem key={id} value={id}>
              {name}
            </SelectItem>
          ))}
        </FormSelect>
      </div>
      <p role="status">
        {entries.length
          ? entries.length + " mục từ"
          : "Chưa tìm thấy. Thử tên ngắn hơn hoặc đổi nhóm."}
      </p>
      <div className="term-list">
        {entries.map((entry) => {
          const house = result?.chart?.houses.find(
            (h) => h.major.includes(entry.ten) || h.minor.includes(entry.ten),
          );
          return (
            <Button
              variant="ghost"
              key={entry.id + entry.nhom}
              onClick={() => open(entry)}
            >
              <span>
                {entry.ten}
                <small>
                  {NHOM_TU_DIEN[entry.nhom]}
                  {house ? " · " + house.title + " tại " + house.branch : ""}
                </small>
              </span>
              <ChevronRight />
            </Button>
          );
        })}
      </div>
      {selected && (
        <TermDialog
          term={selected}
          result={result}
          close={() => open(undefined)}
        />
      )}
    </section>
  );
}
