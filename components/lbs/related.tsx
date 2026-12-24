"use client";
import { useConfirmation } from "./confirmation";
import { excluded } from "@/lib/lbs/ai-bridge";
import { useState, useRef } from "react";
import { z } from "zod";
import type { Result } from "@/lib/lbs/compute";
import { download } from "@/lib/lbs/vault";
import {
  THU_TU_VAI,
  VAI_LQ,
  NEN_TRANH,
  timelineJson,
  parseTimeline,
  chongLap,
  giaiDoanDoi,
  mucAnhHuong,
  type NguoiLq,
  type VaiLq,
  type GiaiDoan,
} from "@/lib/lbs/related";
import { FormSelect } from "../ui/form-select";
import { SelectItem } from "../ui/select";
import { Button } from "../ui/button";
import { FieldError } from "../ui/field-error";
import { Input } from "../ui/input";

function PeriodEditor({
  age,
  person,
  change,
}: {
  age: number;
  person: NguoiLq;
  change: (p: NguoiLq) => void;
}) {
  const [start, setStart] = useState("");
  const [end, setEnd] = useState("");
  const [error, report] = useState("");
  const periods = person.cohabitation_periods;
  function update(next: GiaiDoan[]) {
    change({ ...person, cohabitation_periods: next });
    report("");
  }
  function add() {
    const year = z
      .string()
      .trim()
      .regex(/^\d{1,3}$/)
      .transform(Number)
      .pipe(z.number().max(age));
    const result = z
      .object({ start: year, end: z.union([z.literal(""), year]) })
      .safeParse({ start, end });
    if (!result.success) return report("Nhập tuổi từ 0 đến " + age + ".");
    const from = result.data.start,
      to = result.data.end === "" ? null : result.data.end;
    if (to !== null && to < from)
      return report("Tuổi kết thúc phải từ tuổi bắt đầu trở đi.");
    if (
      periods.some(
        (p) => from <= (p.to_age ?? age) && (to ?? age) >= p.from_age,
      )
    )
      return report("Khoảng này trùng với thời gian đã thêm.");
    update(
      [
        ...periods,
        { from_age: from, to_age: to, is_current: to === null },
      ].sort((a, b) => a.from_age - b.from_age),
    );
    setStart("");
    setEnd("");
  }
  return (
    <div>
      <FormSelect
        aria-label={"Quan hệ của " + person.label}
        value={person.role}
        onValueChange={(value) =>
          change({
            ...person,
            role: value as VaiLq,
            primary_palace_link: VAI_LQ[value as VaiLq].cung[0],
          })
        }
      >
        {THU_TU_VAI.map((role) => (
          <SelectItem key={role} value={role}>
            {VAI_LQ[role].ten}
          </SelectItem>
        ))}
      </FormSelect>
      <div className="lookup-filters">
        <label>
          Từ tuổi
          <Input
            value={start}
            inputMode="numeric"
            onChange={(e) => setStart(e.target.value)}
          />
        </label>
        <label>
          Đến tuổi
          <Input
            placeholder="Hiện tại"
            value={end}
            inputMode="numeric"
            onChange={(e) => setEnd(e.target.value)}
          />
        </label>
      </div>
      <FieldError id={person.rel_id + "-error"} message={error} />
      <Button onClick={add}>Thêm khoảng sống chung</Button>
      {periods.map((p) => (
        <p key={p.from_age}>
          {p.from_age} – {p.to_age ?? "hiện tại"}{" "}
          <Button onClick={() => update(periods.filter((item) => item !== p))}>
            Gỡ
          </Button>
        </p>
      ))}
    </div>
  );
}
export function RelatedTimeline({
  results,
  hidden,
}: {
  results: Result[];
  hidden: boolean;
}) {
  const { dialog, ask, allowed } = useConfirmation();
  const input = useRef<HTMLInputElement>(null);
  const [busy, wait] = useState(false);
  const [people, set] = useState<NguoiLq[]>(() =>
    results.slice(1).map((_, i) => ({
      rel_id: "rel-" + i,
      role: "PARENT",
      label: "Hồ sơ " + (i + 2),
      profile_token: "person-" + (i + 2),
      cohabitation_periods: [],
      primary_palace_link: "Phụ Mẫu",
    })),
  );
  const [error, report] = useState("");
  const age = Math.max(
    0,
    new Date().getFullYear() - results[0].dates.solar.year,
  );
  const chart = results[0].chart;
  const period = chart?.houses.find((h) => h.activePeriod);
  const now = people.filter((p) =>
    p.cohabitation_periods.some((g) => g.is_current || g.to_age === age),
  );
  const stages = giaiDoanDoi(people, age);
  const overlaps = chongLap(people, age);
  async function read(file: File) {
    wait(true);
    try {
      if (file.size > 200000) return report("Chọn tệp JSON tối đa 200 KB.");
      const next = parseTimeline(JSON.parse(await file.text()), people, age);
      if (
        !(await ask({
          title: "Áp dụng dòng thời gian?",
          description:
            "Tệp ẩn danh ghép theo số thứ tự hồ sơ. Kiểm tra thứ tự người đang so sánh trước khi thay các khoảng đã nhập.",
          action: "Áp dụng",
        }))
      )
        return;
      set(next);
      report("");
    } catch {
      report(
        "Tệp không khớp hồ sơ đang chọn, có tuổi ngoài phạm vi hoặc khoảng trùng nhau.",
      );
    } finally {
      wait(false);
    }
  }
  async function save() {
    try {
      if (!(await allowed("export_vault"))) return;
      download(
        JSON.stringify(timelineJson("primary", people), null, 2),
        "song-chung.json",
      );
      report("");
    } catch {
      report("Chưa xuất được dữ liệu trên máy.");
    }
  }
  return (
    <details>
      <summary>Người liên quan và thời gian sống chung</summary>
      <p>
        Nhập theo tuổi của người đầu tiên, tính theo năm sinh. Để trống tuổi kết
        thúc nếu còn sống chung. Dữ liệu chỉ dùng trong lần so sánh này.
      </p>
      {dialog}
      <input
        type="file"
        hidden
        accept=".json"
        ref={input}
        aria-label="Tệp dòng thời gian"
        onChange={(e) => {
          const file = e.target.files?.[0];
          e.target.value = "";
          if (file) void read(file);
        }}
      />
      <Button disabled={busy} onClick={() => input.current?.click()}>
        Nhập dòng thời gian từ JSON
      </Button>
      <fieldset disabled={busy}>
        {people.map((person, index) => {
          const target = results[index + 1];
          const role = VAI_LQ[person.role];
          return (
            <article key={person.rel_id}>
              <h3>
                {hidden
                  ? person.label
                  : target.profile.birth.name || person.label}
              </h3>
              <PeriodEditor
                age={age}
                person={person}
                change={(next) =>
                  set(people.map((p) => (p === person ? next : p)))
                }
              />
              {role.ghi && <p>{role.ghi}</p>}
              {role.cung.map((title) => (
                <p key={title}>
                  {title} ·{" "}
                  {[results[0], target]
                    .map((r) => {
                      const h = r.chart?.houses.find(
                        (item) => item.title === title,
                      );
                      return h
                        ? h.major.join(", ") || "Vô chính diệu"
                        : "Chưa có giờ sinh";
                    })
                    .join(" / ")}
                </p>
              ))}
              {person.cohabitation_periods.length > 0 &&
                stages.map((stage) => {
                  const level = mucAnhHuong(person, stage, age);
                  const advice = NEN_TRANH[person.role][stage.id];
                  return (
                    <details key={stage.id}>
                      <summary>
                        {stage.ten} · {level}
                      </summary>
                      {level !== "Chưa kích hoạt" && (
                        <>
                          <p>Nên · {advice.nen.join(" ")}</p>
                          <p>Cần tránh · {advice.tranh.join(" ")}</p>
                        </>
                      )}
                    </details>
                  );
                })}
            </article>
          );
        })}
      </fieldset>
      <figure className="timeline">
        <figcaption>Thời gian sống chung từ 0 đến {age} tuổi</figcaption>
        {people.map((person) => (
          <div key={person.rel_id}>
            <span>{person.label}</span>
            <div className="time-track">
              {person.cohabitation_periods.map((p) => (
                <i
                  key={p.from_age}
                  title={p.from_age + " – " + (p.to_age ?? "hiện tại")}
                  style={{
                    left: (100 * p.from_age) / (age + 1) + "%",
                    width:
                      (100 * ((p.to_age ?? age) - p.from_age + 1)) / (age + 1) +
                      "%",
                  }}
                />
              ))}
            </div>
          </div>
        ))}
        {overlaps.some((n) => n > 1) && (
          <div>
            <span>Trùng nhau</span>
            <div className="time-track">
              {overlaps.map(
                (count, i) =>
                  count > 1 && (
                    <i
                      key={i}
                      style={{
                        left: (100 * i) / (age + 1) + "%",
                        width: 100 / (age + 1) + "%",
                      }}
                    />
                  ),
              )}
            </div>
          </div>
        )}
      </figure>
      {overlaps.some((n) => n > 1) && (
        <p>
          Cùng sống chung ở các tuổi{" "}
          {overlaps.flatMap((n, i) => (n > 1 ? [i] : [])).join(", ")}.
        </p>
      )}
      <h3>Tôi lúc sinh và tôi bây giờ</h3>
      <p>
        {chart
          ? "Mệnh tại " +
            chart.destinyBranch +
            " · Thân cư " +
            chart.bodyHouse +
            "."
          : "Chưa có giờ sinh để đối chiếu cung Mệnh."}{" "}
        Những trải nghiệm nào đã làm thay đổi cách bạn phản ứng?
      </p>
      {period && !excluded.includes(period.title) && (
        <p>
          Năm xem {chart?.viewYear} thuộc chặng {period.periodStart}–
          {period.periodEnd} tuổi ở cung {period.title}.
        </p>
      )}
      <p>
        {now.length
          ? "Đang sống cùng " +
            now
              .map((x) => x.label + " (" + VAI_LQ[x.role].ten + ")")
              .join(", ") +
            ". Bạn muốn giữ hay thay đổi nếp sinh hoạt nào?"
          : "Chưa ghi nhận người sống chung ở tuổi hiện tại."}
      </p>
      <FieldError id="timeline-error" message={error} />
      <Button onClick={save}>Tải dòng thời gian ẩn danh</Button>
    </details>
  );
}
