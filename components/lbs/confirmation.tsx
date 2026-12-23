"use client";
import { useEffect, useRef, useState } from "react";
import {
  consentFlags,
  permissions,
  saveConsent,
  type Permission,
} from "@/lib/lbs/vault";
import { AlertDialog, type Confirmation } from "../ui/alert-dialog";

export function useConfirmation() {
  const [request, setRequest] = useState<Confirmation>();
  const pending = useRef<((accepted: boolean) => void) | null>(null);
  const trigger = useRef<HTMLElement | null>(null);
  const active = useRef(false);
  useEffect(() => {
    active.current = true;
    return () => {
      active.current = false;
      pending.current?.(false);
      pending.current = null;
    };
  }, []);
  function ask(options: Confirmation) {
    if (!active.current || pending.current) return Promise.resolve(false);
    const current = document.activeElement;
    if (
      current instanceof HTMLElement &&
      current !== document.body &&
      !current.closest('[role="alertdialog"]')
    )
      trigger.current = current;
    return new Promise<boolean>((resolve) => {
      pending.current = resolve;
      setRequest(options);
    });
  }
  function restoreFocus() {
    if (!pending.current && active.current) {
      trigger.current?.focus({ preventScroll: true });
      trigger.current = null;
    }
  }
  function finish(accepted: boolean) {
    pending.current?.(accepted);
    pending.current = null;
    setRequest(undefined);
  }
  async function allowed(flag: Permission) {
    if (!active.current) return false;
    try {
      if (consentFlags()[flag]) return true;
      const remember = flag === "analyze_photo_with_ai";
      const accepted = await ask(
        remember
          ? {
              title: "Gửi ảnh cho AI?",
              description:
                "AI sẽ nhận ảnh đã chọn. Lần sau, ứng dụng sẽ gửi ảnh khi bạn bấm Đọc ảnh bằng AI. Bạn có thể thu hồi quyền trong Hồ sơ của tôi.",
              action: "Đồng ý gửi ảnh",
            }
          : {
              title: "Cho phép lần này?",
              description:
                permissions[flag] +
                ". Bạn có thể ghi nhớ quyền này trong Hồ sơ của tôi.",
              action: "Cho phép",
            },
      );
      if (!accepted || !active.current) return false;
      if (remember) saveConsent(flag, true);
      return true;
    } catch {
      await ask({
        title: "Chưa xác nhận được quyền",
        description: "Kiểm tra quyền lưu dữ liệu của trình duyệt rồi thử lại.",
      });
      return false;
    }
  }
  return {
    ask,
    allowed,
    dialog: request && (
      <AlertDialog
        key={request.description}
        {...request}
        finish={finish}
        restoreFocus={restoreFocus}
      />
    ),
  };
}
