"use client";
import { useEffect, useState } from "react";
import { dieuPhoi, type KetQuaDieuPhoi } from "@/lib/lbs/selection";
import { aiDangDung } from "@/lib/lbs/management";
import { Button } from "../ui/button";
import { Dialog, DialogContent, DialogTitle } from "../ui/dialog";
export function SelectionHelp({ slug }: { slug: string }) {
  const [text, select] = useState("");
  const [data, show] = useState<KetQuaDieuPhoi | null>(null);
  useEffect(() => {
    function changed() {
      const selection = window.getSelection();
      const target = selection?.anchorNode?.parentElement;
      select(
        target?.closest(".lbs-reading,.lbs-report,.advice,.lbs-knowledge") &&
          !target.closest("input,textarea")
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
            <DialogTitle>Giải nghĩa trên máy</DialogTitle>
            <p>{data.canhBao || data.tomTat}</p>
            {aiDangDung()
              ? data.thuatNgu.map((term) => (
                  <p key={term.id}>
                    {term.ten} · {term.nghia}
                  </p>
                ))
              : data.traLoi.map((item) => (
                  <section key={item.ai.ma}>
                    <h3>{item.ai.ten} · mẫu</h3>
                    <p>{item.tra}</p>
                  </section>
                ))}
          </DialogContent>
        </Dialog>
      )}
    </>
  );
}
