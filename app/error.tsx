"use client";
import { Button } from "@/components/ui/button";
import { FieldError } from "@/components/ui/field-error";
export default function ErrorBoundary({
  reset,
}: {
  error: Error;
  reset: () => void;
}) {
  return (
    <section className="shell panel">
      <h1>Trang chưa tải được</h1>
      <FieldError
        id="page-error"
        message="Có lỗi khi hiển thị nội dung. Bạn có thể tải lại phần này."
      />
      <Button onClick={reset}>Thử lại</Button>
    </section>
  );
}
