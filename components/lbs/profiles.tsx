"use client";
import { useConfirmation } from "./confirmation";
import { hourLabel } from "@/lib/lbs/chart-rules";
import { RelatedTimeline } from "./related";
import { Checkbox } from "../ui/checkbox";
import { FieldError } from "../ui/field-error";
import { Button } from "../ui/button";
import Link from "next/link";
import { useEffect, useState, useRef } from "react";
import { formatDate } from "@/lib/types";
import { total, topics, type Profile } from "@/lib/lbs/systems";
import {
  type Vault,
  download,
  empty,
  vaultSchema,
  permissions,
  consentFlags,
  saveConsent,
} from "@/lib/lbs/vault";
import { calculate, type Result } from "@/lib/lbs/compute";
import { relationText } from "@/lib/lbs/interpretation";
import { topicText } from "@/lib/lbs/tuvi";
import { Lines, TopicChooser } from "./reader";
import { QuickInput } from "./bay-cach-nhap";

export function ConsentSettings({ subject }: { subject: string }) {
  const [flags, setFlags] = useState<Record<string, boolean>>({});
  const [error, report] = useState("");
  useEffect(() => {
    try {
      setFlags(consentFlags(subject));
    } catch {
      report("Chưa đọc được quyền đã lưu.");
    }
  }, [subject]);
  return (
    <section className="lbs-card lbs-consent">
      <h2>Quyền trên máy này</h2>
      <p>Đánh dấu để ghi nhớ đồng ý. Bỏ dấu để hỏi lại lần sau.</p>
      {(Object.keys(permissions) as (keyof typeof permissions)[]).map(
        (flag) => (
          <label key={flag} className="lbs-check">
            <Checkbox
              checked={!!flags[flag]}
              onCheckedChange={(checked) => {
                try {
                  setFlags(saveConsent(subject, flag, checked === true));
                  report("");
                } catch {
                  report("Chưa lưu được thay đổi.");
                }
              }}
            />
            {permissions[flag]}
          </label>
        ),
      )}
      <FieldError id="consent-error" message={error} />
    </section>
  );
}
export function Profiles({
  choosing,
  hidden,
  vault,
  update,
  load,
  compare,
  edit,
}: {
  vault: Vault;
  choosing: boolean;
  hidden: boolean;
  update: (v: Vault) => boolean;
  load: (p: Profile) => void;
  edit: (p: Profile) => void;
  compare: (p: Profile[]) => void;
}) {
  const { ask, allowed, dialog } = useConfirmation();
  const [ids, select] = useState<string[]>([]);
  const [error, report] = useState("");
  const profiles = vault.profiles;
  const picker = useRef<HTMLInputElement>(null);
  const [importing, setImporting] = useState(false);
  async function patch(id: string, newValues: Partial<Profile>) {
    if (!(await allowed("store_profiles"))) return;
    update({
      ...vault,
      profiles: profiles.map((p) => (p.id === id ? { ...p, ...newValues } : p)),
    });
  }
  async function read(file: File) {
    if (importing) return;
    if (file.size > 2000000) {
      report("Chọn tệp kho có dung lượng tối đa 2 MB.");
      return;
    }
    setImporting(true);
    try {
      const input = JSON.parse(await file.text());
      const data = vaultSchema.parse(input);
      const single = input.kind === "profile";
      if (single && (data.profiles.length !== 1 || data.innate_traits))
        throw Error();
      for (const profile of data.profiles) await calculate(profile);
      if (data.profiles.length && !(await allowed("store_profiles"))) return;
      if (data.innate_traits && !(await allowed("store_innate_traits"))) return;
      if (single) {
        const [p] = data.profiles;
        if (
          profiles.some((v) => v.id === p.id) &&
          !(await ask({
            title: "Ghi đè hồ sơ?",
            description:
              "Hồ sơ trong tệp sẽ thay thế thông tin và ghi chú của hồ sơ trùng mã trên máy.",
            action: "Ghi đè",
            destructive: true,
          }))
        )
          return;
        if (
          update({
            ...vault,
            profiles: [p, ...profiles.filter((v) => v.id !== p.id)],
          })
        )
          report("");
        return;
      }
      if (
        (await ask({
          title: "Thay toàn bộ kho?",
          description:
            "Tệp đã chọn sẽ thay thế tất cả hồ sơ, ghi chú và lựa chọn bẩm sinh trên máy. Bạn không thể hoàn tác.",
          action: "Thay kho",
          destructive: true,
        })) &&
        update({ ...data, vault_version: "1.5.0" })
      ) {
        select([]);
        report("");
      }
    } catch {
      report("Chưa đọc được kho. Chọn tệp .lbs hoặc JSON hợp lệ của Tinh Bàn.");
    } finally {
      setImporting(false);
    }
  }
  const selected = profiles.filter((p) => ids.includes(p.id));
  return (
    <section className="lbs-card lbs-profiles">
      {dialog}
      <h2>{choosing ? "So sánh lá số" : "Hồ sơ của tôi"}</h2>
      {profiles.length ? (
        <p>Chạm ô vuông cạnh tên để so sánh tối đa 3 người.</p>
      ) : (
        <div className="lbs-empty">
          <p>
            {choosing
              ? "Bạn chưa có hồ sơ để so sánh. Lập lá số rồi chọn “Lưu hồ sơ”."
              : "Chọn “Lưu hồ sơ” khi xem lá số để mở lại hoặc so sánh trên máy này."}
          </p>
          <Link href="/lap-la-so">Lập lá số</Link>
        </div>
      )}
      {[...profiles]
        .sort((a, b) => Number(b.favorite) - Number(a.favorite))
        .map((p) => (
          <div key={p.id} className="lbs-person">
            <label className="lbs-check">
              <Checkbox
                checked={ids.includes(p.id)}
                disabled={selected.length >= 3 && !ids.includes(p.id)}
                onCheckedChange={(checked) =>
                  select(
                    checked === true
                      ? [...ids, p.id]
                      : ids.filter((id) => id !== p.id),
                  )
                }
              />
              {p.favorite ? "★ " : ""}
              {hidden
                ? "Hồ sơ " + (profiles.indexOf(p) + 1)
                : (p.birth.name || "Ẩn danh") +
                  " · " +
                  formatDate(p.birth) +
                  " · " +
                  hourLabel(p) +
                  (p.birth.hour === 0 && p.mode !== "unknown"
                    ? " · Đổi ngày " + p.calc_options.tuvi_day_start
                    : "")}
            </label>
            <div className="lbs-row">
              <button onClick={() => load(p)}>Mở hồ sơ</button>
              <Button variant="outline" onClick={() => edit(p)}>
                Sửa
              </Button>
              <details>
                <summary>Thêm</summary>
                <div>
                  <button
                    onClick={() => patch(p.id, { favorite: !p.favorite })}
                  >
                    {p.favorite ? "Bỏ đánh dấu" : "Đánh dấu"}
                  </button>
                  <QuickInput
                    label="Ghi chú"
                    initial={p.note}
                    onText={(v) => patch(p.id, { note: v.slice(0, 2000) })}
                  />
                  <button
                    onClick={async () => {
                      if (
                        (await ask({
                          title: "Xóa hồ sơ này?",
                          description:
                            "Hồ sơ và ghi chú đi kèm sẽ bị xóa khỏi trình duyệt này. Bạn không thể hoàn tác.",
                          action: "Xóa hồ sơ",
                          destructive: true,
                        })) &&
                        update({
                          ...vault,
                          profiles: profiles.filter((v) => v.id !== p.id),
                        })
                      )
                        select(ids.filter((id) => id !== p.id));
                    }}
                  >
                    Xóa hồ sơ
                  </button>
                </div>
              </details>
            </div>
            {!hidden && p.note && <p>{p.note}</p>}
          </div>
        ))}
      {!!profiles.length && (
        <button
          className="primary"
          disabled={!selected.length}
          onClick={() => compare(selected)}
        >
          So sánh hồ sơ
        </button>
      )}
      <details>
        <summary>Quản lý kho · {total} cách xem</summary>
        <p>
          Kho gồm thông tin sinh, ghi chú và các lựa chọn đã lưu. Tệp tải xuống
          là JSON đọc được.
        </p>
        <div className="lbs-row">
          <Button
            variant="outline"
            onClick={async () => {
              if (await allowed("export_vault"))
                download(JSON.stringify(vault), "tinh-ban.lbs");
            }}
          >
            Tải kho
          </Button>
          <Button
            variant="outline"
            disabled={importing}
            aria-invalid={!!error}
            aria-describedby={error ? "import-error" : undefined}
            onClick={() => picker.current?.click()}
          >
            {importing ? "Đang đọc…" : "Nhập kho"}
          </Button>
          <input
            hidden
            ref={picker}
            aria-label="Nhập kho"
            aria-invalid={!!error}
            aria-describedby={error ? "import-error" : undefined}
            type="file"
            accept=".lbs,.json"
            onChange={(e) => {
              const file = e.target.files?.[0];
              if (file) {
                report("");
                void read(file);
              }
              e.target.value = "";
            }}
          />
          <Button
            variant="outline"
            className="lbs-delete"
            onClick={async () => {
              if (
                (await ask({
                  title: "Xóa toàn bộ kho?",
                  description:
                    "Tất cả hồ sơ, ghi chú và lựa chọn bẩm sinh sẽ bị xóa khỏi trình duyệt này. Bạn không thể hoàn tác.",
                  action: "Xóa kho",
                  destructive: true,
                })) &&
                update(empty)
              )
                select([]);
            }}
          >
            Xóa kho
          </Button>
        </div>
        <FieldError id="import-error" message={error} />
      </details>
    </section>
  );
}
export function Compare({
  results,
  hidden,
}: {
  results: Result[];
  hidden: boolean;
}) {
  const [topic, set] = useState(0);
  return (
    <section className="lbs-card">
      <h1>So sánh lá số</h1>
      <TopicChooser value={topic} choose={set} />
      <h2>{topics[topic][0]}</h2>
      <p>
        {relationText(
          results.flatMap((r) => (r.chart ? [r.chart] : [])),
          topic,
        )}
      </p>
      <div className="lbs-columns">
        {results.map((r, i) => (
          <article key={r.profile.id}>
            <h3>
              {hidden
                ? "Hồ sơ " + (i + 1)
                : r.profile.birth.name || "Hồ sơ " + (i + 1)}
            </h3>
            {r.chart ? (
              <>
                {!hidden && (
                  <p>
                    {hourLabel(r.profile)} · Đổi ngày{" "}
                    {r.profile.calc_options.tuvi_day_start}
                  </p>
                )}
                <Lines lines={topicText(r.chart, topic).slice(0, -1)} />
              </>
            ) : (
              <p>{r.dates.yearName} · Cần giờ sinh để luận cung.</p>
            )}
          </article>
        ))}
      </div>
      {results.length > 1 && (
        <RelatedTimeline
          key={results.map((r) => r.profile.id).join(":")}
          results={results}
          hidden={hidden}
        />
      )}
      <div className="lbs-row">
        <Link href="/lap-la-so">Lập thêm lá số</Link>
        <button onClick={() => window.print()}>In so sánh / PDF</button>
      </div>
    </section>
  );
}
