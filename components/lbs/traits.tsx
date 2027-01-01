"use client";
import { ReadingBook } from "./book";
import { FormSelect } from "../ui/form-select";
import { SelectItem } from "../ui/select";
import { ScanFace, Hand, Fingerprint, Signature } from "lucide-react";
import { useState, useRef } from "react";
import { fields, moleRegion, moleSubjects } from "@/lib/lbs/trait-fields";
import { Checkbox } from "../ui/checkbox";
import { TraitGuide } from "./trait-guide";
import { handwriting } from "@/lib/lbs/handwriting";
import { traits } from "@/lib/lbs/systems";
import { QuickInput } from "./bay-cach-nhap";
import { Dialog, DialogContent, DialogTitle } from "../ui/dialog";
const choices = [
  ["Tròn", "Trái xoan", "Vuông", "Dài"],
  ["Lòng rộng", "Lòng dài", "Ngón dài", "Ngón ngắn"],
  ["Xoáy", "Móc", "Cung"],
  ["Nghiêng trái", "Thẳng", "Nghiêng phải"],
];
const meanings = [
  ["sự hòa nhã", "sự linh hoạt", "tính nguyên tắc", "sự chuyên chú"],
  ["sự cởi mở", "sự tỉ mỉ", "sự kiên nhẫn", "sự nhanh nhẹn"],
  ["sự độc lập", "khả năng thích nghi", "tính thực tế"],
  ["sự kín đáo", "tính điềm tĩnh", "sự chủ động"],
];
const fingers = ["cái", "trỏ", "giữa", "áp út", "út"];
const slots = [
  ["Mặt thẳng", "Mặt nghiêng"],
  ["Tay trái", "Tay phải"],
  ["trái", "phải"].flatMap((side) =>
    fingers.map((f) => "Ngón " + f + " " + side),
  ),
  ["Trang viết", "Chữ ký"],
];
type Fields = Record<string, string>;
export function Traits({
  index,
  change,
  initial,
  save,
}: {
  index: number;
  change: (n: number) => void;
  initial: Fields;
  save: (v: Fields) => void;
}) {
  const [changes, set] = useState<Fields>({});
  const data = { ...initial, ...changes };
  const [images, store] = useState<Fields>({});
  const [active, open] = useState("");
  const [paths, draw] = useState<Fields>({});
  const area = useRef<SVGSVGElement>(null);
  const extra = fields.filter((field) => field.section === index);
  const regions =
    index === 0
      ? Object.keys(moleSubjects).filter((name) => data["Nốt ruồi · " + name])
      : [];
  const [dots, mark] = useState<string[]>([]);
  const readings = extra.flatMap((field) => {
    const item = field.choices.find(([label]) => label === data[field.key]);
    return item ? [field.label + " · " + item[0] + ". " + item[1]] : [];
  });
  function finish() {
    if (active === "Mặt thẳng" && dots.length) {
      set((prev) => ({
        ...prev,
        ...Object.fromEntries(dots.map((name) => ["Nốt ruồi · " + name, name])),
      }));
      mark([]);
    }
    if (index === 3 && paths[active] && area.current) {
      const { width, height } = area.current.getBoundingClientRect();
      const result = handwriting(paths[active], width / height);
      if (result)
        set((values) => ({
          ...values,
          [active]: result.tilt,
          [active + " · Dòng"]: result.line,
          [active + " · Cỡ"]: result.size,
        }));
    }
    open("");
  }
  const drawing = useRef(false);
  const Illustration = [ScanFace, Hand, Fingerprint, Signature][index];
  function update(key: string, value: string) {
    set((old) => ({ ...old, [key]: value }));
  }
  return (
    <section className="lbs-card">
      <h1>Tự soi bẩm sinh</h1>
      <FormSelect
        aria-label="Phần tự soi"
        value={index}
        onValueChange={(value) => change(+value)}
      >
        {traits.map((v, i) => (
          <SelectItem key={v} value={String(i)}>
            {v}
          </SelectItem>
        ))}
      </FormSelect>
      <p>
        {
          [
            "Chụp thẳng hoặc nghiêng, đủ sáng. Chạm khung để chấm nốt ruồi.",
            "Mở lòng bàn tay dưới ánh sáng đều. Chạm khung để tô theo đường chỉ tay.",
            "Chụp gần đầu ngón tay, lấy nét ở giữa vân.",
            "Chạm khung để viết một dòng hoặc ký. Máy ước tính độ nghiêng, hướng dòng và cỡ nét theo khung. Bạn có thể chỉnh lại.",
          ][index]
        }{" "}
        Ảnh và nét vẽ chỉ ở trang này.
      </p>
      <div className="lbs-traits">
        {slots[index].map((key) => {
          const selected = choices[index].indexOf(data[key]);
          return (
            <section key={key}>
              <h3>{key}</h3>
              <button className="lbs-photo" onClick={() => open(key)}>
                {images[key] ? (
                  <img src={images[key]} alt={key} />
                ) : (
                  <>
                    <Illustration size={54} strokeWidth={1.2} />
                    Phóng to · Vẽ
                  </>
                )}
              </button>
              <QuickInput
                label={"Thêm ảnh"}
                purpose="trait"
                codes={choices[index]}
                onText={(v) => update(key, choices[index].includes(v) ? v : "")}
                onPhoto={(v) => {
                  store((old) => ({ ...old, [key]: v }));
                  draw((old) => ({ ...old, [key]: "" }));
                }}
              />
              <FormSelect
                aria-label={key}
                value={data[key] || "unset"}
                onValueChange={(value) =>
                  update(key, value === "unset" ? "" : value)
                }
              >
                <SelectItem value="unset">Chưa chọn</SelectItem>
                {choices[index].map((v) => (
                  <SelectItem key={v} value={v}>
                    {v}
                  </SelectItem>
                ))}
              </FormSelect>
              {index === 3 &&
                Object.entries({
                  Dòng: ["Đi lên", "Đi ngang", "Đi xuống"],
                  Cỡ: ["Nhỏ", "Vừa", "Lớn"],
                }).map(([label, options]) => {
                  const id = key + " · " + label;
                  return (
                    <FormSelect
                      key={id}
                      aria-label={id}
                      value={data[id] || "unset"}
                      onValueChange={(value) =>
                        update(id, value === "unset" ? "" : value)
                      }
                    >
                      <SelectItem value="unset">{label} chưa tính</SelectItem>
                      {options.map((option) => (
                        <SelectItem key={option} value={option}>
                          {option}
                        </SelectItem>
                      ))}
                    </FormSelect>
                  );
                })}
              {selected >= 0 && (
                <p>
                  Sách tướng xưa cho rằng đặc điểm này gợi{" "}
                  {meanings[index][selected]}. Bạn thấy điều đó đúng khi nào?
                </p>
              )}
            </section>
          );
        })}
      </div>
      {extra.length > 0 && (
        <details key={index}>
          <summary>Đặc điểm chi tiết · {readings.length} đã chọn</summary>
          <p>
            Chọn những gì bạn quan sát được. Các cách đọc theo sách tướng xưa
            chỉ để tự soi.
          </p>
          <div className="trait-fields">
            {extra.map(({ key, label, choices }) => {
              const selected = choices.find(([name]) => name === data[key]);
              return (
                <div key={key}>
                  <label>
                    {label}
                    <FormSelect
                      aria-label={label}
                      value={selected?.[0] || "unset"}
                      onValueChange={(v) => update(key, v === "unset" ? "" : v)}
                    >
                      <SelectItem value="unset">Chưa chọn</SelectItem>
                      {choices.map(([name]) => (
                        <SelectItem key={name} value={name}>
                          {name}
                        </SelectItem>
                      ))}
                    </FormSelect>
                  </label>
                  {selected && <p>{selected[1]}</p>}
                </div>
              );
            })}
          </div>
        </details>
      )}
      {index === 0 && (
        <details>
          <summary>Vị trí nốt ruồi · {regions.length} vùng</summary>
          <p>
            Chấm trên khung mặt thẳng hoặc chọn vùng bên dưới. Khi lưu, ứng dụng
            chỉ ghi tên vùng.
          </p>
          <div className="trait-fields">
            {Object.entries(moleSubjects).map(([name, subject]) => (
              <div key={name}>
                <label className="lbs-check">
                  <Checkbox
                    checked={regions.includes(name)}
                    onCheckedChange={(checked) =>
                      update("Nốt ruồi · " + name, checked ? name : "")
                    }
                  />
                  {name}
                </label>
                {regions.includes(name) && (
                  <p>Sách tướng xưa cho rằng vùng này gợi chủ đề {subject}.</p>
                )}
              </div>
            ))}
          </div>
        </details>
      )}
      <div className="trait-actions">
        <QuickInput
          label="Mô tả"
          initial={data[traits[index]]}
          onText={(v) => update(traits[index], v.slice(0, 1000))}
        />

        <button className="primary" onClick={() => save(data)}>
          Lưu lựa chọn<span> bằng chữ</span>
        </button>
        <ReadingBook
          title={traits[index]}
          lines={[
            ...slots[index].map((key) => {
              const selected = choices[index].indexOf(data[key]);
              return (
                key +
                " · " +
                (selected < 0
                  ? "Chưa chọn"
                  : data[key] +
                    ". Sách tướng xưa cho rằng đặc điểm này gợi " +
                    meanings[index][selected] +
                    ".")
              );
            }),
            ...readings,
            ...regions.map(
              (name) =>
                "Nốt ruồi · " +
                name +
                ". Sách tướng xưa cho rằng vùng này gợi chủ đề " +
                moleSubjects[name] +
                ".",
            ),
          ]}
        />
      </div>
      {data[traits[index]] && <p>{data[traits[index]]}</p>}
      <Dialog
        open={!!active}
        onOpenChange={(v) => {
          if (!v) finish();
        }}
      >
        <DialogContent
          className="lbs-popup lbs-drawing"
          aria-describedby={undefined}
        >
          <DialogTitle>{active}</DialogTitle>
          <svg
            ref={area}
            aria-label="Vùng vẽ"
            style={{
              touchAction: "none",
              width: "100%",
              height: "100%",
              backgroundImage: images[active]
                ? "url(" + images[active] + ")"
                : undefined,
              backgroundSize: "contain",
              backgroundPosition: "center",
              backgroundRepeat: "no-repeat",
              backgroundColor: "#f9f6ef",
            }}
            viewBox="0 0 100 100"
            preserveAspectRatio="none"
            onPointerDown={(e) => {
              const svg = e.currentTarget;
              svg.setPointerCapture(e.pointerId);
              drawing.current = index !== 0;
              const rect = svg.getBoundingClientRect();
              const point =
                ((e.clientX - rect.left) * 100) / rect.width +
                " " +
                ((e.clientY - rect.top) * 100) / rect.height;
              if (active === "Mặt thẳng") {
                const [x, y] = point.split(" ").map(Number);
                mark((previous) => [
                  ...new Set([...previous, moleRegion(x, y)]),
                ]);
              }
              draw((old) => ({
                ...old,
                [active]: (old[active] || "") + " M" + point + " l0.01 0",
              }));
            }}
            onPointerMove={(e) => {
              if (
                !drawing.current ||
                !e.currentTarget.hasPointerCapture(e.pointerId)
              )
                return;
              const rect = e.currentTarget.getBoundingClientRect();
              const point =
                ((e.clientX - rect.left) * 100) / rect.width +
                " " +
                ((e.clientY - rect.top) * 100) / rect.height;
              draw((old) => ({ ...old, [active]: old[active] + " L" + point }));
            }}
            onLostPointerCapture={() => (drawing.current = false)}
          >
            <TraitGuide
              index={index}
              shape={data[active]}
              active={active}
              photo={!!images[active]}
            />
            <path
              d={paths[active] || ""}
              fill="none"
              stroke="#a4462f"
              strokeWidth={index === 0 ? 1.8 : 0.65}
              strokeLinecap="round"
            />
          </svg>
          <div className="lbs-row">
            {dots.length > 0 && <small>{dots.join(", ")}</small>}
            <button
              onClick={() => {
                mark([]);
                draw({ ...paths, [active]: "" });
              }}
            >
              Xóa nét
            </button>
            <button onClick={finish}>Xong</button>
          </div>
        </DialogContent>
      </Dialog>
    </section>
  );
}
