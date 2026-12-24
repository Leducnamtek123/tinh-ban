"use client";
import { useState, useMemo, useRef } from "react";
import {
  RANH_DO_CHUNG,
  KHONG_DE_CAP_CHUNG,
  bonPhan,
  CHINH_NEN,
  type Dong,
} from "@/lib/lbs/advice-rules";
import { reflections } from "@/lib/lbs/reflection";
import { adviceChart } from "@/lib/lbs/chart-details";
import { CHUYEN_DE } from "@/lib/lbs/dictionary/tieu-van";
import { homNayVn, theoThoiGian } from "@/lib/lbs/period-advice";
import {
  goiChoAi,
  deBaiTuGoi,
  kiemTep,
  taoTep,
  TOI_DA_TEP,
  TOI_DA_KY_TU,
  type TepThem,
} from "@/lib/lbs/topic-packet";
import type { Result } from "@/lib/lbs/compute";
import { privateText, answer } from "@/lib/lbs/ai-bridge";
import { download } from "@/lib/lbs/vault";
import { Button } from "../ui/button";
import { Checkbox } from "../ui/checkbox";
import { FieldError } from "../ui/field-error";
import { Textarea } from "../ui/textarea";
import { FormSelect } from "../ui/form-select";
import { SelectItem } from "../ui/select";
import { QuickInput } from "./bay-cach-nhap";

function Guidance({ title, items }: { title: string; items: Dong[] }) {
  return (
    <div>
      <h3>{title}</h3>
      {items.length ? (
        items.map((item, i) => (
          <p key={i}>
            {item.text}
            <small>
              {item.nguon} · {item.vi}
            </small>
          </p>
        ))
      ) : (
        <p>Chưa có căn cứ riêng cho mục này.</p>
      )}
    </div>
  );
}
export function Topics({ result }: { result: Result }) {
  const [period, choose] = useState(0);
  const [index, pick] = useState(0);
  const [consent, allow] = useState(false);
  const [files, attach] = useState<TepThem[]>([]);
  const [draft, write] = useState("");
  const [error, report] = useState("");
  const [reply, set] = useState("");
  const [busy, wait] = useState(false);
  const input = useRef<HTMLInputElement>(null);
  const today = homNayVn();
  const periods = useMemo(
    () => theoThoiGian(result, today),
    [result, today.d, today.m, today.y],
  );
  const perspectives = useMemo(() => reflections(result), [result]);
  const current = periods[period];
  const chart = adviceChart(result);
  const topic = CHUYEN_DE[index];
  const detail = bonPhan(chart, topic);
  const boundaries = [...RANH_DO_CHUNG, ...detail.ranh];
  const avoid = [...KHONG_DE_CAP_CHUNG, ...detail.khong.map((x) => x.text)];
  const sections = [
    { title: "Nên", items: current.nen },
    { title: "Không nên", items: current.tranh },
    { title: "Nên", items: detail.nen },
    { title: "Không nên", items: detail.tranh },
  ];
  const packet = goiChoAi({
    nhan: topic.ten + " · " + current.ten,
    muc: [
      ...sections.map(({ title, items }, i) => ({
        muc: (i < 2 ? current.ten : topic.ten) + " · " + title,
        dong: items.map(
          (item) => item.text + " — " + item.vi + " (" + item.nguon + ")",
        ),
      })),
      ...perspectives.map((v) => ({
        muc: v.title,
        dong: v.missing
          ? ["Chưa tính"]
          : [v.tryIt, v.avoid && "Không nên · " + v.avoid, v.evidence],
      })),
    ],
    tep: consent ? files : [],
    ranhDo: boundaries,
    khongDeCap: avoid,
  });
  const { birth, place } = result.profile;
  function add(text: string, source: "tep" | "dan") {
    if (
      !text.trim() ||
      text.length > TOI_DA_KY_TU ||
      files.length >= TOI_DA_TEP
    ) {
      report("Thêm tối đa 5 tài liệu, mỗi tài liệu từ 1 đến 20.000 ký tự.");
      return;
    }
    const clean = privateText(privateText(text, birth.name), place).replace(
      /\b\d{1,4}[-/.]\d{1,2}[-/.]\d{1,4}\b|\b\d{1,2}[:h]\d{2}\b|\d{1,2}\s*tháng\s*\d{1,2}\s*năm\s*\d{4}/giu,
      "[ẩn]",
    );
    attach((prev) =>
      [...prev, taoTep("Tài liệu " + (prev.length + 1), clean, source)].slice(
        0,
        TOI_DA_TEP,
      ),
    );
    write("");
    report("");
    set("");
  }
  return (
    <div className="advice">
      <h2>Chuyên đề theo thời gian</h2>
      <div className="period-switch">
        {periods.map((p, i) => (
          <Button
            key={p.id}
            disabled={busy}
            aria-pressed={i === period}
            onClick={() => {
              choose(i);
              set("");
            }}
          >
            {p.ten}
          </Button>
        ))}
      </div>
      <p>{current.moTa}</p>
      {current.chua && <p>{current.chua}</p>}
      <div className="advice-grid">
        {sections.slice(0, 2).map((section) => (
          <Guidance key={section.title} {...section} />
        ))}
      </div>
      <details>
        <summary>Nội tâm và cách ứng xử</summary>
        {["Mệnh", "Thiên Di", "Phúc Đức", "Quan Lộc"].map((title, i) => {
          const house = chart?.houses.find((h) => h.title === title);
          return (
            <p key={title}>
              <b>
                {
                  [
                    "Nội tâm",
                    "Biểu hiện bên ngoài",
                    "Cách suy nghĩ",
                    "Thói quen làm việc",
                  ][i]
                }
              </b>{" "}
              ·{" "}
              {house?.major
                .map(
                  (s) =>
                    s +
                    " — " +
                    (i === 2 ? CHINH_NEN[s]?.nghi : CHINH_NEN[s]?.tinh),
                )
                .join(". ") || "Chưa có chính tinh để đối chiếu."}
            </p>
          );
        })}
      </details>
      <details>
        <summary>Gợi ý theo từng cách xem</summary>
        {perspectives.map((v) => (
          <article key={v.title}>
            <h3>{v.title}</h3>
            {v.missing ? (
              <p>Cần bổ sung giờ sinh.</p>
            ) : (
              <>
                <p>
                  <b>Nên</b> · {v.tryIt}
                </p>
                <p>
                  <b>Không nên</b> · {v.avoid}
                </p>
                <small>{v.evidence}</small>
              </>
            )}
          </article>
        ))}
      </details>
      <h2>Chuyên đề chi tiết</h2>
      <FormSelect
        aria-label="Chuyên đề chi tiết"
        disabled={busy}
        value={index}
        onValueChange={(v) => {
          pick(+v);
          set("");
        }}
      >
        {CHUYEN_DE.map((t, i) => (
          <SelectItem value={String(i)} key={t.id}>
            {t.ten}
          </SelectItem>
        ))}
      </FormSelect>
      <div className="advice-grid">
        {sections.slice(2).map((section) => (
          <Guidance key={section.title} {...section} />
        ))}
      </div>
      <details open>
        <summary>Lằn ranh đỏ</summary>
        {boundaries.map((item) => (
          <p key={item}>{item}</p>
        ))}
      </details>
      <details>
        <summary>Chủ đề không đề cập</summary>
        <p>{avoid.join(" · ")}</p>
      </details>
      <details>
        <summary>Dữ liệu cho AI, bot và agent</summary>
        <p>
          Chỉ thêm văn bản đã bỏ thông tin riêng tư. Tài liệu ở trong bộ nhớ
          trang đến khi đóng.
        </p>
        <Textarea
          aria-label="Bổ sung thông tin"
          value={draft}
          onChange={(e) => write(e.target.value)}
        />
        <div className="lbs-row">
          <QuickInput onText={write} />
          <Button onClick={() => add(draft, "dan")}>Thêm văn bản</Button>
          <Button onClick={() => input.current?.click()}>Nạp tệp</Button>
        </div>
        <input
          hidden
          ref={input}
          type="file"
          accept=".txt,.md,.json,.csv"
          aria-label="Nạp tệp chuyên đề"
          onChange={async (e) => {
            const file = e.target.files?.[0];
            e.target.value = "";
            if (!file) return;
            const reason = kiemTep(file.name, file.size);
            if (reason) return report(reason);
            try {
              add(await file.text(), "tep");
            } catch {
              report("Không đọc được tệp.");
            }
          }}
        />
        <FieldError id="topic-error" message={error} />
        {files.map((f, i) => (
          <p key={f.id}>
            {f.ten} · {f.noiDung.length} ký tự{" "}
            <Button
              onClick={() => {
                attach(files.filter((_, j) => j !== i));
                set("");
              }}
            >
              Gỡ
            </Button>
          </p>
        ))}
        <label className="lbs-check">
          <Checkbox
            checked={consent}
            onCheckedChange={(v) => {
              allow(v === true);
              set("");
            }}
          />
          Cho phép dùng chuyên đề và tài liệu khi tải gói hoặc hỏi AI
        </label>
        {consent && (
          <details>
            <summary>Xem dữ liệu trước khi gửi</summary>
            <pre>{JSON.stringify(packet, null, 2)}</pre>
          </details>
        )}
        <div className="lbs-row">
          <Button
            disabled={!consent}
            onClick={() =>
              download(JSON.stringify(packet, null, 2), "chuyen-de.json")
            }
          >
            Tải gói JSON
          </Button>
          <Button
            disabled={!consent || busy}
            className="primary"
            onClick={async () => {
              wait(true);
              try {
                set(
                  await answer(
                    "Gợi ý cách ứng xử theo chuyên đề " + topic.ten,
                    result,
                    [
                      {
                        scope: "all",
                        active: true,
                        shared: false,
                        text: deBaiTuGoi(
                          { ...packet, ranh_do: [], khong_de_cap: [] },
                          6000 -
                            boundaries.join("\n").length -
                            avoid.join("\n").length -
                            60,
                        ),
                      },
                    ],
                    packet.muc.flatMap((m) => m.dong),
                    false,
                    "tu-vi",
                    [
                      "Lằn ranh đỏ",
                      ...boundaries,
                      "Chủ đề không đề cập",
                      ...avoid,
                    ],
                  ),
                );
              } finally {
                wait(false);
              }
            }}
          >
            Hỏi AI
          </Button>
        </div>
        {consent && reply && <p role="status">{reply}</p>}
      </details>
    </div>
  );
}
