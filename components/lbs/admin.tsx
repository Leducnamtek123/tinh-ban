"use client";
import { useState } from "react";
import Link from "next/link";
import { z } from "zod";
import {
  MUC_QT,
  BO_MAY,
  CHE_DO_CEO,
  MUC_L,
  QUYEN,
  TEN_MUC,
  VAI_TRO,
  docCauHinh,
  doiCauHinh,
  cheDoToiDa,
  tokenMau,
  choNhanSu,
  guiYeuCau,
  kyYeuCau,
  TEN_YEU_CAU,
  type IdMuc,
  type BoMay,
  type CauHinhQt,
  type YeuCau,
} from "@/lib/lbs/management";
import {
  docNhatKy,
  docBaiHoc,
  duyetBaiHoc,
  deXuatBaiHoc,
  docTrangThai,
  doiTrangThai,
  danhSachAi,
} from "@/lib/lbs/staff";
import { Community } from "./community";
import { Connections } from "./connections";
import { Button } from "../ui/button";
import { Checkbox } from "../ui/checkbox";
import { FormSelect } from "../ui/form-select";
import { SelectItem } from "../ui/select";
import { Input } from "../ui/input";
import { FieldError } from "../ui/field-error";
import { Textarea } from "../ui/textarea";
import { QuickInput } from "./bay-cach-nhap";
import { useConfirmation } from "./confirmation";

const actor = "Quản trị demo";
const staff = danhSachAi();
const requestSchema = z.object({
  ten: z.string().trim().min(1).max(80),
  chiTiet: z.string().trim().max(400),
});
type Action = (fn: () => void) => void;
function Staff({ run }: { run: Action }) {
  const [id, select] = useState(staff[0].ma);
  const [text, write] = useState("");
  const [notice, set] = useState("");
  const person = staff.find((item) => item.ma === id)!;
  const state = docTrangThai()[id];
  const seats = choNhanSu();
  return (
    <>
      <p>
        Đang dùng {seats.dung} trong {seats.tong} vị trí mẫu.
      </p>
      <FormSelect
        aria-label="Nhân sự"
        value={id}
        onValueChange={(v) => {
          select(v);
          write("");
          set("");
        }}
      >
        {staff.map((a) => (
          <SelectItem value={a.ma} key={a.ma}>
            {a.ten}
          </SelectItem>
        ))}
      </FormSelect>
      <p>
        {person.chuyenMon} · {person.viec}
      </p>
      <p>
        {state.thich} lượt hữu ích · {state.baoLoi} báo lỗi
      </p>
      <label className="lbs-check">
        <Checkbox
          checked={state.dung}
          onCheckedChange={(v) =>
            run(() =>
              doiTrangThai(
                id,
                { dung: v === true },
                actor,
                v ? "Tạm dừng" : "Hoạt động lại",
              ),
            )
          }
        />
        Tạm dừng vai trò này
      </label>
      <label className="lbs-check">
        <Checkbox
          checked={state.cheDo === "can-duyet"}
          onCheckedChange={(v) =>
            run(() =>
              doiTrangThai(
                id,
                { cheDo: v ? "can-duyet" : "tu-dong" },
                actor,
                "Đổi chế độ duyệt",
              ),
            )
          }
        />
        Cần người duyệt
      </label>
      <Textarea
        aria-label="Bài học đề xuất"
        placeholder="Bài học đề xuất"
        value={text}
        onChange={(e) => write(e.target.value)}
      />
      <div className="lbs-row">
        <QuickInput onText={write} />
        <Button
          disabled={!text.trim() || text.length > 600}
          onClick={() =>
            run(() => {
              const item = deXuatBaiHoc({
                ma: id,
                nguon: "quan-tri",
                sau: text,
              });
              set(item?.lyDo || "Đã gửi sang mục Duyệt.");
              write("");
            })
          }
        >
          Gửi bài học
        </Button>
      </div>
      <p role="status">{text.length > 600 ? "Giới hạn 600 ký tự." : notice}</p>
    </>
  );
}
function Approvals({ config, run }: { config: CauHinhQt; run: Action }) {
  const { ask, dialog } = useConfirmation();
  const [kind, pick] = useState<YeuCau["loai"]>("ky-nang");
  const [name, rename] = useState("");
  const [description, write] = useState("");
  const [reason, explain] = useState<Record<string, string>>({});
  const [error, report] = useState("");
  async function sign(item: YeuCau, approve: boolean) {
    const why = reason[item.id]?.trim() || "";
    if (!approve && !why) return report("Điền lý do từ chối cho yêu cầu này.");
    if (
      !(await ask({
        title: approve ? "Ký duyệt yêu cầu mẫu?" : "Từ chối yêu cầu?",
        description: item.ten,
        action: approve ? "Ký duyệt" : "Từ chối",
      }))
    )
      return;
    run(() =>
      report(kyYeuCau(item.id, approve, actor, "admin", why).loi ?? ""),
    );
  }
  return (
    <>
      {dialog}
      <details>
        <summary>Việc luôn cần người duyệt</summary>
        {config.luonDuyet.map((t) => (
          <p key={t}>{t}</p>
        ))}
      </details>
      <h3>Tạo yêu cầu</h3>
      <FormSelect
        aria-label="Loại yêu cầu"
        value={kind}
        onValueChange={(v) => pick(v as typeof kind)}
      >
        {Object.entries(TEN_YEU_CAU).map(([id, name]) => (
          <SelectItem key={id} value={id}>
            {name}
          </SelectItem>
        ))}
      </FormSelect>
      <Input
        aria-label="Tên yêu cầu"
        placeholder="Tên yêu cầu"
        value={name}
        onChange={(e) => rename(e.target.value)}
      />
      <Textarea
        aria-label="Chi tiết yêu cầu"
        placeholder="Chi tiết yêu cầu mẫu"
        value={description}
        onChange={(e) => write(e.target.value)}
      />
      <div className="lbs-row">
        <QuickInput onText={write} />
        <Button
          onClick={() => {
            const parsed = requestSchema.safeParse({
              ten: name,
              chiTiet: description,
            });
            if (!parsed.success)
              return report(
                "Nhập tên từ 1 đến 80 ký tự và chi tiết tối đa 400 ký tự.",
              );
            run(() => {
              guiYeuCau(
                {
                  ...parsed.data,
                  loai: kind,
                  muc: kind === "ky-nang" ? "L2" : "L3",
                },
                actor,
              );
              rename("");
              write("");
              report("");
            });
          }}
        >
          Gửi duyệt
        </Button>
      </div>
      <FieldError id="approval-error" message={error} />
      {config.yeuCau.map((y) => (
        <article key={y.id}>
          <h3>{y.ten}</h3>
          <p>
            {TEN_YEU_CAU[y.loai]} · {y.muc} · {y.chiTiet}
          </p>
          {y.trangThai === "cho" ? (
            <>
              <Input
                aria-label="Lý do từ chối"
                placeholder="Lý do nếu từ chối"
                value={reason[y.id] || ""}
                onChange={(e) => explain({ ...reason, [y.id]: e.target.value })}
              />
              <div className="lbs-row">
                <Button onClick={() => sign(y, true)}>Ký duyệt</Button>
                <Button onClick={() => sign(y, false)}>Từ chối</Button>
              </div>
            </>
          ) : (
            <p>
              {y.trangThai === "duyet" ? "Đã duyệt" : "Từ chối"} · {y.ky?.nguoi}{" "}
              {y.ky?.lyDo}
            </p>
          )}
        </article>
      ))}
      <h3>Bài học AI</h3>
      {docBaiHoc().map((b) => (
        <article key={b.id}>
          <p>
            {b.ma} · {b.sau}
          </p>
          {b.trangThai === "cho" ? (
            <div className="lbs-row">
              {[true, false].map((v) => (
                <Button
                  key={String(v)}
                  onClick={() => run(() => duyetBaiHoc(b.id, v, actor))}
                >
                  {v ? "Duyệt bài học" : "Từ chối"}
                </Button>
              ))}
            </div>
          ) : (
            <p>
              {b.lyDo || (b.trangThai === "duyet" ? "Đã duyệt" : "Đã từ chối")}
            </p>
          )}
        </article>
      ))}
      {!docBaiHoc().length && <p>Chưa có đề xuất.</p>}
    </>
  );
}
export function Admin({ profiles, docs }: { profiles: number; docs: number }) {
  const [tab, select] = useState<IdMuc>("bo-may");
  const [config, reload] = useState(docCauHinh);
  const [limit, write] = useState(String(config.hanMucToken));
  const [error, report] = useState("");
  const maximum = cheDoToiDa(
    config.boMay,
    config.ceoLaAi,
    !!config.hoiDong.length,
  );
  const tokens = tokenMau();
  const used = tokens.reduce((sum, t) => sum + t.so, 0);
  const percent = Math.floor((100 * used) / config.hanMucToken);
  const run: Action = (fn) => {
    try {
      report("");
      fn();
    } catch {
      report("Chưa lưu được thay đổi. Kiểm tra bộ nhớ trình duyệt.");
    } finally {
      reload(docCauHinh());
    }
  };
  function patch(update: Partial<CauHinhQt>, label: string) {
    run(() => doiCauHinh(update, actor, label));
  }
  return (
    <div className="admin-tools">
      <div className="lookup-filters">
        <FormSelect
          aria-label="Mục quản trị"
          value={tab}
          onValueChange={(v) => {
            select(v as IdMuc);
            report("");
          }}
        >
          {MUC_QT.map((t) => (
            <SelectItem key={t.id} value={t.id}>
              {t.ten}
            </SelectItem>
          ))}
        </FormSelect>
        <Button
          className="primary"
          onClick={() =>
            patch(
              { dungAi: !config.dungAi },
              config.dungAi ? "Bật lại AI" : "Dừng tất cả AI",
            )
          }
        >
          {config.dungAi ? "Bật lại AI" : "Dừng tất cả AI"}
        </Button>
      </div>
      {config.dungAi && (
        <p role="status">AI đã tạm dừng. Trợ lý dùng dữ liệu trên máy.</p>
      )}
      <FieldError id="admin-error" message={error} />
      {tab === "bo-may" && (
        <>
          <h3>Bộ máy</h3>
          <FormSelect
            aria-label="Bộ máy"
            value={config.boMay}
            onValueChange={(v) => patch({ boMay: v as BoMay }, "Đổi bộ máy")}
          >
            {BO_MAY.map((m) => (
              <SelectItem value={m.id} key={m.id}>
                {m.ten}
              </SelectItem>
            ))}
          </FormSelect>
          <label className="lbs-check">
            <Checkbox
              checked={config.ceoLaAi}
              disabled={config.boMay !== "ai-nguoi"}
              onCheckedChange={(v) =>
                patch({ ceoLaAi: v === true }, "Đổi vai trò CEO")
              }
            />
            AI điều hành
          </label>
          <p>Hội đồng · {config.hoiDong.join(", ")}</p>
          <FormSelect
            aria-label="Chế độ điều hành"
            value={config.cheDo}
            onValueChange={(v) => patch({ cheDo: +v }, "Đổi chế độ điều hành")}
          >
            {CHE_DO_CEO.map((m) => (
              <SelectItem
                key={m.so}
                value={String(m.so)}
                disabled={m.so > maximum}
              >
                {m.ten}
              </SelectItem>
            ))}
          </FormSelect>
          <p>{CHE_DO_CEO[config.cheDo - 1].mo}</p>
          <details>
            <summary>Sơ đồ đội ngũ</summary>
            {staff.map((a) => (
              <p key={a.ma}>
                {a.ten} ·{" "}
                {staff.find((p) => p.ma === a.quanLy)?.ten || "Chủ dự án"}
              </p>
            ))}
          </details>
        </>
      )}
      {tab === "nhan-su" && <Staff run={run} />}
      {tab === "phan-quyen" && (
        <>
          {VAI_TRO.map((role) => (
            <details key={role.id}>
              <summary>{role.ten}</summary>
              {QUYEN.map((q) => (
                <p key={q.ten}>
                  {q.ten} · {TEN_MUC[q.o[role.id]]}
                </p>
              ))}
            </details>
          ))}
          {MUC_L.map((l) => (
            <p key={l.l}>
              {l.l} · {l.viec} · {l.ai}
            </p>
          ))}
        </>
      )}
      {tab === "duyet" && <Approvals run={run} config={config} />}
      {tab === "thong-bao" && (
        <>
          {(
            [
              ["nhacLe", "Nhắc ngày lễ"],
              ["nhacNamMoi", "Nhắc năm mới"],
              ["nhacChoDuyet", "Nhắc khi chờ duyệt"],
            ] as const
          ).map(([key, label]) => (
            <label className="lbs-check" key={key}>
              <Checkbox
                checked={config[key]}
                onCheckedChange={(v) => patch({ [key]: v === true }, label)}
              />
              {label}
            </label>
          ))}
          <p>Giờ yên tĩnh · {config.khongLamPhien}</p>
        </>
      )}
      {tab === "du-lieu" && (
        <>
          <p>
            {profiles} hồ sơ · {docs} tài liệu trên máy
          </p>
          <Link href="/kien-thuc">Quản lý thư viện chung</Link>
        </>
      )}
      {tab === "bao-mat" && (
        <>
          <p>
            Trong phiên demo, quản trị chỉ xem số lượng hồ sơ. Cài khóa thiết bị
            ở Tài khoản.
          </p>
          <Link href="/tai-khoan">Khóa thiết bị</Link>
        </>
      )}
      {tab === "giao-dien" && (
        <Link href="/ca-nhan-hoa">Cá nhân hóa trên máy</Link>
      )}
      {tab === "chi-phi" && (
        <>
          <p>
            {used.toLocaleString("vi-VN")} token mẫu · {percent}% hạn mức{" "}
            {percent >= 95
              ? "· Sắp hết"
              : percent >= 80
                ? "· Sắp chạm hạn mức"
                : ""}
          </p>
          <label>
            Hạn mức tháng
            <Input
              value={limit}
              inputMode="numeric"
              onChange={(e) => write(e.target.value)}
            />
          </label>
          <Button
            onClick={() => {
              if (
                !z
                  .string()
                  .regex(/^[1-9]\d{0,11}$/)
                  .safeParse(limit).success
              )
                return report("Nhập số nguyên dương tối đa 12 chữ số.");
              patch({ hanMucToken: +limit }, "Đổi hạn mức");
            }}
          >
            Lưu hạn mức
          </Button>
          {tokens.map((t) => (
            <p key={t.ma}>
              {t.ten} · {t.so.toLocaleString("vi-VN")}
            </p>
          ))}
        </>
      )}
      {tab === "nhat-ky" && (
        <>
          {!docNhatKy().length && <p>Chưa có thay đổi.</p>}
          {docNhatKy().map((d, i) => (
            <p key={i}>
              {new Date(d.luc).toLocaleString("vi-VN")} · {d.nguoi} · {d.viec}
            </p>
          ))}
        </>
      )}
      {tab === "ket-noi" && <Connections />}
      {tab === "cong-dong" && <Community review />}
    </div>
  );
}
