"use client";
import { useState, useRef } from "react";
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
  const [data, set] = useState(initial);
  const [images, store] = useState<Fields>({});
  const [active, open] = useState("");
  const [paths, draw] = useState<Fields>({});
  const drawing = useRef(false);
  function update(key: string, value: string) {
    set((old) => ({ ...old, [key]: value }));
  }
  return (
    <section className="lbs-card">
      <h1>Tự soi bẩm sinh</h1>
      <select
        aria-label="Phần tự soi"
        value={index}
        onChange={(e) => change(+e.target.value)}
      >
        {traits.map((v, i) => (
          <option key={v} value={i}>
            {v}
          </option>
        ))}
      </select>
      <p>
        Chụp chính diện, đủ sáng, rõ đường nét. Chạm khung để phóng to và đánh
        dấu. Ảnh và nét vẽ chỉ ở trang này.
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
                  "Phóng to · Vẽ"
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
              <select
                aria-label={key}
                value={data[key] || ""}
                onChange={(e) => update(key, e.target.value)}
              >
                <option value="">Chọn đặc điểm</option>
                {choices[index].map((v) => (
                  <option key={v}>{v}</option>
                ))}
              </select>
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
      <QuickInput
        label="Mô tả"
        initial={data[traits[index]]}
        onText={(v) => update(traits[index], v.slice(0, 1000))}
      />
      <p>{data[traits[index]]}</p>
      <button onClick={() => save(data)}>Lưu lựa chọn bằng chữ</button>
      <Dialog
        open={!!active}
        onOpenChange={(v) => {
          if (!v) open("");
        }}
      >
        <DialogContent
          className="lbs-popup lbs-drawing"
          aria-describedby={undefined}
        >
          <DialogTitle>{active}</DialogTitle>
          <svg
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
              drawing.current = true;
              const rect = svg.getBoundingClientRect();
              const point =
                ((e.clientX - rect.left) * 100) / rect.width +
                " " +
                ((e.clientY - rect.top) * 100) / rect.height;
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
            <path
              d={paths[active] || ""}
              fill="none"
              stroke="#a4462f"
              strokeWidth=".65"
              strokeLinecap="round"
            />
          </svg>
          <div className="lbs-row">
            <button onClick={() => draw({ ...paths, [active]: "" })}>
              Xóa nét
            </button>
            <button onClick={() => open("")}>Xong</button>
          </div>
        </DialogContent>
      </Dialog>
    </section>
  );
}
