"use client";
import { LocalLogin } from "./local-login";
import {
  createContext,
  useContext,
  useEffect,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { usePathname } from "next/navigation";
import { AccountGlyph, GoogleMark } from "../ui/navigation-icons";
import { Button } from "../ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogTitle,
} from "../ui/dialog";

export interface Identity {
  subject: string;
  admin: boolean;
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
    signal: AbortSignal.timeout(10000),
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

type Session = {
  user: Identity | null | undefined;
  resetKey: number;
};
type Account = Session & {
  showLogin: () => void;
  logout: () => Promise<void>;
};
const AccountContext = createContext<Account | null>(null);
export function useAccount() {
  const value = useContext(AccountContext);
  if (!value) throw Error("Missing AccountProvider");
  return value;
}

export function GoogleLogin() {
  const { user, showLogin } = useAccount();
  return (
    <button
      className="chrome-tool"
      type="button"
      onClick={showLogin}
      aria-label={user ? "Tài khoản" : "Đăng nhập"}
    >
      <AccountGlyph size={21} />
      <span>{user ? "Tài khoản" : "Đăng nhập"}</span>
    </button>
  );
}

export function AccountProvider({ children }: { children: ReactNode }) {
  const [register, setRegister] = useState(false);
  const [open, setOpen] = useState(false);
  const [{ user, resetKey }, setSession] = useState<Session>({
    user: undefined,
    resetKey: 0,
  });
  const [status, setStatus] = useState("");
  const [configured, setConfigured] = useState<boolean | null>(null);
  const [attempt, retry] = useState(0);
  const button = useRef<HTMLDivElement>(null);
  const trigger = useRef<HTMLElement | null>(null);
  const channel = useRef<BroadcastChannel | null>(null);
  const version = useRef(0);
  const path = usePathname();

  function setUser(next: Identity | null) {
    // Keep guest drafts on sign-in. Discard private state on sign-out or account change.
    setSession((previous) => ({
      user: next,
      resetKey:
        previous.user && previous.user.subject !== next?.subject
          ? previous.resetKey + 1
          : previous.resetKey,
    }));
  }

  function showLogin() {
    trigger.current =
      document.activeElement instanceof HTMLElement
        ? document.activeElement
        : null;
    setOpen(true);
  }

  function changeSession(next: Identity | null) {
    version.current++;
    setUser(next);
    setRegister(false);
    setStatus("");
    setOpen(false);
    channel.current?.postMessage("refresh");
  }

  async function logout() {
    await api("logout");
    changeSession(null);
  }

  useEffect(() => {
    async function refresh() {
      const request = ++version.current;
      try {
        const session = await api("session");
        if (request !== version.current) return;
        setUser(session.user ?? null);
        setConfigured(session.configured);
        setStatus("");
      } catch {
        if (request !== version.current) return;
        setUser(null);
        setStatus("Chưa kết nối dịch vụ tài khoản.");
      }
    }
    const sync =
      typeof BroadcastChannel !== "undefined"
        ? new BroadcastChannel("tinh-ban:account")
        : null;
    channel.current = sync;
    if (sync) sync.onmessage = refresh;
    void refresh();
    window.addEventListener("focus", refresh);
    window.addEventListener("online", refresh);
    window.addEventListener("pageshow", refresh);
    const timer = window.setInterval(refresh, 60000);
    return () => {
      version.current++;
      sync?.close();
      channel.current = null;
      window.clearInterval(timer);
      window.removeEventListener("focus", refresh);
      window.removeEventListener("online", refresh);
      window.removeEventListener("pageshow", refresh);
    };
  }, [attempt, path]);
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
              changeSession(r.user);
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
    <AccountContext.Provider value={{ user, resetKey, showLogin, logout }}>
      {children}
      <Dialog
        open={open}
        onOpenChange={(value) => {
          setOpen(value);
          if (!value) setRegister(false);
        }}
      >
        <DialogContent
          className="account-dialog"
          onCloseAutoFocus={(event) => {
            event.preventDefault();
            trigger.current?.focus({ preventScroll: true });
          }}
        >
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
                    await logout();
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
                signedIn={changeSession}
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
    </AccountContext.Provider>
  );
}
