"use client";
import { useEffect, useState } from "react";
import { dieuPhoi, type KetQuaDieuPhoi } from "@/lib/lbs/selection";
import { aiDangDung } from "@/lib/lbs/management";
import { bridge, answer } from "@/lib/lbs/ai-bridge";
import type { Result } from "@/lib/lbs/compute";
import { docTrangThai } from "@/lib/lbs/staff";
import { Button } from "../ui/button";
import { Dialog, DialogContent, DialogTitle } from "../ui/dialog";
export function SelectionHelp({
  slug,
  result,
}: {
  slug: string;
  result?: Result;
}) {
  const [busy, request] = useState("");
  const [text, select] = useState("");
  const [data, show] = useState<KetQuaDieuPhoi | null>(null);
  useEffect(() => {
    function changed() {
      const selection = window.getSelection();
      const target = selection?.anchorNode?.parentElement;
      select(
        target?.closest(".lbs-content") &&
          !target.closest(
            "input,textarea,.lbs-profiles,.lbs-birth,.admin-tools,.lbs-title,pre",
          )
          ? (selection?.toString().trim().slice(0, 1200) ?? "")
          : "",
      );
    }
    document.addEventListener("selectionchange", changed);
    return () => document.removeEventListener("selectionchange", changed);
  }, []);
  return (
    <>
      {text.length > 1 && !data && (
        <Button
          className="selection-help"
          onPointerDown={(e) => e.preventDefault()}
          onClick={() => {
            show(dieuPhoi(text, slug));
            window.getSelection()?.removeAllRanges();
          }}
        >
          Hỏi Trợ lý AI
        </Button>
      )}
      {data && (
        <Dialog
          open
          onOpenChange={(v) => {
            if (!v) show(null);
          }}
        >
          <DialogContent className="lbs-popup" aria-describedby={undefined}>
            <DialogTitle>Giải nghĩa đoạn đã chọn</DialogTitle>
            <p>{data.canhBao || data.tomTat}</p>
            {aiDangDung() || data.canhBao
              ? data.thuatNgu.map((term) => (
                  <p key={term.id}>
                    {term.ten} · {term.nghia}
                  </p>
                ))
              : data.traLoi.map((item) => (
                  <section key={item.ai.ma}>
                    <h3>
                      {item.ai.ten}
                      {item.mau && " · mẫu"}
                    </h3>
                    <p>{item.tra}</p>
                    {item.mau &&
                      result &&
                      bridge() &&
                      !docTrangThai()[item.ai.ma]?.dung && (
                        <Button
                          disabled={!!busy}
                          onClick={async () => {
                            request(item.ai.ma);
                            try {
                              const tra = await answer(
                                "Giải thích đoạn này theo chuyên môn của bạn",
                                result,
                                [
                                  {
                                    text: data.doan,
                                    scope: "all",
                                    active: true,
                                    shared: false,
                                  },
                                ],
                                data.thuatNgu.map((t) => t.nghia),
                                false,
                                item.ai.slug ?? slug,
                                [],
                                item.ai.chuyenMon,
                              );
                              show((prev) =>
                                prev && prev.doan === data.doan
                                  ? {
                                      ...prev,
                                      traLoi: prev.traLoi.map((row) =>
                                        row === item
                                          ? { ...item, tra, mau: false }
                                          : row,
                                      ),
                                    }
                                  : prev,
                              );
                            } finally {
                              request("");
                            }
                          }}
                        >
                          {busy === item.ai.ma
                            ? "Đang hỏi…"
                            : "Hỏi " + item.ai.ten}
                        </Button>
                      )}
                  </section>
                ))}
          </DialogContent>
        </Dialog>
      )}
    </>
  );
}
