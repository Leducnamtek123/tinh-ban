"use client";
import { useState, type FormEvent } from "react";
import { Eye, EyeOff } from "lucide-react";
import { Label } from "../ui/label";
import { Input } from "../ui/input";
import { Button } from "../ui/button";
import { FieldError } from "../ui/field-error";

export function LocalLogin({
  register,
  setRegister,
  signedIn,
}: {
  register: boolean;
  setRegister: (value: boolean) => void;
  signedIn: (u: { name: string; email: string }) => void;
}) {
  const [show, setShow] = useState(false),
    [invalid, setInvalid] = useState(""),
    [busy, setBusy] = useState(false),
    [error, setError] = useState("");
  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (busy) return;
    const form = e.currentTarget,
      fields = new FormData(form);
    const email = String(fields.get("email") ?? "").trim(),
      password = String(fields.get("password") ?? "");
    if (
      !email ||
      !(form.elements.namedItem("email") as HTMLInputElement).validity.valid
    ) {
      setInvalid("email");
      setError("Nhập địa chỉ email hợp lệ.");
      form.querySelector<HTMLInputElement>("[name=email]")?.focus();
      return;
    }
    if (!password || (register && [...password].length < 10)) {
      setInvalid("password");
      setError(
        register
          ? "Dùng mật khẩu từ 10 ký tự."
          : "Nhập mật khẩu Tinh Bàn của bạn.",
      );
      form.querySelector<HTMLInputElement>("[name=password]")?.focus();
      return;
    }
    setInvalid("");
    setBusy(true);
    setError("");
    try {
      const res = await fetch(
        "/api/tai-khoan/" + (register ? "register" : "login"),
        {
          method: "POST",
          headers: { "content-type": "application/json" },
          body: JSON.stringify({
            email,
            password,
            name: String(fields.get("name") ?? "")
              .trim()
              .normalize("NFC"),
          }),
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
      onChange={() => {
        setInvalid("");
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
            name="name"
            autoComplete="nickname"
            maxLength={80}
          />
        </div>
      )}
      <div>
        <Label htmlFor="account-email">Email</Label>
        <Input
          id="account-email"
          aria-invalid={invalid === "email"}
          aria-describedby={invalid === "email" ? "account-error" : undefined}
          name="email"
          type="email"
          required
          autoComplete="username"
          placeholder="ban@example.com"
          maxLength={254}
        />
      </div>
      <div>
        <Label htmlFor="account-password">Mật khẩu Tinh Bàn</Label>
        <div className="password-control">
          <Input
            key={String(register)}
            id="account-password"
            name="password"
            type={show ? "text" : "password"}
            aria-invalid={invalid === "password"}
            required
            autoComplete={register ? "new-password" : "current-password"}
            aria-describedby={
              invalid === "password"
                ? "account-error"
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
        {register && <small id="password-note">Từ 10 ký tự.</small>}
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
          setInvalid("");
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
