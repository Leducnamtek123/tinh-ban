"use client";
import { useAccount } from "../account/google-login";
import { useState } from "react";
import {
  preferences,
  preferenceSchema,
  preferenceKey,
  type Preferences,
} from "@/lib/lbs/preferences";
import { Options } from "./birth";
import { Button } from "../ui/button";
import { Checkbox } from "../ui/checkbox";
import { FormSelect } from "../ui/form-select";
import { SelectItem } from "../ui/select";
import { Input } from "../ui/input";
import { FieldError } from "../ui/field-error";

const controls = [
  ["font", "Cỡ chữ", { vua: "Vừa", lon: "Lớn", "rat-lon": "Rất lớn" }],
  ["dock", "Thanh dưới", { luon: "Luôn hiện", "tu-an": "Tự ẩn", an: "Ẩn" }],
  [
    "first",
    "Mở lá số tại",
    { "la-so": "Lá số", "menh-thu": "Mệnh thư", "dai-van": "Đại vận" },
  ],
  [
    "length",
    "Câu trả lời của trợ lý",
    { ngan: "Ngắn", vua: "Vừa", "chi-tiet": "Chi tiết" },
  ],
] as const;
export function Personalization({
  apply,
}: {
  apply: (value: Preferences) => void;
}) {
  const { user } = useAccount();
  const [data, set] = useState(() => preferences(user?.subject));
  const [error, report] = useState("");
  const [saved, done] = useState(false);
  function update(value: Partial<Preferences>) {
    done(false);
    set({ ...data, ...value });
  }
  return (
    <section className="lbs-card">
      <h1>Cá nhân hóa</h1>
      <form
        className="lbs-preferences"
        noValidate
        onSubmit={(event) => {
          event.preventDefault();
          try {
            const value = preferenceSchema.parse(data);
            localStorage.setItem(
              preferenceKey(user?.subject),
              JSON.stringify(value),
            );
            apply(value);
            report("");
            done(true);
          } catch {
            report("Chưa lưu được tùy chọn trên máy.");
          }
        }}
      >
        <label>
          Tên hiển thị trong cộng đồng
          <Input
            value={data.display}
            maxLength={60}
            onChange={(e) => update({ display: e.target.value })}
          />
        </label>
        <div className="lbs-fields">
          {controls.map(([key, label, items]) => (
            <label key={key}>
              {label}
              <FormSelect
                aria-label={label}
                value={data[key]}
                onValueChange={(value) => update({ [key]: value })}
              >
                {Object.entries(items).map(([id, text]) => (
                  <SelectItem key={id} value={id}>
                    {text}
                  </SelectItem>
                ))}
              </FormSelect>
            </label>
          ))}
          <Options settings={data.calc} change={(calc) => update({ calc })} />
        </div>
        <label className="lbs-check">
          <Checkbox
            checked={data.hidden}
            onCheckedChange={(v) => update({ hidden: v === true })}
          />
          Ẩn tên và ngày sinh khi mở
        </label>
        <div className="lbs-row lbs-actions">
          {saved && <p role="status">Đã lưu trên máy này.</p>}
          <Button className="primary" type="submit">
            Lưu tùy chọn
          </Button>
        </div>
        <FieldError id="settings-error" message={error} />
      </form>
    </section>
  );
}
