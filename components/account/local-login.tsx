"use client";
import { useState, type FormEvent } from "react";
import type { Identity } from "./google-login";
import { z } from "zod";
import { Eye, EyeOff } from "lucide-react";
import { Label } from "../ui/label";
import { Input } from "../ui/input";
import { Button } from "../ui/button";
import { FieldError } from "../ui/field-error";

function accountFields(register: boolean) {
  return z.object({
    name: z
      .string()
      .trim()
      .normalize()
      .refine(
        (value) => [...value].length <= 80,
        "Tên hiển thị tối đa 80 ký tự.",
      ),
    email: z
      .string()
      .trim()
      .max(254, "Email tối đa 254 ký tự.")
      .pipe(
        z.email({
          pattern: z.regexes.html5Email,
          error: "Nhập địa chỉ email hợp lệ.",
        }),
      ),
    password: z
      .string()
      .min(1, "Nhập mật khẩu Tinh Bàn của bạn.")
      .refine(
        (value) => !register || [...value].length >= 10,
        "Dùng mật khẩu từ 10 ký tự.",
      )
      .refine(
        (value) => new TextEncoder().encode(value).length <= 512,
        "Mật khẩu tối đa 512 byte.",
      ),
  });
}
export function LocalLogin({
  register,
  setRegister,
  signedIn,
}: {
  register: boolean;
  setRegister: (value: boolean) => void;
  signedIn: (u: Identity) => void;
}) {
  const [show, setShow] = useState(false),
    [invalid, setInvalid] = useState<Record<string, string>>({}),
    [busy, setBusy] = useState(false),
    [error, setError] = useState("");
  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (busy) return;
    const form = e.currentTarget,
      fields = new FormData(form);
    const parsed = accountFields(register).safeParse({
      name: fields.get("name") ?? "",
      email: fields.get("email") ?? "",
      password: fields.get("password") ?? "",
    });
    if (!parsed.success) {
      const messages: Record<string, string> = {};
      for (const issue of parsed.error.issues)
        messages[String(issue.path[0])] ??= issue.message;
      setInvalid(messages);
      form
        .querySelector<HTMLInputElement>(
          "[name=" + Object.keys(messages)[0] + "]",
        )
        ?.focus();
      return;
    }
    setInvalid({});
    setBusy(true);
    setError("");
    try {
      const res = await fetch(
        "/api/tai-khoan/" + (register ? "register" : "login"),
        {
          method: "POST",
          headers: { "content-type": "application/json" },
          body: JSON.stringify(parsed.data),
          signal: AbortSignal.timeout(10000),
        },
      );
      const body = await res.json();
      if (!res.ok) {
        setError(body.error ?? "Chưa đăng nhập được. Vui lòng thử lại.");
        return;
      }
      signedIn(body.user);
    } catch {
      setError("Chưa kết nối được dịch vụ tài khoản. Vui lòng thử lại.");
    } finally {
      setBusy(false);
    }
  }
  return (
    <form
      noValidate
      aria-busy={busy}
      onChange={(e) => {
        if (!(e.target instanceof HTMLInputElement)) return;
        const key = e.target.name;
        setInvalid((current) => ({ ...current, [key]: "" }));
        setError("");
      }}
      onSubmit={submit}
      className="local-login"
    >
      {register && (
        <div>
          <Label htmlFor="account-name">Tên hiển thị (tùy chọn)</Label>
          <Input
            id="account-name"
            aria-invalid={!!invalid.name}
            aria-describedby={invalid.name ? "name-error" : undefined}
            name="name"
            autoComplete="nickname"
            maxLength={80}
          />
          <FieldError id="name-error" message={invalid.name} />
        </div>
      )}
      <div>
        <Label htmlFor="account-email">Email</Label>
        <Input
          id="account-email"
          aria-invalid={!!invalid.email}
          aria-describedby={!!invalid.email ? "email-error" : undefined}
          name="email"
          type="email"
          required
          autoComplete="username"
          placeholder="ban@example.com"
          maxLength={254}
        />
        <FieldError id="email-error" message={invalid.email} />
      </div>
      <div>
        <Label htmlFor="account-password">Mật khẩu Tinh Bàn</Label>
        <div className="password-control">
          <Input
            key={String(register)}
            id="account-password"
            name="password"
            type={show ? "text" : "password"}
            aria-invalid={!!invalid.password}
            required
            autoComplete={register ? "new-password" : "current-password"}
            aria-describedby={
              !!invalid.password
                ? "password-error"
                : register
                  ? "password-note"
                  : undefined
            }
          />
          <button
            type="button"
            className="password-peek"
            aria-label={show ? "Ẩn mật khẩu" : "Hiện mật khẩu"}
            aria-pressed={show}
            onClick={() => setShow(!show)}
          >
            {show ? <EyeOff size={18} /> : <Eye size={18} />}
          </button>
        </div>
        <FieldError id="password-error" message={invalid.password} />
        {register && !invalid.password && (
          <small id="password-note">Từ 10 ký tự.</small>
        )}
      </div>
      <FieldError id="account-error" message={error} />
      <Button disabled={busy} type="submit">
        {busy
          ? "Đang xử lý…"
          : register
            ? "Tạo tài khoản"
            : "Đăng nhập bằng email"}
      </Button>
      <button
        type="button"
        disabled={busy}
        className="account-mode"
        onClick={() => {
          setError("");
          setInvalid({});
          setShow(false);
          setRegister(!register);
        }}
      >
        {register
          ? "Đã có tài khoản? Đăng nhập"
          : "Chưa có tài khoản? Tạo tài khoản"}
      </button>
    </form>
  );
}
