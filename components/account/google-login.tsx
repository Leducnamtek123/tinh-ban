"use client";
import { LocalLogin } from "./local-login";
import { useEffect, useRef, useState } from "react";
import { AccountGlyph, GoogleMark } from "../ui/navigation-icons";
import { Button } from "../ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogTitle,
  DialogTrigger,
} from "../ui/dialog";

interface Identity {
  name: string;
  email: string;
}
interface GoogleSignIn {
  initialize: (config: {
    client_id: string;
    nonce: string;
    callback: (r: { credential: string }) => void;
  }) => void;
  renderButton: (node: HTMLElement, options: object) => void;
}
declare global {
  interface Window {
    google?: { accounts: { id: GoogleSignIn } };
  }
}
let sdk: Promise<GoogleSignIn> | undefined;
function loadGoogle() {
  if (window.google) return Promise.resolve(window.google.accounts.id);
  return (sdk ??= new Promise<GoogleSignIn>((resolve, reject) => {
    const s = document.createElement("script");
    s.src = "https://accounts.google.com/gsi/client";
    s.async = true;
    s.onload = () =>
      window.google
        ? resolve(window.google.accounts.id)
        : reject(Error("Chưa tải được Google."));
    s.onerror = () => {
      s.remove();
      sdk = undefined;
      reject(Error("Chưa kết nối được Google."));
    };
    document.head.append(s);
  }));
}
async function api(action: string, credential?: string) {
  const r = await fetch("/api/tai-khoan/" + action, {
    method: action === "session" ? "GET" : "POST",
    cache: "no-store",
    ...(credential
      ? {
          headers: { "content-type": "application/json" },
          body: JSON.stringify({ credential }),
        }
      : {}),
  });
  const data = await r.json();
  if (!r.ok) throw Error(data.error || "Chưa thực hiện được yêu cầu.");
  return data;
}

export function GoogleLogin() {
  const [register, setRegister] = useState(false);
  const [open, setOpen] = useState(false),
    [user, setUser] = useState<Identity | null>(null);
  const [status, setStatus] = useState(""),
    [configured, setConfigured] = useState<boolean | null>(null);
  const [attempt, retry] = useState(0);
  const button = useRef<HTMLDivElement>(null);
  useEffect(() => {
    let active = true;
    api("session")
      .then((r) => {
        if (active) {
          setUser(r.user);
          setStatus("");
          setConfigured(r.configured);
        }
      })
      .catch(() => {
        if (active) setStatus("Chưa kết nối dịch vụ tài khoản.");
      });
    return () => {
      active = false;
    };
  }, [attempt]);
  useEffect(() => {
    if (!open || user || !configured) return;
    let active = true;
    setStatus("Đang kết nối Google…");
    (async () => {
      const [id, challenge] = await Promise.all([loadGoogle(), api("begin")]);
      if (!active || !button.current) return;
      id.initialize({
        client_id: challenge.clientId,
        nonce: challenge.nonce,
        callback: async ({ credential }) => {
          if (!active) return;
          setStatus("Đang xác thực…");
          try {
            const r = await api("exchange", credential);
            if (active) {
              setUser(r.user);
              setStatus("");
              setRegister(false);
              setOpen(false);
            }
          } catch (e) {
            if (active) setStatus((e as Error).message);
          }
        },
      });
      button.current.replaceChildren();
      id.renderButton(button.current, {
        type: "standard",
        theme: "outline",
        size: "large",
        text: "continue_with",
        locale: "vi",
      });
      setStatus("");
    })().catch((e) => {
      if (active) setStatus(e.message);
    });
    return () => {
      active = false;
    };
  }, [open, user, configured, attempt]);
  return (
    <Dialog
      open={open}
      onOpenChange={(value) => {
        setOpen(value);
        if (!value) setRegister(false);
      }}
    >
      <DialogTrigger asChild>
        <button
          className="chrome-tool"
          type="button"
          aria-label={user ? "Tài khoản" : "Đăng nhập"}
        >
          <AccountGlyph size={21} />
          <span>{user ? "Tài khoản" : "Đăng nhập"}</span>
        </button>
      </DialogTrigger>
      <DialogContent className="account-dialog">
        <DialogTitle>
          {user
            ? "Tài khoản của bạn"
            : register
              ? "Tạo tài khoản Tinh Bàn"
              : "Đăng nhập Tinh Bàn"}
        </DialogTitle>
        <DialogDescription>
          {user
            ? user.email
            : register
              ? "Dùng địa chỉ email của bạn để tạo tài khoản."
              : "Nhập email và mật khẩu để tiếp tục."}
        </DialogDescription>
        {user ? (
          <>
            <strong>{user.name}</strong>
            <button
              type="button"
              className="account-action"
              onClick={async () => {
                try {
                  await api("logout");
                  setUser(null);
                  setRegister(false);
                  setStatus("");
                  setOpen(false);
                } catch (e) {
                  setStatus((e as Error).message);
                }
              }}
            >
              Đăng xuất
            </button>
          </>
        ) : (
          <>
            <LocalLogin
              register={register}
              setRegister={setRegister}
              signedIn={(identity) => {
                setUser(identity);
                setRegister(false);
                setStatus("");
                setOpen(false);
              }}
            />
            <div className="google-option">
              <span className="account-divider">Hoặc</span>
              {configured ? (
                <div className="google-live" ref={button} />
              ) : (
                <Button
                  type="button"
                  disabled
                  variant="outline"
                  className="provider-option"
                >
                  <GoogleMark />
                  <span>Tiếp tục với Google</span>
                  <small>
                    {configured === false
                      ? "Chưa phát hành"
                      : status
                        ? "Chưa kết nối"
                        : "Đang kiểm tra…"}
                  </small>
                </Button>
              )}
            </div>
          </>
        )}
        <p role="status">{status}</p>
        {!user && status && !status.endsWith("…") && (
          <button
            className="account-action"
            onClick={() => retry((a) => a + 1)}
          >
            Thử lại
          </button>
        )}
      </DialogContent>
    </Dialog>
  );
}
