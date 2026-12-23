"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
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
  allowed,
} from "@/lib/lbs/vault";
import { calculate, type Result } from "@/lib/lbs/compute";
import { relationText } from "@/lib/lbs/interpretation";
import { topicText } from "@/lib/lbs/tuvi";
import { Lines, TopicChooser } from "./reader";
import { QuickInput } from "./bay-cach-nhap";

export function ConsentSettings() {
  const [flags, setFlags] = useState<Record<string, boolean>>({});
  const [error, report] = useState("");
  useEffect(() => {
    try {
      setFlags(consentFlags());
    } catch {
      report("Chưa đọc được quyền đã lưu.");
    }
  }, []);
  return (
    <section className="lbs-card lbs-consent">
      <h2>Quyền trên máy này</h2>
      <p>Đánh dấu để ghi nhớ đồng ý. Bỏ dấu để hỏi lại lần sau.</p>
      {(Object.keys(permissions) as (keyof typeof permissions)[]).map(
        (flag) => (
          <label key={flag} className="lbs-check">
            <input
              type="checkbox"
              checked={!!flags[flag]}
              onChange={(e) => {
                try {
                  setFlags(saveConsent(flag, e.target.checked));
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
      {error && <p role="alert">{error}</p>}
    </section>
  );
}
export function Profiles({
  vault,
  update,
  load,
  compare,
}: {
  vault: Vault;
  update: (v: Vault) => boolean;
  load: (p: Profile) => void;
  compare: (p: Profile[]) => void;
}) {
  const [ids, select] = useState<string[]>([]);
  const [error, report] = useState("");
  const profiles = vault.profiles;
  function patch(id: string, newValues: Partial<Profile>) {
    if (!allowed("store_profiles")) return;
    update({
      ...vault,
      profiles: profiles.map((p) => (p.id === id ? { ...p, ...newValues } : p)),
    });
  }
  async function read(file: File) {
    try {
      if (file.size > 2000000) throw Error();
      const input = JSON.parse(await file.text());
      const data = vaultSchema.parse(input);
      const single = input.kind === "profile";
      if (single && (data.profiles.length !== 1 || data.innate_traits))
        throw Error();
      for (const profile of data.profiles) await calculate(profile);
      if (data.profiles.length && !allowed("store_profiles")) return;
      if (data.innate_traits && !allowed("store_innate_traits")) return;
      if (single) {
        const [p] = data.profiles;
        if (
          profiles.some((v) => v.id === p.id) &&
          !confirm("Thay hồ sơ trùng mã trên máy?")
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
        confirm("Thay kho trên máy bằng kho đã kiểm tra?") &&
        update({ ...data, vault_version: "1.5.0" })
      ) {
        select([]);
        report("");
      }
    } catch {
      report("Tệp kho không hợp lệ hoặc quá lớn.");
    }
  }
  const selected = profiles.filter((p) => ids.includes(p.id));
  return (
    <section className="lbs-card lbs-profiles">
      <h2>Hồ sơ của tôi</h2>
      {profiles.length ? (
        <p>Chạm ô vuông cạnh tên để chọn, tối đa 3 người.</p>
      ) : (
        <div className="lbs-empty">
          <p>
            Chọn “Lưu hồ sơ” khi xem lá số để mở lại hoặc so sánh trên máy này.
          </p>
          <Link href="/ho-so">Lập lá số</Link>
        </div>
      )}
      {[...profiles]
        .sort((a, b) => Number(b.favorite) - Number(a.favorite))
        .map((p) => (
          <div key={p.id} className="lbs-person">
            <label className="lbs-check">
              <input
                type="checkbox"
                checked={ids.includes(p.id)}
                disabled={selected.length >= 3 && !ids.includes(p.id)}
                onChange={(e) =>
                  select(
                    e.target.checked
                      ? [...ids, p.id]
                      : ids.filter((id) => id !== p.id),
                  )
                }
              />
              {p.favorite ? "★ " : ""}
              {p.birth.name || "Ẩn danh"} · {formatDate(p.birth)}
            </label>
            <div className="lbs-row">
              <button onClick={() => load(p)}>Mở hồ sơ</button>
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
                    onClick={() => {
                      if (confirm("Xóa hồ sơ này trên máy?"))
                        update({
                          ...vault,
                          profiles: profiles.filter((v) => v.id !== p.id),
                        });
                    }}
                  >
                    Xóa hồ sơ
                  </button>
                </div>
              </details>
            </div>
            {p.note && <p>{p.note}</p>}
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
        <button
          onClick={() => {
            if (allowed("export_vault"))
              download(JSON.stringify(vault), "tinh-ban.lbs");
          }}
        >
          Tải kho
        </button>
        <label>
          Nhập kho
          <input
            type="file"
            accept=".lbs,.json"
            onChange={(e) => {
              const file = e.target.files?.[0];
              if (file) void read(file);
              e.target.value = "";
            }}
          />
        </label>
        <button
          onClick={() => {
            if (
              confirm("Xóa tất cả hồ sơ và lựa chọn bẩm sinh trên máy?") &&
              update(empty)
            )
              select([]);
          }}
        >
          Xóa kho
        </button>
        {error && <p role="alert">{error}</p>}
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
              <Lines lines={topicText(r.chart, topic).slice(0, -1)} />
            ) : (
              <p>{r.dates.yearName} · Cần giờ sinh để luận cung.</p>
            )}
          </article>
        ))}
      </div>
      <button onClick={() => window.print()}>In so sánh / PDF</button>
    </section>
  );
}
