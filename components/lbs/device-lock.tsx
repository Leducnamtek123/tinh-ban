"use client";
import {
  useEffect,
  useState,
  createContext,
  useContext,
  type ReactNode,
} from "react";
import { LockKeyhole } from "lucide-react";

const key = "tinh-ban:khoa-may";
const DeviceContext = createContext({
  enabled: false,
  lock: () => {},
  toggle: async () => {},
  confirmIdentity: async () => false,
  busy: false,
  error: "",
});

// This gates the local UI. Authentication and server sessions are separate.
let verified: string | null = null;
function challenge() {
  return crypto.getRandomValues(new Uint8Array(32));
}
async function enroll() {
  const credential = await navigator.credentials.create({
    publicKey: {
      challenge: challenge(),
      rp: { name: "Tinh Bàn 360" },
      user: {
        id: challenge(),
        name: "Tinh Bàn 360",
        displayName: "Khóa Tinh Bàn 360",
      },
      pubKeyCredParams: [
        { type: "public-key", alg: -7 },
        { type: "public-key", alg: -257 },
      ],
      authenticatorSelection: {
        authenticatorAttachment: "platform",
        userVerification: "required",
        residentKey: "preferred",
      },
      attestation: "none",
      timeout: 60000,
    },
  });
  if (!(credential instanceof PublicKeyCredential)) throw Error();
  return credential.id;
}
async function verify(id: string) {
  const bytes = Uint8Array.from(
    atob(id.replaceAll("-", "+").replaceAll("_", "/")),
    (c) => c.charCodeAt(0),
  );
  const credential = await navigator.credentials.get({
    publicKey: {
      challenge: challenge(),
      allowCredentials: [{ id: bytes, type: "public-key" }],
      userVerification: "required",
      timeout: 60000,
    },
  });
  if (
    !(credential instanceof PublicKeyCredential) ||
    credential.id !== id ||
    !(credential.response instanceof AuthenticatorAssertionResponse)
  )
    throw Error();
  const flags = new Uint8Array(credential.response.authenticatorData)[32];
  if ((flags & 5) !== 5) throw Error();
}

export function DeviceGate({ children }: { children: ReactNode }) {
  const [id, setId] = useState<string | null>();
  const [locked, setLocked] = useState(true);
  const [busy, wait] = useState(false);
  const [error, report] = useState("");
  function lock() {
    verified = null;
    setLocked(true);
  }
  useEffect(() => {
    function refresh() {
      try {
        const value = localStorage.getItem(key);
        setId(value);
        setLocked(!!value && verified !== value);
      } catch {
        report(
          "Trình duyệt đang chặn bộ nhớ. Hãy cho phép lưu trữ để mở hồ sơ.",
        );
      }
    }
    function changed(e: StorageEvent) {
      if (e.key === key || e.key === null) {
        verified = null;
        refresh();
      }
    }
    function hidden() {
      if (document.hidden && verified) lock();
    }
    refresh();
    window.addEventListener("storage", changed);
    document.addEventListener("visibilitychange", hidden);
    return () => {
      window.removeEventListener("storage", changed);
      document.removeEventListener("visibilitychange", hidden);
    };
  }, []);
  async function request(action: "unlock" | "enable" | "disable") {
    if (busy) return;
    if (!window.PublicKeyCredential || !navigator.credentials) {
      report(
        "Hãy dùng trình duyệt có hỗ trợ passkey trên HTTPS hoặc localhost.",
      );
      return;
    }
    wait(true);
    report("");
    try {
      const next = action === "enable" ? await enroll() : id;
      if (!next || localStorage.getItem(key) !== id) throw Error();
      if (action !== "enable") await verify(next);
      if (localStorage.getItem(key) !== id) throw Error();
      if (action === "disable") localStorage.removeItem(key);
      if (action === "enable") localStorage.setItem(key, next);
      verified = action === "disable" ? null : next;
      setId(verified);
      setLocked(false);
    } catch {
      report(
        "Chưa xác nhận được passkey. Hãy thử lại trên thiết bị đã thiết lập khóa.",
      );
    } finally {
      wait(false);
    }
  }
  if (id === undefined)
    return <p role="status">{error || "Đang mở Tinh Bàn…"}</p>;
  if (locked)
    return (
      <div className="lbs">
        <section className="lbs-card">
          <LockKeyhole />
          <h1>Tinh Bàn đang khóa</h1>
          <p>Xác nhận bằng Face ID, vân tay hoặc mã mở khóa thiết bị.</p>
          <button
            className="primary"
            disabled={busy}
            onClick={() => request("unlock")}
          >
            Mở khóa
          </button>
          {error && <p role="alert">{error}</p>}
        </section>
      </div>
    );
  return (
    <DeviceContext.Provider
      value={{
        enabled: !!id,
        confirmIdentity: async () => {
          try {
            if (localStorage.getItem(key) !== id) return false;
            if (id) await verify(id);
            return localStorage.getItem(key) === id;
          } catch {
            return false;
          }
        },
        lock,
        toggle: () => request(id ? "disable" : "enable"),
        busy,
        error,
      }}
    >
      {children}
    </DeviceContext.Provider>
  );
}
export function useDeviceLock() {
  return useContext(DeviceContext);
}
export function LockSettings() {
  const { enabled, lock, toggle, busy, error } = useDeviceLock();
  return (
    <div>
      <h3>Khóa trang bằng passkey</h3>
      <p>
        Khóa màn hình 360 khi bạn ẩn thẻ hoặc tải lại trang. Hồ sơ vẫn lưu dưới
        dạng JSON trên trình duyệt này.
      </p>
      <div className="lbs-row">
        {enabled && (
          <button disabled={busy} onClick={lock}>
            Khóa ngay
          </button>
        )}
        <button disabled={busy} onClick={toggle}>
          {enabled ? "Tắt khóa trang" : "Bật khóa trang"}
        </button>
      </div>
      {error && <p role="alert">{error}</p>}
    </div>
  );
}
