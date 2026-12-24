"use client";
import { useMemo, useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { z } from "zod";
import {
  leQuocGiaSapToi,
  docDao,
  ghiDao,
  LICH,
  lichTheoId,
  xemTheoLich,
  TEN_DAO,
  type Dao,
} from "@/lib/lbs/calendar/lich-ton-giao";
import {
  THU,
  VIEC,
  xemThang,
  timNgayHop,
  leSapToi,
} from "@/lib/lbs/calendar/ngay-tot";
import { homNayVn } from "@/lib/lbs/period-advice";
import { daysInMonth } from "@/lib/birth-guard";
import { Button } from "../ui/button";
import { Checkbox } from "../ui/checkbox";
import { Input } from "../ui/input";
import { FormSelect } from "../ui/form-select";
import { SelectItem } from "../ui/select";
import { FieldError } from "../ui/field-error";

type DateParts = ReturnType<typeof homNayVn>;
const dateSchema = z
  .string()
  .trim()
  .regex(/^\d{1,2}\/\d{1,2}\/\d{4}$/)
  .transform((value) => {
    const [d, m, y] = value.split("/").map(Number);
    return { y, m, d };
  })
  .refine(
    ({ y, m, d }) =>
      y >= 1900 &&
      y <= 2099 &&
      m > 0 &&
      m <= 12 &&
      d > 0 &&
      d <= daysInMonth("solar", y, m),
  );
const format = ({ y, m, d }: DateParts) => [d, m, y].join("/");
export function Calendar({
  initial,
  birthYear,
}: {
  initial: string;
  birthYear?: number;
}) {
  const [date, set] = useState(() => homNayVn());
  const [draft, write] = useState(format(date));
  const [error, report] = useState("");
  const [filters, filter] = useState(docDao);
  const [id, choose] = useState(initial);
  const [job, select] = useState("");
  const { y, m, d } = date;
  const person = useMemo(
    () =>
      birthYear
        ? {
            ten: "bạn",
            namAm: birthYear,
            chiNam: (birthYear + 8) % 12,
            canNam: (birthYear + 6) % 10,
          }
        : null,
    [birthYear],
  );
  const month = useMemo(() => xemThang(y, m, person), [y, m, person]);
  const day = month[d - 1];
  const calendar = lichTheoId(id);
  const detail = xemTheoLich(calendar.id, y, m, d);
  const upcoming = useMemo(
    () =>
      calendar.id === "duong"
        ? leQuocGiaSapToi(date, 120).map((day) => ({
            ngay: { duong: day },
            le: { ten: day.ten },
          }))
        : leSapToi(
            date,
            120,
            filters.filter((item) => calendar.dao.includes(item)),
          ).slice(0, 8),
    [date, filters, calendar],
  );
  const matches = useMemo(
    () => (job ? timNgayHop(date, job, person).slice(0, 8) : []),
    [date, job, person],
  );
  function change(next: DateParts) {
    if (next.y < 1900 || next.y > 2099) {
      report("Chọn năm từ 1900 đến 2099.");
      return;
    }
    set(next);
    write(format(next));
    report("");
  }
  function shift(step: number) {
    const next = new Date(Date.UTC(y, m - 1 + step, 1));
    const year = next.getUTCFullYear(),
      month = next.getUTCMonth() + 1;
    change({
      y: year,
      m: month,
      d: Math.min(d, daysInMonth("solar", year, month)),
    });
  }
  return (
    <section className="lbs-card calendar-view">
      <h1>Ngày tốt</h1>
      <div className="calendar-layout">
        <div>
          <form
            noValidate
            className="date-jump"
            onSubmit={(e) => {
              e.preventDefault();
              const parsed = dateSchema.safeParse(draft);
              if (parsed.success) change(parsed.data);
              else
                report(
                  "Nhập ngày hợp lệ theo dạng ngày/tháng/năm, từ 1900 đến 2099.",
                );
            }}
          >
            <Input
              aria-label="Ngày cần xem"
              value={draft}
              aria-invalid={!!error}
              aria-describedby={error ? "day-error" : undefined}
              onChange={(e) => {
                report("");
                write(e.target.value);
              }}
            />
            <Button type="submit" className="primary">
              Xem
            </Button>
            <Button type="button" onClick={() => change(homNayVn())}>
              Hôm nay
            </Button>
          </form>
          <FieldError id="day-error" message={error} />
          <div className="month-nav">
            <Button
              aria-label="Tháng trước"
              disabled={m === 1 && y === 1900}
              onClick={() => shift(-1)}
            >
              <ChevronLeft />
            </Button>
            <h2>
              Tháng {m} · {y}
            </h2>
            <Button
              aria-label="Tháng sau"
              disabled={m === 12 && y === 2099}
              onClick={() => shift(1)}
            >
              <ChevronRight />
            </Button>
          </div>
          <div className="month-grid">
            {["CN", "T2", "T3", "T4", "T5", "T6", "T7"].map((v) => (
              <strong key={v}>{v}</strong>
            ))}
            {month.map((item) => (
              <button
                key={item.duong.d}
                style={{ gridColumnStart: item.duong.thu + 1 }}
                data-festival={item.le.some((l) => filters.includes(l.dao))}
                aria-pressed={d === item.duong.d}
                aria-label={format(item.duong)}
                onClick={() => change(item.duong)}
              >
                {item.duong.d}
                <small>{item.am.d === 1 ? "1/" + item.am.m : item.am.d}</small>
              </button>
            ))}
          </div>
          <p className="caption">
            Số nhỏ là ngày âm Việt Nam. Chấm vàng đánh dấu ngày lễ.
          </p>
          <details>
            <summary>Chọn nhóm lễ</summary>
            {(Object.keys(TEN_DAO) as Dao[]).map((key) => (
              <label key={key} className="lbs-check">
                <Checkbox
                  checked={filters.includes(key)}
                  onCheckedChange={(v) => {
                    const next = v
                      ? [...filters, key]
                      : filters.filter((k) => k !== key);
                    filter(next);
                    ghiDao(next);
                  }}
                />
                {TEN_DAO[key]}
              </label>
            ))}
          </details>
          <details>
            <summary>Tìm ngày theo việc</summary>
            <FormSelect
              aria-label="Việc dự định"
              placeholder="Chọn việc"
              value={job}
              onValueChange={select}
            >
              {VIEC.map((v) => (
                <SelectItem key={v.id} value={v.id}>
                  {v.ten}
                </SelectItem>
              ))}
            </FormSelect>
            {job && !matches.length && (
              <p>Chưa có ngày phù hợp trong 60 ngày tới.</p>
            )}
            {matches.map((item) => (
              <Button
                key={format(item.duong)}
                onClick={() => change(item.duong)}
              >
                {format(item.duong)} · {item.truc}
              </Button>
            ))}
          </details>
        </div>
        <div>
          <FormSelect
            aria-label="Chọn lịch"
            value={calendar.id}
            onValueChange={choose}
          >
            {LICH.map((l) => (
              <SelectItem key={l.id} value={l.id}>
                {l.ten}
              </SelectItem>
            ))}
          </FormSelect>
          <h2>
            {THU[day.duong.thu]}, {format(date)}
          </h2>
          <h3>{detail.tieuDe}</h3>
          {detail.dong.map(([label, value]) => (
            <p key={label}>
              <b>{label}</b> · {value}
            </p>
          ))}
          {day.amTQ && (
            <p>
              Âm lịch Trung Quốc · {format(day.amTQ)}{" "}
              {day.amTQ.nhuan ? "nhuận" : ""}
            </p>
          )}
          {day.le
            .filter((l) => filters.includes(l.dao))
            .map((l) => (
              <p key={l.dao + l.ten}>
                <strong>{l.ten}</strong> · {TEN_DAO[l.dao]} {l.ghi}
              </p>
            ))}
          <p>
            {day.canChiNgay} · {day.tiet} · {day.than} (
            {day.hoangDao ? "Hoàng đạo" : "Hắc đạo"})
          </p>
          <p>
            Trực {day.truc} · {day.trucY}
          </p>
          <p>
            Tuổi xung · {day.tuoiXung}. {day.voiNguoi}
          </p>
          {day.ky.length > 0 && <p>Ngày kỵ · {day.ky.join(", ")}</p>}
          <details>
            <summary>Giờ hoàng đạo và hướng</summary>
            {day.gioHoangDao.map((g) => (
              <p key={g.chi}>
                {g.chi} · {g.khung} · {g.than}
              </p>
            ))}
            <p>
              Hỷ thần · {day.huong.hyThan}. Tài thần · {day.huong.taiThan}.
            </p>
          </details>
          <details>
            <summary>Lễ sắp tới</summary>
            {upcoming.map(({ ngay, le }) => (
              <p key={format(ngay.duong) + le.ten}>
                <button onClick={() => change(ngay.duong)}>
                  {format(ngay.duong)}
                </button>{" "}
                {le.ten}
              </p>
            ))}
            {!upcoming.length && (
              <p>Chưa có lễ trong 120 ngày tới theo bộ lọc.</p>
            )}
          </details>
          <details>
            <summary>Cách tính</summary>
            <p>{calendar.cachTinh}</p>
            <p>Thông tin theo lịch truyền thống, dùng để tham khảo.</p>
          </details>
        </div>
      </div>
    </section>
  );
}
