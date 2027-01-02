"use client";

import { useEffect, useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogTitle,
} from "../ui/dialog";
import { Button } from "../ui/button";
import { FormSelect } from "../ui/form-select";
import { SelectItem } from "../ui/select";
import { calculate, type Result } from "@/lib/lbs/compute";
import { compareCharts, hourLabel } from "@/lib/lbs/chart-rules";
import { doubleHour, type Profile } from "@/lib/lbs/systems";
import { hours } from "@/lib/types";
import { Options, ZiPeriod } from "./birth";
import { schoolReading } from "@/lib/lbs/tuvi";

type Props = {
  result: Result;
  close: () => void;
  openCopy: (copy: Result) => void;
};

function ClockPart({
  label,
  limit,
  value,
  change,
}: {
  label: string;
  limit: number;
  value: string;
  change: (v: string) => void;
}) {
  return (
    <label>
      {label}
      <FormSelect aria-label={label} value={value} onValueChange={change}>
        {Array.from({ length: limit }, (_, i) =>
          String(i).padStart(2, "0"),
        ).map((v) => (
          <SelectItem key={v} value={v}>
            {v}
          </SelectItem>
        ))}
      </FormSelect>
    </label>
  );
}

export function ChartComparison({ result, close, openCopy }: Props) {
  const original = result.profile;
  const [candidate, setCandidate] = useState<Profile>(() => ({
    ...original,
    id: crypto.randomUUID(),
    favorite: false,
    note: "",
  }));
  const [preview, setPreview] = useState<Result>();
  const [error, setError] = useState("");
  const [changedOnly, filter] = useState(false);
  const [hour, minute] = candidate.time.split(":");
  const exact = candidate.mode === "exact";
  function edit(fields: Partial<Profile>) {
    setPreview(undefined);
    setError("");
    setCandidate({ ...candidate, ...fields });
  }
  function setTime(time: string) {
    edit({
      mode: "exact",
      time,
      zi_period: "unknown",
      birth: { ...candidate.birth, hour: doubleHour(time) },
    });
  }
  useEffect(() => {
    let active = true;
    calculate(candidate)
      .then((value) => {
        if (active) setPreview(value);
      })
      .catch((e) => {
        if (active)
          setError(e instanceof Error ? e.message : "Chưa tính được bản B.");
      });
    return () => {
      active = false;
    };
  }, [candidate]);
  const rows = preview ? compareCharts(result, preview) : [];
  const changed = rows.filter(([, a, b]) => a !== b);
  const differentSchools =
    original.calc_options.tuvi_school !== candidate.calc_options.tuvi_school;
  return (
    <Dialog
      open
      onOpenChange={(v) => {
        if (!v) close();
      }}
    >
      <DialogContent className="lbs-popup chart-comparison">
        <header>
          <DialogTitle>Đối chiếu lá số</DialogTitle>
          <DialogDescription>
            Bản A · {hourLabel(original)}. Thử đổi giờ hoặc quy tắc cho bản B.
            Mở bản sao rồi chọn “Lưu hồ sơ” để lưu riêng.
          </DialogDescription>
        </header>
        <div className="variant-body">
          <div className="lbs-fields">
            <label>
              Cách nhập giờ B
              <FormSelect
                aria-label="Cách nhập giờ B"
                value={candidate.mode}
                onValueChange={(mode) => {
                  if (mode === "exact") {
                    const h =
                      candidate.zi_period === "late" &&
                      candidate.birth.hour === 0
                        ? 23
                        : candidate.birth.hour * 2;
                    setTime(String(h).padStart(2, "0") + ":00");
                  } else
                    edit({
                      mode: "branch",
                      time: "",
                      zi_period:
                        hour === "23"
                          ? "late"
                          : hour === "00"
                            ? "early"
                            : "unknown",
                    });
                }}
              >
                <SelectItem value="branch">Canh giờ</SelectItem>
                <SelectItem value="exact">Giờ chính xác</SelectItem>
              </FormSelect>
            </label>
            {exact ? (
              <div className="variant-clock">
                <ClockPart
                  label="Giờ B"
                  value={hour}
                  limit={24}
                  change={(v) => setTime(v + ":" + minute)}
                />
                <ClockPart
                  label="Phút B"
                  value={minute}
                  limit={60}
                  change={(v) => setTime(hour + ":" + v)}
                />
              </div>
            ) : (
              <label>
                Canh giờ B
                <FormSelect
                  aria-label="Canh giờ B"
                  value={candidate.birth.hour}
                  onValueChange={(v) =>
                    edit({
                      birth: { ...candidate.birth, hour: Number(v) },
                      zi_period: "unknown",
                    })
                  }
                >
                  {hours.map((label, i) => (
                    <SelectItem key={i} value={String(i)}>
                      {label}
                    </SelectItem>
                  ))}
                </FormSelect>
              </label>
            )}
            {!exact && candidate.birth.hour === 0 && (
              <ZiPeriod
                value={candidate.zi_period}
                change={(zi_period) => edit({ zi_period })}
              />
            )}
            <Options
              settings={candidate.calc_options}
              change={(calc_options) => edit({ calc_options })}
            />
          </div>
          {error ? (
            <p role="alert">{error}</p>
          ) : !preview ? (
            <p role="status">Đang lập bản B…</p>
          ) : (
            <>
              <Button
                variant="outline"
                aria-pressed={changedOnly}
                onClick={() => filter(!changedOnly)}
              >
                {changedOnly ? "Xem tất cả" : "Chỉ xem khác biệt"} ·{" "}
                {changed.length}
              </Button>
              {changedOnly && !changed.length ? (
                <p>Hai bản trùng các mục đang đối chiếu.</p>
              ) : (
                <table>
                  <thead>
                    <tr>
                      <th scope="col">Mục</th>
                      <th scope="col">A · Gốc</th>
                      <th scope="col">B · Thử</th>
                    </tr>
                  </thead>
                  <tbody>
                    {(changedOnly ? changed : rows).map(([label, a, b]) => (
                      <tr key={label} data-different={a !== b}>
                        <th scope="row">{label}</th>
                        <td>{a}</td>
                        <td>{b}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}
              {differentSchools && (
                <details>
                  <summary>Đối chiếu cách luận cung Mệnh</summary>
                  {[result, preview].map((r, i) => (
                    <section key={i}>
                      <h3>{i ? "B · Thử" : "A · Gốc"}</h3>
                      {schoolReading(
                        r,
                        r.chart!.houses.find((h) => h.title === "Mệnh")!,
                      ).map((line, j) => (
                        <p key={j}>{line}</p>
                      ))}
                    </section>
                  ))}
                </details>
              )}
            </>
          )}
        </div>
        <footer>
          <Button variant="outline" onClick={close}>
            Giữ bản A
          </Button>
          <Button
            disabled={!preview || !changed.length}
            onClick={() => {
              if (preview) openCopy(preview);
            }}
          >
            Mở bản sao B
          </Button>
        </footer>
      </DialogContent>
    </Dialog>
  );
}
