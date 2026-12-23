"use client";
import { useState, useEffect } from "react";
import {
  cities,
  doubleHour,
  schools,
  withoutHour,
  type Profile,
} from "@/lib/lbs/systems";
import {
  ArrowRight,
  SlidersHorizontal,
  ChevronDown,
  UserRound,
  Users,
  CalendarDays,
  Moon,
  Clock3,
  Hourglass,
  MapPin,
  CalendarRange,
} from "lucide-react";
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
    if (parsed.name) setName(parsed.name);
    if (parsed.place) setPlace(parsed.place);
    if (parsed.date) setDate(parsed.date.slice(1, 4).join("/"));
    if (parsed.unknown) {
      setMode("unknown");
      setHour("");
      setTime("");
    } else if (parsed.hour >= 0) {
      setHour(String(parsed.hour));
      setMode(parsed.clock ? "exact" : "branch");
      setTime(parsed.clock);
    }
    if (parsed.calendar) setCalendar(parsed.calendar);
    if (parsed.date || parsed.calendar) setLeap(parsed.leap);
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
    <section className="lbs-card lbs-birth">
      <header>
        <h2>Thông tin sinh</h2>
        <QuickInput
          label="Nhập nhanh thông tin sinh"
          purpose="birth"
          onText={fill}
        />
      </header>
      {expanded.dialog}
      <form
        onSubmit={(e) => {
          e.preventDefault();
          void submit();
        }}
      >
        <fieldset className="lbs-fields" disabled={pending}>
          <label>
            <span>
              <UserRound size={15} />
              Họ và tên
            </span>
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
            <span>
              <Users size={15} />
              Giới tính
            </span>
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
            <span>
              <CalendarDays size={15} />
              Ngày sinh
            </span>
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
            <span>
              <Moon size={15} />
              Loại lịch
            </span>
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
            <span>
              <Clock3 size={15} />
              Cách nhập giờ
            </span>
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
              <span>
                <Hourglass size={15} />
                Giờ sinh
              </span>
              <input
                type="time"
                required
                value={time}
                onChange={(e) => setTime(e.target.value)}
              />
            </label>
          ) : (
            <label>
              <span>
                <Hourglass size={15} />
                Giờ sinh
              </span>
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
            <span>
              <MapPin size={15} />
              Nơi sinh · UTC+7
            </span>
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
            <span>
              <CalendarRange size={15} />
              Năm xem
            </span>
            <input
              type="number"
              min={1900}
              max={2199}
              required
              value={year || ""}
              onChange={(e) => setYear(Number(e.target.value))}
            />
          </label>
          <details className="lbs-options">
            <summary>
              <SlidersHorizontal size={16} />
              Lịch âm và trường phái
              <ChevronDown size={17} />
            </summary>
            <div>
              <Options settings={settings} change={configure} />
            </div>
          </details>
        </fieldset>
        {note && <p role="status">{note}</p>}
        <button className="primary" disabled={pending}>
          {pending
            ? "Đang tính…"
            : mode === "unknown"
              ? "Xem theo ngày sinh"
              : "Lập lá số"}
          <ArrowRight size={18} />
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
                {name && name + " · "}
                {gender === "nam" ? "Nam" : "Nữ"}
                {place && " · " + place}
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
