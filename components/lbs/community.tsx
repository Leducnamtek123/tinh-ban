"use client";
import { useAccount } from "../account/google-login";
import { useState } from "react";
import { z } from "zod";
import {
  ROOM_MAU,
  LOAI_TAI_TRO,
  kiemBai,
  kiemChienDich,
  type LoaiTaiTro,
} from "@/lib/lbs/community";
import { preferences } from "@/lib/lbs/preferences";
import { Input } from "../ui/input";
import { Textarea } from "../ui/textarea";
import { Button } from "../ui/button";
import { Checkbox } from "../ui/checkbox";
import { FieldError } from "../ui/field-error";
import { FormSelect } from "../ui/form-select";
import { SelectItem } from "../ui/select";
import { QuickInput } from "./bay-cach-nhap";
import { useConfirmation } from "./confirmation";

const storageKey = "tinh-ban:community-demo:v1";
const posts = z
  .array(
    z.object({
      id: z.string(),
      room: z.string(),
      author: z.string().max(60),
      text: z.string().max(500),
      type: z.string(),
      budget: z.number().nonnegative(),
      pending: z.boolean(),
    }),
  )
  .max(200);
type Posts = z.infer<typeof posts>;
function read(): Posts {
  return posts.parse(JSON.parse(localStorage.getItem(storageKey) ?? "[]"));
}
export function Community({ review = false }: { review?: boolean }) {
  const { user } = useAccount();
  const { ask, dialog } = useConfirmation();
  const [items, update] = useState(() => {
    try {
      return read();
    } catch {
      return [];
    }
  });
  const [room, choose] = useState("feed");
  const [kind, select] = useState<LoaiTaiTro>("tai-tro");
  const [budget, setBudget] = useState("");
  const [text, write] = useState("");
  const [consent, permit] = useState(false);
  const [anonymous, hide] = useState(true);
  const [error, report] = useState("");
  const campaign = room === "sponsor";
  const visible = items.filter((post) =>
    review
      ? post.type
      : post.room === room || (room === "feed" && post.type && !post.pending),
  );
  function save(next: Posts) {
    try {
      if (JSON.stringify(read()) !== JSON.stringify(items)) {
        report("Bảng tin đã thay đổi. Hãy tải lại trang.");
        return;
      }
      localStorage.setItem(storageKey, JSON.stringify(posts.parse(next)));
      update(next);
      report("");
      permit(false);
      write("");
      setBudget("");
    } catch {
      report("Chưa lưu được. Kiểm tra bộ nhớ và giới hạn 200 mục.");
    }
  }
  function submit() {
    const check = kiemBai(text, consent);
    if (!check.duoc) return report(check.lyDo[0]);
    const author = anonymous
      ? "Ẩn danh"
      : preferences(user?.subject).display || "Thành viên";
    const identity = kiemBai(author, true);
    if (!identity.duoc)
      return report(
        "Tên hiển thị không hợp lệ. Chọn ẩn danh hoặc sửa tên trong Cá nhân hóa.",
      );
    const amount = campaign ? Number(budget) : 0;
    if (campaign && !/^\d{1,12}$/.test(budget))
      return report("Nhập ngân sách mẫu bằng số nguyên, tối đa 12 chữ số.");
    const decision = kiemChienDich({
      ten: text,
      loai: kind,
      nganSach: amount,
      nham: campaign ? [text] : [],
    });
    if (!decision.duoc) return report(decision.lyDo[0]);
    save([
      {
        id: crypto.randomUUID(),
        room,
        author,
        text: text.trim(),
        type: campaign ? LOAI_TAI_TRO.find((t) => t.id === kind)!.ten : "",
        budget: amount,
        pending: campaign && (decision.canDuyet || kind === "donate"),
      },
      ...items,
    ]);
  }
  return (
    <section className={review ? "" : "lbs-card"}>
      {dialog}
      {!review && (
        <>
          <h1>Cộng đồng</h1>
          <p>
            Bản demo trên máy này. Tin nhắn và ngân sách mẫu chỉ hiện trong
            trình duyệt.
          </p>
          <FormSelect
            aria-label="Kênh cộng đồng"
            value={room}
            onValueChange={(v) => {
              choose(v);
              write("");
              report("");
              permit(false);
              hide(true);
            }}
          >
            <SelectItem value="feed">Bảng tin</SelectItem>
            {ROOM_MAU.map((item) => (
              <SelectItem value={item.id} key={item.id}>
                Room · {item.ten}
              </SelectItem>
            ))}
            <SelectItem value="sponsor">Tài trợ và quảng cáo</SelectItem>
          </FormSelect>
          <p>{ROOM_MAU.find((item) => item.id === room)?.mucDich}</p>
          {campaign && (
            <div className="lookup-filters">
              <FormSelect
                aria-label="Loại chiến dịch"
                value={kind}
                onValueChange={(v) => select(v as LoaiTaiTro)}
              >
                {LOAI_TAI_TRO.map((item) => (
                  <SelectItem key={item.id} value={item.id}>
                    {item.ten}
                  </SelectItem>
                ))}
              </FormSelect>
              <Input
                inputMode="numeric"
                aria-label="Ngân sách mẫu"
                placeholder="Ngân sách mẫu (đ)"
                value={budget}
                onChange={(e) => setBudget(e.target.value)}
              />
            </div>
          )}
          <Textarea
            aria-label="Nội dung"
            value={text}
            placeholder={
              campaign
                ? "Tên và nội dung chiến dịch"
                : "Chia sẻ cách bạn đọc lá số…"
            }
            onChange={(e) => {
              write(e.target.value);
              report("");
            }}
          />
          <label className="lbs-check">
            <Checkbox
              checked={anonymous}
              onCheckedChange={(v) => hide(v === true)}
            />
            Ẩn tên
          </label>
          <label className="lbs-check">
            <Checkbox
              checked={consent}
              onCheckedChange={(v) => permit(v === true)}
            />
            Tôi đồng ý đăng nội dung này
          </label>
          <div className="lbs-row">
            <QuickInput onText={write} />
            <Button className="primary" onClick={submit}>
              {campaign ? "Tạo chiến dịch" : "Đăng bài"}
            </Button>
          </div>
        </>
      )}
      <FieldError id="community-error" message={error} />
      {!visible.length && (
        <p>{review ? "Chưa có chiến dịch." : "Chưa có bài đăng."}</p>
      )}
      {visible.map((post) => (
        <article key={post.id}>
          <h3>{post.type ? "Tài trợ · " + post.type : post.author}</h3>
          <p>{post.text}</p>
          {post.type && (
            <small>
              {post.budget.toLocaleString("vi-VN")} đ mẫu ·{" "}
              {post.pending ? "Chờ duyệt" : "Đã hiển thị"}
            </small>
          )}
          <div className="lbs-row">
            {review && post.pending && (
              <Button
                onClick={async () => {
                  if (
                    await ask({
                      title: "Duyệt chiến dịch?",
                      description:
                        "Bài có nhãn tài trợ sẽ hiện trên bảng tin demo.",
                      action: "Duyệt",
                    })
                  )
                    save(
                      items.map((p) =>
                        p === post ? { ...p, pending: false } : p,
                      ),
                    );
                }}
              >
                Duyệt
              </Button>
            )}
            <Button
              onClick={async () => {
                if (
                  await ask({
                    title: "Xóa mục này?",
                    description: "Nội dung sẽ bị xóa khỏi bản demo trên máy.",
                    action: "Xóa",
                    destructive: true,
                  })
                )
                  save(items.filter((p) => p !== post));
              }}
            >
              Xóa
            </Button>
          </div>
        </article>
      ))}
    </section>
  );
}
