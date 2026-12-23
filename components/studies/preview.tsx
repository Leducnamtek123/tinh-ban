"use client";
import { FormSelect } from "../ui/form-select";
import { SelectItem } from "../ui/select";
import { useEffect, useRef, useState } from "react";
import { Box } from "lucide-react";
import type { Study } from "./catalog";
import { imageFor, modelFor } from "./catalog";
import { Button } from "../ui/button";

export function Preview({ study }: { study: Study }) {
  const [mode, setMode] = useState<"frame" | "model">("frame");
  const [shot, setShot] = useState(0);
  const [state, setState] = useState<"loading" | "ready" | "failed">("loading");
  const canvas = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    if (mode !== "model" || !canvas.current) return;
    const el = canvas.current,
      abort = new AbortController();
    let cleanup: (() => void) | undefined;
    setState("loading");
    (async () => {
      const { fetchStudy, exhibit, disposeModel } = await import("./turntable");
      abort.signal.throwIfAborted();
      const object = await fetchStudy(modelFor(study), abort.signal);
      if (abort.signal.aborted) {
        disposeModel(object);
        return;
      }
      try {
        const stop = exhibit(el, object);
        cleanup = () => {
          stop();
          disposeModel(object);
        };
        setState("ready");
      } catch (e) {
        disposeModel(object);
        throw e;
      }
    })().catch(() => {
      if (!abort.signal.aborted) setState("failed");
    });
    return () => {
      abort.abort();
      cleanup?.();
    };
  }, [mode, study]);
  const image = shot ? "/mau-3d/T1-angle-" + shot + ".webp" : imageFor(study);
  return (
    <>
      <div className="specimen-stage">
        <img src={image} draggable={false} alt={study.title} />
        {mode === "model" && (
          <canvas
            ref={canvas}
            data-ready={state === "ready"}
            aria-label={"Mô hình xoay của " + study.title}
          />
        )}
      </div>
      <div className="specimen-actions">
        {mode === "frame" ? (
          <>
            {study.code === "T1" && (
              <label>
                Góc máy{" "}
                <FormSelect
                  aria-label="Góc máy thiên cầu"
                  value={shot}
                  onValueChange={(value) => setShot(Number(value))}
                >
                  <SelectItem value={String(0)}>Toàn cảnh</SelectItem>
                  <SelectItem value={String(1)}>Nhìn từ trên</SelectItem>
                  <SelectItem value={String(2)}>Cận vành đồng</SelectItem>
                </FormSelect>
              </label>
            )}
            <Button onClick={() => setMode("model")}>
              <Box size={16} /> Xoay mẫu 3D
            </Button>
          </>
        ) : (
          <>
            <span role="status">
              {state === "failed"
                ? "Chưa mở được mô hình 3D."
                : state === "loading"
                  ? "Đang tải mô hình…"
                  : "Kéo để xoay · Chụm để thu phóng"}
            </span>
            <Button variant="outline" onClick={() => setMode("frame")}>
              Xem khung hình
            </Button>
          </>
        )}
      </div>
    </>
  );
}
