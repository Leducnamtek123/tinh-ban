"use client";
import { MobileDock } from "./mobile-dock";
import { useDeviceLock } from "./device-lock";
import {
  LayoutDashboard,
  Users,
  ShieldCheck,
  Bell,
  Settings,
} from "lucide-react";
import { useState } from "react";
import Link from "next/link";
import { z } from "zod";
import {
  MUC_QT,
  CHO_CHUYEN_MON,
  GOI_KY_NANG,
  CACH_DAO_TAO,
  maGia,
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
  CONG_PMP,
  VAI_RACI,
  RACI,
  SO_DO_CONG_TY,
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
  const [before, describe] = useState("");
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
          describe("");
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
      <details>
        <summary>Cách đào tạo</summary>
        {CACH_DAO_TAO.map((text) => (
          <p key={text}>{text}</p>
        ))}
      </details>
      <Textarea
        aria-label="Trước khi học"
        placeholder="Cách trả lời trước đây (tùy chọn)"
        maxLength={600}
        value={before}
        onChange={(e) => describe(e.target.value)}
      />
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
                truoc: before.trim() || undefined,
                sau: text,
              });
              describe("");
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
  const device = useDeviceLock();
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
        description:
          item.ten +
          " · Mã " +
          maGia([item.id, item.ten, item.chiTiet].join("|")) +
          (device.enabled
            ? " · Xác thực bằng thiết bị."
            : " · Xác nhận mô phỏng."),
        action: approve ? "Ký duyệt" : "Từ chối",
      }))
    )
      return;
    if (!(await device.confirmIdentity()))
      return report("Chưa xác thực được trên thiết bị.");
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
      <details>
        <summary>Chợ nhân sự AI và gói kỹ năng</summary>
        <div className="admin-grid">
          {CHO_CHUYEN_MON.map((item) => (
            <Button
              key={item}
              variant="outline"
              onClick={() => {
                pick("thue-ai");
                rename("AI " + item);
                write("Đề xuất vị trí chuyên môn " + item);
              }}
            >
              {item}
            </Button>
          ))}
        </div>
        {GOI_KY_NANG.map((item) => (
          <p key={item.ten}>
            <Button
              variant="outline"
              onClick={() => {
                pick("ky-nang");
                rename(item.ten);
                write(item.cho);
              }}
            >
              {item.ten}
            </Button>{" "}
            · {item.cho}
          </p>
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
              {y.ky?.lyDo} · Mã {y.ky?.ma}
            </p>
          )}
        </article>
      ))}
      <h3>Bài học AI</h3>
      {docBaiHoc().map((b) => (
        <article key={b.id}>
          <h3>{b.ma}</h3>
          {b.truoc && <p>Trước · {b.truoc}</p>}
          <p>Đề xuất · {b.sau}</p>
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
  const [tab, select] = useState<IdMuc | "overview">("overview");
  const { ask, dialog } = useConfirmation();
  const device = useDeviceLock();
  const [member, typeMember] = useState("");
  const [filter, changeFilter] = useState("all");
  const logs = docNhatKy().filter(
    (row) => filter === "all" || (filter === "ai" ? !!row.ai : !row.ai),
  );
  const tabs = [
    "overview",
    "nhan-su",
    "phan-quyen",
    "thong-bao",
    ...MUC_QT.map((m) => m.id).filter(
      (id) => !["nhan-su", "phan-quyen", "thong-bao"].includes(id),
    ),
  ] as const;
  const [config, reload] = useState(docCauHinh);
  const waiting =
    config.yeuCau.filter((y) => y.trangThai === "cho").length +
    docBaiHoc().filter((b) => b.trangThai === "cho").length;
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
  async function mode(value: number) {
    if (value > config.cheDo) {
      if (
        !(await ask({
          title: "Nâng chế độ điều hành?",
          description:
            CHE_DO_CEO[value - 1].mo +
            (device.enabled
              ? " Xác thực bằng thiết bị."
              : " Xác nhận mô phỏng."),
          action: "Nâng chế độ",
        }))
      )
        return;
      if (!(await device.confirmIdentity()))
        return report("Chưa xác thực được trên thiết bị.");
    }
    patch({ cheDo: value }, "Đổi chế độ điều hành");
  }
  return (
    <div className="admin-tools">
      {dialog}
      <MobileDock
        active={tabs.indexOf(tab)}
        items={tabs.map((id, i) => ({
          name:
            ["Tổng quan", "Nhân sự AI", "Phân quyền", "Thông báo"][i] ??
            MUC_QT.find((m) => m.id === id)!.ten,
          icon: [LayoutDashboard, Users, ShieldCheck, Bell][i] ?? Settings,
          select: () => {
            select(id);
            report("");
            window.scrollTo(0, 0);
          },
        }))}
      />
      <p className="admin-banner">Admin cao nhất · Phiên mô phỏng trên máy</p>
      <div className="lookup-filters">
        <FormSelect
          aria-label="Mục quản trị"
          value={tab}
          onValueChange={(v) => {
            select(v as IdMuc);
            report("");
          }}
        >
          <SelectItem value="overview">Tổng quan</SelectItem>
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
      {tab === "overview" && (
        <>
          <div className="admin-counts">
            {[
              [profiles, "Hồ sơ"],
              [docs, "Tài liệu"],
              [staff.length, "Vai trò AI"],
            ].map(([number, label]) => (
              <div key={label}>
                <strong>{number}</strong>
                {label}
              </div>
            ))}
          </div>
          <Button variant="outline" onClick={() => select("duyet")}>
            Việc chờ duyệt · {waiting}
          </Button>
          <div className="admin-grid">
            {MUC_QT.map((m) => (
              <Button variant="outline" key={m.id} onClick={() => select(m.id)}>
                {m.ten}
              </Button>
            ))}
          </div>
          <details>
            <summary>Tổ chức và trách nhiệm</summary>
            {SO_DO_CONG_TY.map((m) => (
              <p key={m.vai}>
                <b>
                  {m.cap} · {m.vai}
                </b>{" "}
                · {m.viec}
              </p>
            ))}
            <h3>Phân công RACI</h3>
            {RACI.map((m) => (
              <details key={m.viec}>
                <summary>{m.viec}</summary>
                {["A", "R", "C", "I"].map((code, i) => (
                  <p key={code}>
                    {
                      ["Chịu trách nhiệm", "Thực hiện", "Tham vấn", "Nhận tin"][
                        i
                      ]
                    }{" "}
                    ·{" "}
                    {VAI_RACI.filter((_, j) => m.o[j] === code).join(", ") ||
                      "—"}
                  </p>
                ))}
              </details>
            ))}
            <h3>Các mốc dự án</h3>
            {CONG_PMP.map((m) => (
              <p key={m.ma}>
                {m.ma} · {m.ten} ·{" "}
                {m.trangThai === "xong"
                  ? "Hoàn tất"
                  : m.trangThai === "dang"
                    ? "Đang làm"
                    : "Chờ"}
              </p>
            ))}
          </details>
        </>
      )}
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
          <details>
            <summary>Hội đồng · {config.hoiDong.length} người</summary>
            {config.hoiDong.map((person, i) => (
              <p key={i}>
                {person}{" "}
                <Button
                  variant="ghost"
                  onClick={() =>
                    patch(
                      { hoiDong: config.hoiDong.filter((_, n) => i !== n) },
                      "Gỡ thành viên hội đồng",
                    )
                  }
                >
                  Gỡ
                </Button>
              </p>
            ))}
            <Input
              value={member}
              aria-label="Thành viên hội đồng"
              placeholder="Tên vai trò mẫu"
              onChange={(e) => typeMember(e.target.value)}
            />
            <Button
              onClick={() => {
                const parsed = z
                  .string()
                  .trim()
                  .min(1)
                  .max(50)
                  .safeParse(member);
                if (
                  !parsed.success ||
                  config.hoiDong.includes(parsed.data) ||
                  config.hoiDong.length >= 9
                )
                  return report(
                    "Nhập vai trò mới dài tối đa 50 ký tự. Hội đồng có tối đa 9 người.",
                  );
                patch(
                  { hoiDong: [...config.hoiDong, parsed.data] },
                  "Thêm thành viên hội đồng",
                );
                typeMember("");
              }}
            >
              Thêm thành viên
            </Button>
          </details>
          <FormSelect
            aria-label="Chế độ điều hành"
            value={config.cheDo}
            onValueChange={(v) => void mode(+v)}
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
          <Link href="/kien-thuc?chung=1">Quản lý thư viện chung</Link>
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
          <FormSelect
            aria-label="Lọc nhật ký"
            value={filter}
            onValueChange={changeFilter}
          >
            <SelectItem value="all">Tất cả</SelectItem>
            <SelectItem value="person">Người</SelectItem>
            <SelectItem value="ai">AI</SelectItem>
          </FormSelect>
          {!logs.length && <p>Chưa có thay đổi.</p>}
          {logs.map((d, i) => (
            <p key={i}>
              {new Date(d.luc).toLocaleString("vi-VN")} · {d.nguoi} · {d.ai}{" "}
              {d.viec}
            </p>
          ))}
        </>
      )}
      {tab === "ket-noi" && <Connections />}
      {tab === "cong-dong" && <Community review />}
    </div>
  );
}
