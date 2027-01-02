"use client";
import { useAccount } from "../account/google-login";
import { FormSelect } from "../ui/form-select";
import { SelectItem } from "../ui/select";
import { Button } from "../ui/button";
import { Input } from "../ui/input";
import { Checkbox } from "../ui/checkbox";
import { FieldError } from "../ui/field-error";
import { PlaceInput } from "./place-input";
import { quickFields, fieldMessages } from "@/lib/birth-fields";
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
import { calculationNote, ziLabels, hourLabel } from "@/lib/lbs/chart-rules";
import { preferences } from "@/lib/lbs/preferences";
import { extractBirth } from "@/lib/lbs/nhap-sinh";
import { QuickInput, useExpandedField } from "./bay-cach-nhap";
import { Dialog, DialogContent, DialogTitle } from "../ui/dialog";

export function Birth360({
  previous,
  saved,
  initial = "",
  onRead,
}: {
  previous?: Profile;
  saved?: boolean;
  initial?: string;
  onRead: (result: Result) => void;
}) {
  const { user } = useAccount();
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
  const [period, setPeriod] = useState<Profile["zi_period"]>(
    previous?.zi_period ?? "unknown",
  );
  const [place, setPlace] = useState(previous?.place || "");
  const [year, setYear] = useState(
    String(b?.viewYear || new Date().getFullYear()),
  );
  const [settings, configure] = useState<Profile["calc_options"]>(
    () => previous?.calc_options ?? preferences(user?.subject).calc,
  );
  const [copy, duplicate] = useState(false);
  const original = copy ? undefined : previous;
  const [note, report] = useState("");
  const [pending, wait] = useState(false);
  const [review, check] = useState<Result>();
  const [submitted, setSubmitted] = useState(false);
  const [failure, setFailure] = useState<Record<string, string>>({});
  const values = {
    name,
    date,
    hour: mode === "exact" ? time : hour,
    place,
    viewYear: year,
  };
  const parsed = submitted
    ? quickFields(calendar, mode).safeParse(values)
    : undefined;
  const errors = { ...failure, ...fieldMessages(parsed?.error) };
  function field(key: keyof typeof values) {
    return {
      id: "birth-" + key,
      "aria-invalid": !!errors[key],
      "aria-describedby": errors[key] ? "birth-error-" + key : undefined,
    };
  }
  function message(key: keyof typeof values) {
    return <FieldError id={"birth-error-" + key} message={errors[key]} />;
  }
  function focus(key: string) {
    requestAnimationFrame(() =>
      document.getElementById("birth-" + key)?.focus(),
    );
  }
  function fill(text: string) {
    setFailure({});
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
      setPeriod(parsed.ziPeriod);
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
    if (pending) return;
    setFailure({});
    report("");
    setSubmitted(true);
    const result = quickFields(calendar, mode).safeParse(values);
    if (!result.success) {
      focus(String(result.error.issues[0].path[0]));
      return;
    }
    const validated = result.data;
    wait(true);
    try {
      const profile: Profile = {
        id: original?.id || crypto.randomUUID(),
        birth: {
          name: validated.name,
          calendar,
          gender,
          ...validated.date,
          viewYear: validated.viewYear,
          leap: calendar === "lunar" && leap,
          hour:
            mode === "unknown"
              ? 0
              : mode === "exact"
                ? doubleHour(validated.hour)
                : Number(validated.hour),
        },
        mode,
        zi_period:
          mode === "branch" && validated.hour === "0" ? period : "unknown",
        time: mode === "exact" ? validated.hour : "",
        place: validated.place,
        calc_options: settings,
        note: original?.note || "",
        favorite: original?.favorite || false,
      };
      check(await calculate(profile));
    } catch (e) {
      const text = e instanceof Error ? e.message : "";
      const key = text.startsWith("Năm xem")
        ? "viewYear"
        : /^(Ngày |Tháng |Chỉ chọn tháng)/.test(text)
          ? "date"
          : "form";
      setFailure({
        [key]:
          key === "form"
            ? "Chưa lập được lá số. Kiểm tra kết nối và thử lại."
            : text,
      });
      focus(key);
    } finally {
      wait(false);
    }
  }
  return (
    <section className="lbs-card lbs-birth">
      <header>
        <h2>{original ? "Sửa thông tin sinh" : "Thông tin sinh"}</h2>
        <QuickInput
          label="Nhập nhanh thông tin sinh"
          purpose="birth"
          disabled={pending}
          onText={fill}
        />
      </header>
      {original && (
        <div className="lbs-row">
          Đang sửa {original.birth.name || "hồ sơ"}
          <Button
            type="button"
            variant="outline"
            onClick={() => duplicate(true)}
          >
            Lập thành người mới
          </Button>
        </div>
      )}
      {expanded.dialog}
      <form
        noValidate
        id="birth-form"
        tabIndex={-1}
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
            <Input
              {...field("name")}
              aria-label="Họ và tên"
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
            {message("name")}
          </label>
          <label>
            <span>
              <Users size={15} />
              Giới tính
            </span>
            <FormSelect
              aria-label="Giới tính"
              value={gender}
              onValueChange={(value) =>
                setGender(value as Profile["birth"]["gender"])
              }
            >
              <SelectItem value="nam">Nam</SelectItem>
              <SelectItem value="nu">Nữ</SelectItem>
            </FormSelect>
          </label>
          <label>
            <span>
              <CalendarDays size={15} />
              Ngày sinh
            </span>
            <Input
              {...field("date")}
              aria-label="Ngày sinh"
              autoComplete="off"
              required
              placeholder="Ngày/tháng/năm"
              value={date}
              onClick={() =>
                expanded.open({
                  label: "Ngày sinh",
                  initial: date,
                  onText: (v) => {
                    setFailure({});
                    setDate(extractBirth(v).date?.slice(1, 4).join("/") || v);
                  },
                })
              }
              onChange={(e) => {
                setDate(e.target.value);
                setFailure({});
              }}
            />
            {message("date")}
          </label>
          <label>
            <span>
              <Moon size={15} />
              Loại lịch
            </span>
            <FormSelect
              aria-label="Loại lịch"
              value={calendar}
              onValueChange={(value) => {
                setFailure({});
                setCalendar(value as Profile["birth"]["calendar"]);
              }}
            >
              <SelectItem value="solar">Dương lịch</SelectItem>
              <SelectItem value="lunar">Âm lịch</SelectItem>
            </FormSelect>
          </label>
          {calendar === "lunar" && (
            <label className="lbs-check">
              <Checkbox
                checked={leap}
                onCheckedChange={(v) => {
                  setFailure({});
                  setLeap(v === true);
                }}
              />
              Tháng nhuận
            </label>
          )}
          <label>
            <span>
              <Clock3 size={15} />
              Cách nhập giờ
            </span>
            <FormSelect
              aria-label="Cách nhập giờ"
              value={mode}
              onValueChange={(value) => setMode(value as Profile["mode"])}
            >
              <SelectItem value="branch">Canh giờ</SelectItem>
              <SelectItem value="exact">Giờ chính xác</SelectItem>
              <SelectItem value="unknown">Chưa biết giờ</SelectItem>
            </FormSelect>
          </label>
          {mode === "unknown" ? (
            <p>Có thể mở {withoutHour} cách xem theo ngày sinh.</p>
          ) : mode === "exact" ? (
            <label>
              <span>
                <Hourglass size={15} />
                Giờ sinh
              </span>
              <Input
                {...field("hour")}
                aria-label="Giờ sinh"
                placeholder="HH:mm"
                inputMode="numeric"
                autoComplete="off"
                required
                value={time}
                onChange={(e) => {
                  const value = e.target.value;
                  setTime(value.replace(/^(\d{2})(\d{1,2})$/, "$1:$2"));
                }}
              />
              {message("hour")}
            </label>
          ) : (
            <label>
              <span>
                <Hourglass size={15} />
                Giờ sinh
              </span>
              <FormSelect
                {...field("hour")}
                aria-required="true"
                placeholder="Chọn canh giờ"
                aria-label="Giờ sinh"
                value={hour}
                onValueChange={(value) => setHour(value)}
              >
                {hours.map((h, i) => (
                  <SelectItem key={h} value={String(i)}>
                    {h}
                  </SelectItem>
                ))}
              </FormSelect>
              {message("hour")}
            </label>
          )}
          {mode === "branch" && hour === "0" && (
            <ZiPeriod value={period} change={setPeriod} />
          )}
          <label>
            <span>
              <MapPin size={15} />
              Nơi sinh · UTC+7
            </span>
            <PlaceInput
              {...field("place")}
              aria-label="Nơi sinh · UTC+7"
              choose={setPlace}
              maxLength={80}
              placeholder="Tùy chọn"
              value={place}
              onClick={() =>
                expanded.open({
                  label: "Nơi sinh",
                  suggestions: Object.keys(cities),
                  initial: place,
                  onText: (v) => setPlace(v.slice(0, 80)),
                })
              }
            />
            {message("place")}
          </label>
          <label>
            <span>
              <CalendarRange size={15} />
              Năm xem
            </span>
            <Input
              {...field("viewYear")}
              aria-label="Năm xem"
              inputMode="numeric"
              required
              value={year}
              onChange={(e) => {
                setYear(e.target.value);
                setFailure({});
              }}
            />
            {message("viewYear")}
          </label>
          <details className="lbs-options">
            <summary>
              <SlidersHorizontal size={16} />
              Lịch âm và trường phái
              <ChevronDown size={17} />
            </summary>
            <div>
              <Options
                settings={settings}
                change={(v) => {
                  setFailure({});
                  configure(v);
                }}
              />
            </div>
          </details>
        </fieldset>
        <FieldError id="birth-form-error" message={errors.form} />
        {note && <p role="status">{note}</p>}
        <Button type="submit" className="primary" disabled={pending}>
          {pending
            ? "Đang tính…"
            : mode === "unknown"
              ? "Xem theo ngày sinh"
              : "Lập lá số"}
          <ArrowRight size={18} />
        </Button>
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
                {hourLabel(review.profile)} · Năm xem {year}
              </p>
              {review.chart && <p>{calculationNote(review, false)}</p>}
              <p>{review.difference}</p>
              <div className="lbs-row">
                <Button variant="outline" onClick={() => check(undefined)}>
                  Chỉnh sửa
                </Button>
                <Button
                  className="primary"
                  onClick={() => {
                    check(undefined);
                    onRead(review);
                  }}
                >
                  {saved && original ? "Lưu thay đổi và xem" : "Xem kết quả"}
                </Button>
              </div>
            </>
          )}
        </DialogContent>
      </Dialog>
    </section>
  );
}
export function ZiPeriod({
  value,
  change,
}: {
  value: Profile["zi_period"];
  change: (value: Profile["zi_period"]) => void;
}) {
  return (
    <label className="zi-period">
      Khoảng giờ Tý
      <FormSelect
        aria-label="Khoảng giờ Tý"
        value={value}
        onValueChange={(v) => change(v as Profile["zi_period"])}
      >
        {Object.entries(ziLabels).map(([id, label]) => (
          <SelectItem key={id} value={id}>
            {label}
          </SelectItem>
        ))}
      </FormSelect>
    </label>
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
        <FormSelect
          aria-label="Lịch âm"
          value={settings.lunar_meridian}
          onValueChange={(value) =>
            change({
              ...settings,
              lunar_meridian: value === "utc8" ? "utc8" : "utc7",
            })
          }
        >
          <SelectItem value="utc7">Việt Nam · UTC+7</SelectItem>
          <SelectItem value="utc8">Trung Quốc · UTC+8</SelectItem>
        </FormSelect>
      </label>
      <label>
        Trường phái
        <FormSelect
          aria-label="Trường phái"
          value={settings.tuvi_school}
          onValueChange={(value) =>
            change({
              ...settings,
              tuvi_school: value as keyof typeof schools,
            })
          }
        >
          {Object.entries(schools).map(([id, title]) => (
            <SelectItem key={id} value={id}>
              {title}
            </SelectItem>
          ))}
          <SelectItem value="trung_chau" disabled>
            Trung Châu · chưa tính
          </SelectItem>
        </FormSelect>
      </label>
      <label>
        Mốc đổi ngày Tử Vi
        <FormSelect
          aria-label="Mốc đổi ngày Tử Vi"
          value={settings.tuvi_day_start}
          onValueChange={(value) =>
            change({
              ...settings,
              tuvi_day_start: value === "23:00" ? "23:00" : "00:00",
            })
          }
        >
          <SelectItem value="00:00">00:00 · Nửa đêm</SelectItem>
          <SelectItem value="23:00">23:00 · Đầu giờ Tý</SelectItem>
        </FormSelect>
      </label>
    </>
  );
}
