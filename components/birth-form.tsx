"use client";
import { useEffect, useRef, useState, type FormEvent } from "react";
import { QuickInput } from "./lbs/bay-cach-nhap";
import { prepare } from "@/lib/lbs/entry";
import { useRouter } from "next/navigation";
import {
  ArrowRight,
  CalendarDays,
  Check,
  Clock3,
  Globe2,
  LoaderCircle,
  Moon,
  ScrollText,
  Sun,
  UserRound,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { FieldError } from "./ui/field-error";
import { SectionIcon } from "./section-icon";
import { formatDate, hours, type Birth, type Chart } from "@/lib/types";
import { birthLimits, daysInMonth } from "@/lib/birth-guard";
import { ChartError, requestChart } from "@/lib/chart";
import { recall, remember } from "@/lib/session";

type Fields = {
  name: string;
  gender: Birth["gender"];
  calendar: Birth["calendar"];
  day: string;
  month: string;
  year: string;
  hour: string;
  leap: boolean;
  viewYear: string;
};
type FieldErrors = Partial<Record<keyof Fields, string>>;
function validate(f: Fields): FieldErrors {
  const errors: FieldErrors = {};
  const ranges = [
    ["day", "ngày sinh", 1, f.calendar === "solar" ? 31 : 30],
    ["month", "tháng sinh", ...birthLimits.month],
    ["year", "năm sinh", ...birthLimits.year],
    ["viewYear", "năm xem", ...birthLimits.viewYear],
  ] as const;
  for (const [k, name, min, max] of ranges) {
    if (!f[k]) errors[k] = "Vui lòng nhập " + name + ".";
    else if (!/^\d+$/.test(f[k]) || +f[k] < min || +f[k] > max)
      errors[k] = "Nhập " + name + " từ " + min + " đến " + max + ".";
  }
  if (
    f.calendar === "solar" &&
    !errors.month &&
    !errors.year &&
    !errors.day &&
    +f.day > daysInMonth(f.calendar, +f.year, +f.month)
  )
    errors.day = "Ngày này không có trong tháng sinh đã chọn.";
  if (!f.hour) errors.hour = "Vui lòng chọn canh giờ sinh.";
  return errors;
}
function initial(): Fields {
  return {
    name: "",
    gender: "nam",
    calendar: "solar",
    day: "",
    month: "",
    year: "",
    hour: "",
    leap: false,
    viewYear: new Intl.DateTimeFormat("en", {
      year: "numeric",
      timeZone: "Asia/Ho_Chi_Minh",
    }).format(new Date()),
  };
}
export function BirthForm() {
  const [f, setF] = useState<Fields>(initial);
  const [submitted, setSubmitted] = useState(false);
  const invalid = submitted ? validate(f) : {};
  function errorProps(k: keyof Fields) {
    return {
      "aria-invalid": !!invalid[k],
      "aria-describedby": invalid[k] ? "error-" + k : undefined,
    };
  }
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [review, setReview] = useState<{ chart: Chart; birth: Birth } | null>(
    null,
  );
  const pending = useRef<AbortController | null>(null);
  const router = useRouter();
  useEffect(() => () => pending.current?.abort(), []);
  useEffect(() => {
    if (new URLSearchParams(location.search).get("sua") === "1") {
      const b = recall()?.birth;
      if (b)
        setF({
          ...b,
          day: String(b.day),
          month: String(b.month),
          year: String(b.year),
          hour: String(b.hour),
          viewYear: String(b.viewYear),
        });
    }
  }, []);
  function field<K extends keyof Fields>(k: K, v: Fields[K]) {
    pending.current?.abort();
    pending.current = null;
    setLoading(false);
    setF((old) => ({ ...old, [k]: v }));
    setError("");
  }
  async function submit(e: FormEvent) {
    e.preventDefault();
    if (pending.current) return;
    setError("");
    setSubmitted(true);
    const problems = validate(f);
    const first = (["day", "month", "year", "hour", "viewYear"] as const).find(
      (k) => problems[k],
    );
    if (first) {
      document
        .getElementById(first === "viewYear" ? "view-year" : first)
        ?.focus();
      return;
    }
    const birth: Birth = {
      ...f,
      name: f.name.trim(),
      day: Number(f.day),
      month: Number(f.month),
      year: Number(f.year),
      hour: Number(f.hour),
      leap: f.calendar === "lunar" && f.leap,
      viewYear: Number(f.viewYear),
    };
    const controller = new AbortController();
    pending.current = controller;
    setLoading(true);
    try {
      const chart = await requestChart(birth, controller.signal);
      if (!controller.signal.aborted) setReview({ birth, chart });
    } catch (cause) {
      if (controller.signal.aborted) return;
      setError(
        cause instanceof ChartError
          ? cause.message
          : "Kết nối bị gián đoạn. Bạn có thể thử lại với dữ liệu vừa nhập.",
      );
    } finally {
      if (pending.current === controller) {
        pending.current = null;
        setLoading(false);
      }
    }
  }
  return (
    <>
      <section className="panel form-panel" id="nhap-lieu">
        <div className="panel-heading">
          <SectionIcon>
            <ScrollText />
          </SectionIcon>
          <div>
            <h2>Thông tin lập lá số</h2>
            <QuickInput
              label="Nhập nhanh thông tin sinh · 360"
              purpose="birth"
              onText={(text) => {
                prepare({ text });
                router.push("/ho-so?moi=1");
              }}
            />
          </div>
        </div>
        <form noValidate onSubmit={submit}>
          <div className="form-row name-row">
            <div className="field">
              <Label htmlFor="name">
                Họ và tên <span className="optional">(tùy chọn)</span>
              </Label>
              <div className="icon-input">
                <UserRound size={16} />
                <Input
                  id="name"
                  autoComplete="off"
                  placeholder="Nhập họ và tên"
                  value={f.name}
                  onChange={(e) =>
                    field(
                      "name",
                      Array.from(e.target.value)
                        .slice(0, birthLimits.name)
                        .join(""),
                    )
                  }
                />
              </div>
            </div>
            <fieldset className="field">
              <legend>Giới tính</legend>
              <div className="gender-seg">
                {(["nam", "nu"] as const).map((v) => (
                  <label key={v} className={f.gender === v ? "picked" : ""}>
                    <input
                      type="radio"
                      name="gender"
                      value={v}
                      checked={f.gender === v}
                      onChange={() => field("gender", v)}
                    />
                    <span className="radio-dot" />
                    {v === "nam" ? "Nam" : "Nữ"}
                  </label>
                ))}
              </div>
            </fieldset>
          </div>
          <div className="field date-group">
            <div className="date-head">
              <span className="field-label">Ngày sinh</span>
              <div className="cal-seg" role="group" aria-label="Loại lịch">
                {(["solar", "lunar"] as const).map((v, i) => (
                  <button
                    key={v}
                    type="button"
                    aria-pressed={f.calendar === v}
                    onClick={() => field("calendar", v)}
                  >
                    {i === 0 ? <Sun size={14} /> : <Moon size={14} />}{" "}
                    {i === 0 ? "Dương lịch" : "Âm lịch"}
                  </button>
                ))}
              </div>
            </div>
            <div className="date-fields">
              {(["day", "month", "year"] as const).map((k, i) => (
                <div key={k} className="date-part">
                  <Input
                    {...errorProps(k)}
                    required
                    type="number"
                    id={k}
                    inputMode="numeric"
                    aria-label={["Ngày sinh", "Tháng sinh", "Năm sinh"][i]}
                    min={[1, birthLimits.month[0], birthLimits.year[0]][i]}
                    max={
                      [
                        f.calendar === "solar" ? 31 : 30,
                        birthLimits.month[1],
                        birthLimits.year[1],
                      ][i]
                    }
                    placeholder={["Ngày", "Tháng", "Năm"][i]}
                    value={f[k]}
                    onChange={(e) => field(k, e.target.value)}
                  />
                  <FieldError id={"error-" + k} message={invalid[k]} />
                </div>
              ))}
            </div>
            {f.calendar === "lunar" && (
              <label className="check">
                <input
                  type="checkbox"
                  checked={f.leap}
                  onChange={(e) => field("leap", e.target.checked)}
                />{" "}
                Sinh vào tháng nhuận
              </label>
            )}
          </div>
          <div className="form-row time-row">
            <div className="field">
              <Label htmlFor="hour">Giờ sinh</Label>
              <Select value={f.hour} onValueChange={(v) => field("hour", v)}>
                <SelectTrigger
                  {...errorProps("hour")}
                  id="hour"
                  className="hour-trigger"
                >
                  <Clock3 size={16} />
                  <SelectValue placeholder="Chọn canh giờ" />
                </SelectTrigger>
                <SelectContent position="popper">
                  {hours.map((v, i) => (
                    <SelectItem key={i} value={String(i)}>
                      {v}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <FieldError id="error-hour" message={invalid.hour} />
            </div>
            <div className="field">
              <Label htmlFor="view-year">Năm xem</Label>
              <div className="icon-input">
                <CalendarDays size={16} />
                <Input
                  required
                  type="number"
                  inputMode="numeric"
                  id="view-year"
                  {...errorProps("viewYear")}
                  min={birthLimits.viewYear[0]}
                  max={birthLimits.viewYear[1]}
                  value={f.viewYear}
                  onChange={(e) => field("viewYear", e.target.value)}
                />
              </div>
              <FieldError id="error-viewYear" message={invalid.viewYear} />
            </div>
          </div>
          <FieldError id="birth-server-error" message={error} />
          <div className="form-bottom">
            <span>
              <Globe2 size={15} /> Việt Nam · UTC+7
            </span>
            <Button size="lg" type="submit" disabled={loading}>
              {loading ? <LoaderCircle className="spin" /> : null}
              {loading ? "Đang an sao…" : "Lập lá số"} <ArrowRight size={17} />
            </Button>
          </div>
        </form>
      </section>
      <Dialog
        open={!!review}
        onOpenChange={(open) => {
          if (!open) setReview(null);
        }}
      >
        <DialogContent className="review-dialog">
          <DialogHeader>
            <DialogTitle>Kiểm tra thông tin sinh</DialogTitle>
            <DialogDescription>
              Đối chiếu ngày âm, ngày dương và canh giờ trước khi đọc lá số.
            </DialogDescription>
          </DialogHeader>
          {review && (
            <>
              <dl className="facts">
                {[
                  ["Tên hiển thị", review.birth.name || "Lá số của bạn"],
                  ["Dương lịch", formatDate(review.chart.solar)],
                  [
                    "Âm lịch",
                    formatDate(review.chart.lunar) +
                      (review.chart.lunar.leap ? " · tháng nhuận" : ""),
                  ],
                  ["Canh giờ", hours[review.birth.hour]],
                  ["Âm dương", review.chart.polarity],
                  ["Năm xem", review.chart.viewYear],
                ].map(([a, b]) => (
                  <div key={a}>
                    <dt>{a}</dt>
                    <dd>{b}</dd>
                  </div>
                ))}
              </dl>
              <div className="actions">
                <Button variant="outline" onClick={() => setReview(null)}>
                  Chỉnh sửa
                </Button>
                <Button
                  onClick={() => {
                    remember(review);
                    setReview(null);
                    router.push("/la-so");
                  }}
                >
                  <Check />
                  Đọc lá số
                </Button>
              </div>
            </>
          )}
        </DialogContent>
      </Dialog>
    </>
  );
}
