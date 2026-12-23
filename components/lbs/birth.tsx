"use client";
import { useState, useEffect } from "react";
import {
  cities,
  doubleHour,
  schools,
  systems,
  total,
  traits,
  withoutHour,
  type Profile,
} from "@/lib/lbs/systems";
import { hours, formatDate } from "@/lib/types";
import { calculate, type Result } from "@/lib/lbs/compute";
import { extractBirth } from "@/lib/lbs/nhap-sinh";
import { QuickInput, useExpandedField } from "./bay-cach-nhap";
import { Dialog, DialogContent, DialogTitle } from "../ui/dialog";

export function Birth360({
  previous,
  initial = "",
  onRead,
}: {
  previous?: Profile;
  initial?: string;
  onRead: (result: Result) => void;
}) {
  const expanded = useExpandedField();
  const b = previous?.birth;
  const [name, setName] = useState(b?.name || "");
  const [date, setDate] = useState(b ? formatDate(b) : "");
  const [calendar, setCalendar] = useState(b?.calendar || "solar");
  const [leap, setLeap] = useState(b?.leap || false);
  const [gender, setGender] = useState(b?.gender || "nam");
  const [mode, setMode] = useState<Profile["mode"]>(previous?.mode || "branch");
  const [hour, setHour] = useState(
    b && previous?.mode !== "unknown" ? String(b.hour) : "",
  );
  const [time, setTime] = useState(previous?.time || "");
  const [place, setPlace] = useState(previous?.place || "");
  const [year, setYear] = useState(b?.viewYear || new Date().getFullYear());
  const [settings, configure] = useState<Profile["calc_options"]>(
    previous?.calc_options || {
      lunar_meridian: "utc7",
      tuvi_school: "nam_phai",
    },
  );
  const [note, report] = useState("");
  const [pending, wait] = useState(false);
  const [review, check] = useState<Result>();
  function fill(text: string) {
    const parsed = extractBirth(text);
    setName(parsed.name || "");
    setPlace(parsed.place || "");
    setDate(parsed.date ? parsed.date.slice(1, 4).join("/") : "");
    setHour(parsed.hour < 0 ? "" : String(parsed.hour));
    setMode(parsed.unknown ? "unknown" : parsed.clock ? "exact" : "branch");
    setTime(parsed.clock);
    setCalendar(parsed.calendar || "solar");
    setLeap(parsed.leap);
    if (parsed.gender) setGender(parsed.gender);
    report(parsed.message);
  }
  useEffect(() => {
    if (initial) fill(initial);
  }, [initial]);
  async function submit() {
    const parts = date.trim().split(/[./-]/).map(Number);
    if (parts.length !== 3 || !parts.every(Number.isInteger)) {
      report("Nhập ngày sinh theo dạng ngày/tháng/năm.");
      return;
    }
    const [day, month, birthYear] = parts;
    wait(true);
    try {
      const profile: Profile = {
        id: previous?.id || crypto.randomUUID(),
        birth: {
          name: name.trim(),
          calendar,
          gender,
          day,
          month,
          year: birthYear,
          viewYear: year,
          leap: calendar === "lunar" && leap,
          hour:
            mode === "unknown"
              ? 0
              : mode === "exact"
                ? doubleHour(time)
                : Number(hour),
        },
        mode,
        time: mode === "exact" ? time : "",
        place: place.trim(),
        calc_options: settings,
        note: previous?.note || "",
        favorite: previous?.favorite || false,
      };
      check(await calculate(profile));
    } catch (e) {
      report(
        e instanceof Error && e.name !== "ZodError"
          ? e.message
          : "Kiểm tra ngày sinh (1900–2099), giờ và năm xem.",
      );
    } finally {
      wait(false);
    }
  }
  return (
    <section className="lbs-card">
      <h1>Nhập một lần, xem đủ {total} cách</h1>
      <p>
        {systems.length} cách theo ngày sinh và {traits.length} phần Tự soi bẩm
        sinh.
      </p>
      <QuickInput
        label="Nhập nhanh thông tin sinh"
        purpose="birth"
        onText={fill}
      />
      {expanded.dialog}
      <form
        onSubmit={(e) => {
          e.preventDefault();
          void submit();
        }}
      >
        <fieldset className="lbs-fields" disabled={pending}>
          <label>
            Họ và tên
            <input
              placeholder="Tùy chọn"
              maxLength={80}
              value={name}
              onClick={() =>
                expanded.open({
                  label: "Họ và tên",
                  initial: name,
                  onText: (v) => setName(v.slice(0, 80)),
                })
              }
              onChange={(e) => setName(e.target.value)}
            />
          </label>
          <label>
            Giới tính
            <select
              value={gender}
              onChange={(e) =>
                setGender(e.target.value as Profile["birth"]["gender"])
              }
            >
              <option value="nam">Nam</option>
              <option value="nu">Nữ</option>
            </select>
          </label>
          <label>
            Ngày sinh
            <input
              required
              placeholder="Ngày/tháng/năm"
              value={date}
              onClick={() =>
                expanded.open({
                  label: "Ngày sinh",
                  initial: date,
                  onText: (v) =>
                    setDate(extractBirth(v).date?.slice(1, 4).join("/") || v),
                })
              }
              onChange={(e) => setDate(e.target.value)}
            />
          </label>
          <label>
            Loại lịch
            <select
              value={calendar}
              onChange={(e) =>
                setCalendar(e.target.value as Profile["birth"]["calendar"])
              }
            >
              <option value="solar">Dương lịch</option>
              <option value="lunar">Âm lịch</option>
            </select>
          </label>
          {calendar === "lunar" && (
            <label className="lbs-check">
              <input
                type="checkbox"
                checked={leap}
                onChange={(e) => setLeap(e.target.checked)}
              />
              Tháng nhuận
            </label>
          )}
          <label>
            Cách nhập giờ
            <select
              value={mode}
              onChange={(e) => setMode(e.target.value as Profile["mode"])}
            >
              <option value="branch">Canh giờ</option>
              <option value="exact">Giờ chính xác</option>
              <option value="unknown">Chưa biết giờ</option>
            </select>
          </label>
          {mode === "unknown" ? (
            <p>Có thể mở {withoutHour} cách xem theo ngày sinh.</p>
          ) : mode === "exact" ? (
            <label>
              Giờ sinh
              <input
                type="time"
                required
                value={time}
                onChange={(e) => setTime(e.target.value)}
              />
            </label>
          ) : (
            <label>
              Giờ sinh
              <select
                required
                value={hour}
                onChange={(e) => setHour(e.target.value)}
              >
                <option value="">Chọn canh giờ</option>
                {hours.map((h, i) => (
                  <option key={h} value={i}>
                    {h}
                  </option>
                ))}
              </select>
            </label>
          )}
          <label>
            Nơi sinh · UTC+7
            <input
              list="places"
              maxLength={80}
              placeholder="Tùy chọn"
              value={place}
              onClick={() =>
                expanded.open({
                  label: "Nơi sinh",
                  initial: place,
                  onText: (v) => setPlace(v.slice(0, 80)),
                })
              }
              onChange={(e) => setPlace(e.target.value)}
            />
            <datalist id="places">
              {Object.keys(cities).map((v) => (
                <option key={v}>{v}</option>
              ))}
            </datalist>
          </label>
          <label>
            Năm xem
            <input
              type="number"
              min={1900}
              max={2199}
              required
              value={year || ""}
              onChange={(e) => setYear(Number(e.target.value))}
            />
          </label>
          <Options settings={settings} change={configure} />
        </fieldset>
        {note && <p role="status">{note}</p>}
        <button className="primary" disabled={pending}>
          {pending
            ? "Đang tính…"
            : mode === "unknown"
              ? "Xem theo ngày sinh"
              : "Lập lá số"}
        </button>
      </form>
      <Dialog
        open={!!review}
        onOpenChange={(v) => {
          if (!v) check(undefined);
        }}
      >
        <DialogContent className="lbs-popup" aria-describedby={undefined}>
          <DialogTitle>Kiểm tra thông tin sinh</DialogTitle>
          {review && (
            <>
              <p>
                {name} · {gender === "nam" ? "Nam" : "Nữ"} · {place}
              </p>
              <p>
                Dương lịch {formatDate(review.dates.solar)} · Âm lịch{" "}
                {formatDate(review.dates.lunar)}{" "}
                {review.dates.lunar.leap ? "nhuận" : ""}
              </p>
              <p>
                {mode === "exact"
                  ? time
                  : review.chart
                    ? hours[review.profile.birth.hour]
                    : "Chưa biết giờ sinh"}{" "}
                · Năm xem {year}
              </p>
              <p>{review.difference}</p>
              <div className="lbs-row">
                <button onClick={() => check(undefined)}>Chỉnh sửa</button>
                <button className="primary" onClick={() => onRead(review)}>
                  Xem kết quả
                </button>
              </div>
            </>
          )}
        </DialogContent>
      </Dialog>
    </section>
  );
}
export function Options({
  settings,
  change,
}: {
  settings: Profile["calc_options"];
  change: (v: Profile["calc_options"]) => void;
}) {
  return (
    <>
      <label>
        Lịch âm
        <select
          value={settings.lunar_meridian}
          onChange={(e) =>
            change({
              ...settings,
              lunar_meridian: e.target.value === "utc8" ? "utc8" : "utc7",
            })
          }
        >
          <option value="utc7">Việt Nam · UTC+7</option>
          <option value="utc8">Trung Quốc · UTC+8</option>
        </select>
      </label>
      <label>
        Trường phái
        <select
          value={settings.tuvi_school}
          onChange={(e) =>
            change({
              ...settings,
              tuvi_school: e.target.value as keyof typeof schools,
            })
          }
        >
          {Object.entries(schools).map(([id, title]) => (
            <option key={id} value={id}>
              {title}
            </option>
          ))}
          <option disabled>Trung Châu · chưa tính</option>
        </select>
      </label>
    </>
  );
}
