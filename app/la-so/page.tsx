"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { recall, remember } from "@/lib/session";
import { requestChart } from "@/lib/chart";
import { ChartReader } from "@/components/chart-reader";
import { Button } from "@/components/ui/button";

export default function Result() {
  const [session, setSession] = useState<ReturnType<typeof recall>>();
  const [attempt, retry] = useState(0);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    const previous = recall();
    setSession(previous);
    setFailed(false);
    if (!previous || previous.chart?.themes.length) return;

    const controller = new AbortController();
    const { birth } = previous;
    requestChart(birth, controller.signal)
      .then((chart) => {
        if (controller.signal.aborted) return;
        const updated = { birth, chart };
        remember(updated);
        setSession(updated);
      })
      .catch(() => {
        if (!controller.signal.aborted) setFailed(true);
      });
    return () => controller.abort();
  }, [attempt]);

  if (!session)
    return (
      <div className="shell empty">
        <h1>
          {session === undefined
            ? "Đang mở lá số…"
            : "Chưa có lá số trong phiên này"}
        </h1>
        {session === null && (
          <Link className="text-link" href="/#nhap-lieu">
            Nhập thông tin lập lá số →
          </Link>
        )}
      </div>
    );

  const { chart, birth } = session;
  return (
    <>
      {!chart?.themes.length && (
        <div className={chart ? "shell migrate" : "shell empty"} role="status">
          {failed ? (
            <>
              {chart
                ? "Chưa tải được phần luận giải."
                : "Chưa khôi phục được lá số."}{" "}
              <Button variant="outline" onClick={() => retry((n) => n + 1)}>
                Thử lại
              </Button>
              {!chart && (
                <Link className="text-link" href="/?sua=1#nhap-lieu">
                  Sửa thông tin sinh
                </Link>
              )}
            </>
          ) : chart ? (
            "Đang bổ sung lời luận cho lá số đã mở."
          ) : (
            "Đang khôi phục lá số…"
          )}
        </div>
      )}
      {chart && <ChartReader chart={chart} birth={birth} />}
    </>
  );
}
