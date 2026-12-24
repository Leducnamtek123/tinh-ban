"use client";
import { useState, useEffect } from "react";
import { total } from "@/lib/lbs/systems";

const steps = [
  [
    ".lbs-dock a:nth-child(1)",
    "Trang chủ",
    "Quay lại hành trình 3D và chọn Nhập nhanh để lập hồ sơ.",
  ],
  [
    ".lbs-dock a:nth-child(3)",
    "Lá số",
    "Nhập thông tin sinh, kiểm tra hai ngày âm dương rồi chọn cách xem.",
  ],
  [
    ".lbs-dock button:nth-child(4)",
    "Trợ lý",
    "Hỏi về cung sao hoặc dán một câu có thông tin sinh.",
  ],
  [
    ".lbs-dock button:nth-child(5)",
    "Menu",
    "Mở danh sách " + total + " cách xem, Tự soi và So sánh.",
  ],
  [
    ".lbs-dock a:nth-child(6)",
    "Tài khoản",
    "Mở kho trên máy, ghi chú và quản lý tài liệu tham khảo.",
  ],
  [
    ".lbs-top button:first-child",
    "Tìm",
    "Gõ từ khóa để tìm trang và phương pháp.",
  ],
  [
    ".lbs-top [aria-label='Trạng thái']",
    "Trạng thái",
    "Kiểm tra mạng và bản ngoại tuyến trước khi rời mạng.",
  ],
  [
    ".lbs-top [aria-label='Cài đặt']",
    "Cài đặt",
    "Chọn vai trò demo hoặc xem lại hướng dẫn này.",
  ],
];
const key = "tinh-ban:huong-dan-dau";
export function Guide({ replay = false }: { replay?: boolean }) {
  const [index, go] = useState(-1);
  useEffect(() => {
    try {
      if (replay || !localStorage.getItem(key)) go(0);
    } catch {
      if (replay) go(0);
    }
  }, [replay]);
  const step = steps[index];
  useEffect(() => {
    if (!step) return;
    const target = document.querySelector(step[0]);
    target?.classList.add("lbs-highlight");
    return () => target?.classList.remove("lbs-highlight");
  }, [step]);
  if (!step) return null;
  function finish() {
    go(-1);
    try {
      localStorage.setItem(key, "done");
    } catch {}
  }
  return (
    <aside className="lbs-guide">
      <div aria-live="polite">
        <strong>
          {step[1]} · {index + 1}/{steps.length}
        </strong>{" "}
        {step[2]}
      </div>
      <div className="lbs-row">
        <button onClick={finish}>Bỏ qua</button>
        <button
          onClick={() =>
            index === steps.length - 1 ? finish() : go(index + 1)
          }
        >
          {index === steps.length - 1 ? "Xong" : "Tiếp"}
        </button>
      </div>
    </aside>
  );
}
