"use client";
import { useState } from "react";
import { calculate } from "@/lib/lbs/compute";
import { example } from "@/lib/types";
import { fromBirth, systems, topics } from "@/lib/lbs/systems";
import { reading } from "@/lib/lbs/readings";
import { ghiNhatKy } from "@/lib/lbs/staff";
import { Button } from "../ui/button";
import { Checkbox } from "../ui/checkbox";
import { FieldError } from "../ui/field-error";
import { useConfirmation } from "./confirmation";

type Report = { title: string; lines: string[] };
function Simulation({ work = false }: { work?: boolean }) {
  const name = work ? "infoHR" : "AILA Chat";
  const [enabled, toggle] = useState(false);
  const [consent, allow] = useState(false);
  const [busy, wait] = useState(false);
  const [reports, set] = useState<Report[]>([]);
  const [error, report] = useState("");
  const { dialog, ask } = useConfirmation();
  async function run() {
    if (!consent || !enabled || busy) return;
    wait(true);
    report("");
    try {
      const result = await calculate(fromBirth(example));
      const house = (title: string) =>
        result.chart?.houses.find((h) => h.title === title);
      if (work) {
        const sections = [
          ["Khí chất", "Mệnh", 6],
          ["Cách làm việc", "Quan Lộc", 0],
          ["Phối hợp với đồng nghiệp", "Nô Bộc", 4],
        ] as const;
        set(
          sections.map(([title, palace, i]) => {
            const h = house(palace);
            return {
              title,
              lines: [h?.reading ?? "Chưa tính", topics[i][2]].filter(
                (line) =>
                  !/bệnh|sức khỏe|tiền|tình duyên|hôn nhân|con cái|đầu tư|tình dục|hợp khắc|điểm số/i.test(
                    line,
                  ),
              ),
            };
          }),
        );
      } else
        set(
          systems.map(([slug, title]) => ({
            title,
            lines:
              slug === "tu-vi"
                ? [house("Mệnh")?.reading ?? "Chưa tính"]
                : reading(result, slug).filter(
                    (line) => !line.startsWith("Âm lịch ·"),
                  ),
          })),
        );
      ghiNhatKy({
        ai: "",
        viec: "Tạo kết quả mẫu " + name,
        loai: "Kết nối",
        nguoi: "Quản trị",
      });
    } catch {
      report("Chưa tạo được kết quả mẫu. Kiểm tra bộ tính trên máy.");
    } finally {
      wait(false);
    }
  }
  return (
    <article>
      {dialog}
      <h3>{name}</h3>
      <p>
        {work
          ? "Dùng để tự soi cách phối hợp trong công việc. Không chấm điểm hay dùng cho quyết định nhân sự."
          : "Tạo thư viện luận giải bằng hồ sơ mẫu trong phiên này."}
      </p>
      <label className="lbs-check">
        <Checkbox
          disabled={busy}
          checked={enabled}
          onCheckedChange={(v) => {
            toggle(v === true);
            allow(false);
          }}
        />
        Bật mô phỏng {name}
      </label>
      {enabled && (
        <>
          <label className="lbs-check">
            <Checkbox
              disabled={busy}
              checked={consent}
              onCheckedChange={(v) => allow(v === true)}
            />
            {work
              ? "Người được xem đồng ý chia sẻ mẫu về công việc"
              : "Đồng ý lưu bản mẫu vào thư viện tạm"}
          </label>
          <Button disabled={!consent || busy} onClick={run}>
            Chạy thử {name}
          </Button>
        </>
      )}
      <FieldError id={name + "-error"} message={error} />
      {reports.map((r) => (
        <details key={r.title}>
          <summary>{r.title}</summary>
          {r.lines.map((line, i) => (
            <p key={i}>{line}</p>
          ))}
        </details>
      ))}
      {!!reports.length && (
        <Button
          onClick={async () => {
            if (
              await ask({
                title: "Xóa kết quả mẫu?",
                description: "Gỡ toàn bộ bản thử " + name + " khỏi phiên này.",
                action: "Xóa",
                destructive: true,
              })
            ) {
              set([]);
              allow(false);
              ghiNhatKy({
                ai: "",
                viec: "Xóa kết quả mẫu " + name,
                loai: "Kết nối",
                nguoi: "Quản trị",
              });
            }
          }}
        >
          Xóa kết quả {name}
        </Button>
      )}
    </article>
  );
}
export function Connections() {
  return (
    <>
      <p>Dữ liệu giả lập chỉ nằm trong màn hình này.</p>
      <a download href="/openapi-tuvi.json">
        Tải hợp đồng OpenAPI 1.0.0
      </a>
      <Simulation />
      <Simulation work />
    </>
  );
}
