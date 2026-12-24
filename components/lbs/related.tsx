"use client";
import { useState } from "react";
import { z } from "zod";
import type { Result } from "@/lib/lbs/compute";
import { consentFlags, download } from "@/lib/lbs/vault";
import {
  THU_TU_VAI,
  VAI_LQ,
  NEN_TRANH,
  timelineJson,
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
  const age = new Date().getFullYear() - results[0].dates.solar.year;
  const stages = giaiDoanDoi(people, age);
  const overlaps = chongLap(people, age);
  function save() {
    try {
      if (!consentFlags().export_vault)
        return report(
          "Bật quyền xuất hồ sơ trong Hồ sơ của tôi trước khi tải.",
        );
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
      {overlaps.some((n) => n > 1) && (
        <p>
          Cùng sống chung ở các tuổi{" "}
          {overlaps.flatMap((n, i) => (n > 1 ? [i] : [])).join(", ")}.
        </p>
      )}
      <FieldError id="timeline-error" message={error} />
      <Button onClick={save}>Tải dòng thời gian ẩn danh</Button>
    </details>
  );
}
