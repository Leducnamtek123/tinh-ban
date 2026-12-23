"use client";
import { useEffect, useState, useRef } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import {
  Home,
  BookOpen,
  MessageCircle,
  Menu,
  User,
  Search,
  Info,
  Settings,
  ChevronLeft,
} from "lucide-react";
import { Dialog, DialogContent, DialogTitle } from "../ui/dialog";
import { calculate, type Result } from "@/lib/lbs/compute";
import { reading } from "@/lib/lbs/readings";
import { consume, prepare } from "@/lib/lbs/entry";
import {
  fromBirth,
  systems,
  traits,
  total,
  type Profile,
} from "@/lib/lbs/systems";
import { plain } from "@/lib/lbs/nhap-sinh";
import {
  key,
  knowledgeKey,
  allowed,
  download,
  vaultSchema,
  documents,
  empty,
  references,
  type Vault,
  type Documents,
} from "@/lib/lbs/vault";
import { Profiles, Compare, ConsentSettings } from "./profiles";
import { Traits } from "./traits";
import { DeviceGate, LockSettings, useDeviceLock } from "./device-lock";
import { Library } from "./library";
import { Birth360 } from "./birth";
import { Guide } from "./guide";
import { Report } from "./report";
import { Diagram } from "./diagrams";
import { TuVi, Lines } from "./reader";
import { Assistant } from "./assistant";
import { example, formatDate } from "@/lib/types";
import { Suspense } from "react";
import "./workspace.css";

const pages = [
  ["/ho-so", "Tinh Bàn 360"],
  ["/so-sanh", "So sánh"],
  ["/tu-soi", "Tự soi bẩm sinh"],
  ["/luan-giai", "Luận giải và in"],
  ["/ca-nhan", "Hồ sơ của tôi"],
  ["/tai-khoan", "Tài khoản"],
  ["/kien-thuc", "Thư viện kiến thức"],
  ["/quan-tri", "Quản trị"],
  ["/huong-dan", "Hướng dẫn"],
  ["/thu-vien", "Thư viện"],
  ["/la-so/mau", "Lá số mẫu"],
];
let current: Result | undefined;
let comparison: Result[] = [];
let administrator = false;
function Workspace() {
  const device = useDeviceLock();
  const path = usePathname();
  const router = useRouter();
  const query = useSearchParams();
  const [result, setResult] = useState<Result>();
  const [edit, editing] = useState<Profile>();
  const [draft, write] = useState("");
  const [vault, setVault] = useState<Vault>(empty);
  const [docs, setDocs] = useState<Documents>([]);
  const [message, notify] = useState("");
  const [error, report] = useState("");
  const [ready, start] = useState(false);
  const [hidden, hide] = useState(query.has("an"));
  const [admin, role] = useState(false);
  const [popup, open] = useState("");
  const [search, filter] = useState("");
  const [offline, cached] = useState(false);
  const [online, connect] = useState(true);
  const task = useRef(0);
  const incoming = useRef<ReturnType<typeof consume>>(undefined);
  const loaded = useRef<{ vault: string | null; docs: string | null }>({
    vault: null,
    docs: null,
  });
  const section = path === "/ho-so" || path === "/luan-giai";
  const system =
    systems.find((s) => s[0] === query.get("xem")) ||
    systems[result && !result.chart ? 2 : 0];
  const trait = Math.max(
    0,
    traits.findIndex((t) => t === query.get("phan")),
  );
  const relevant = references(docs, path === "/tu-soi" ? "traits" : system[0]);
  const needsTime = system[3] && !result?.chart;
  const rows =
    result && !needsTime
      ? reading(result, system[0]).filter(
          (line) => !hidden || !line.startsWith("Âm lịch ·"),
        )
      : [];
  const title = pages.find(([href]) => path === href)?.[1] || "Tinh Bàn 360";
  const target = ["/ca-nhan", "/quan-tri", "/kien-thuc"].includes(path)
    ? ["/tai-khoan", "Tài khoản"]
    : path === "/luan-giai"
      ? ["/ho-so", "Các cách xem"]
      : ["/", "Trang chủ"];
  // Next fetches a fresh route payload even for query-only navigation.
  // Keep same-page changes local so offline users retain their current result.
  function navigateTo(url: string, replace = false) {
    if (url.split("?")[0] === path) {
      if (replace) window.history.replaceState(null, "", url);
      else window.history.pushState(null, "", url);
    } else if (replace) router.replace(url);
    else router.push(url);
  }
  function show(value: Result) {
    task.current++;
    current = value;
    setResult(value);
    editing(undefined);
    write("");
    report("");
    notify("");
  }
  async function load(profile: Profile, navigate = true) {
    const id = ++task.current;
    try {
      const next = await calculate(profile);
      if (id !== task.current) return;
      show(next);
      if (navigate)
        navigateTo(
          "/ho-so?xem=" +
            (query.get("xem") || (next.chart ? "tu-vi" : "am-lich")),
        );
    } catch (e) {
      if (id === task.current)
        report(e instanceof Error ? e.message : "Chưa mở được lá số.");
    }
  }
  useEffect(() => {
    if (process.env.NODE_ENV === "production" && "serviceWorker" in navigator) {
      navigator.serviceWorker
        .register("/360-sw.js")
        .then(() => navigator.serviceWorker.ready)
        .then(() => cached(true))
        .catch(() => cached(false));
    }
    const status = () => connect(navigator.onLine);
    status();
    window.addEventListener("online", status);
    window.addEventListener("offline", status);
    try {
      const raw = localStorage.getItem(key);
      const saved = vaultSchema.parse(JSON.parse(raw || "null") || empty);
      loaded.current.vault = raw;
      setVault(saved);
      const source = localStorage.getItem(knowledgeKey);
      setDocs(documents.parse(JSON.parse(source || "[]")));
      loaded.current.docs = source;
      if (section) incoming.current ??= consume();
      const entry = incoming.current;
      if (entry && "text" in entry) {
        current = undefined;
        write(entry.text);
      } else if (entry && "edit" in entry) {
        current = undefined;
        editing(entry.edit);
      } else if (entry && "birth" in entry) {
        current = undefined;
        void load(fromBirth(entry.birth));
      } else if (current && !query.has("moi")) setResult(current);
      else if (saved.profiles[0] && section && !query.has("moi"))
        void load(saved.profiles[0], false);
    } catch {
      report("Không đọc được dữ liệu trên máy. Kiểm tra kho trước khi lưu.");
    }
    role(administrator);
    start(true);
    return () => {
      task.current++;
      window.removeEventListener("online", status);
      window.removeEventListener("offline", status);
    };
  }, []);
  useEffect(() => {
    open("");
    filter("");
    notify("");
  }, [path, query]);
  function update(next: Vault) {
    try {
      if (localStorage.getItem(key) !== loaded.current.vault) {
        report("Kho đã thay đổi. Tải lại trang trước khi ghi.");
        return false;
      }
      const saved = vaultSchema.parse({ ...next, vault_version: "1.5.0" });
      if (next === empty) {
        localStorage.removeItem(key);
        current = undefined;
        comparison = [];
        setResult(undefined);
      } else localStorage.setItem(key, JSON.stringify(saved));
      loaded.current.vault = localStorage.getItem(key);
      comparison = [];
      if (
        current &&
        vault.profiles.some((p) => p.id === current?.profile.id) &&
        !saved.profiles.some((p) => p.id === current?.profile.id)
      ) {
        current = undefined;
        setResult(undefined);
      }
      setVault(saved);
      report("");
      notify("Đã cập nhật kho trên máy.");
      return true;
    } catch {
      report("Chưa lưu được. Kiểm tra dung lượng và giới hạn 100 hồ sơ.");
      return false;
    }
  }
  function exportProfile() {
    if (!result || !allowed("export_vault")) return;
    const layer_1_baseline = Object.fromEntries(
      systems.map(([id, , , needsHour]) => {
        if (needsHour && !result.chart)
          return [id, { status: "missing_birth_time" }];
        if (id === "tu-vi" && result.chart) {
          const { cuc, bodyHouse, destinyBranch, houses } = result.chart;
          return [
            id,
            {
              cuc,
              bodyHouse,
              destinyBranch,
              houses: houses.map(
                ({ title, branch, major, minor, transformations }) => ({
                  title,
                  branch,
                  major,
                  minor,
                  transformations,
                }),
              ),
            },
          ];
        }
        return [id, { rows: reading(result, id) }];
      }),
    );
    download(
      JSON.stringify({
        kind: "profile",
        vault_version: "1.5.0",
        profiles: [{ ...result.profile, layer_1_baseline }],
        computed_at: new Date().toISOString(),
      }),
      "ho-so.lbs",
    );
  }
  function save() {
    if (!result || !allowed("store_profiles")) return;
    const profile = result.profile;
    const old = vault.profiles.find((v) => v.id === profile.id);
    const saved = {
      ...profile,
      note: old?.note ?? profile.note,
      favorite: old?.favorite || false,
    };
    update({
      ...vault,
      profiles: [saved, ...vault.profiles.filter((p) => p.id !== profile.id)],
    });
  }
  async function compare(profiles: Profile[]) {
    try {
      comparison = await Promise.all(profiles.map(calculate));
      navigateTo("/so-sanh?doc=1");
    } catch {
      report("Chưa tính được đủ các hồ sơ đã chọn.");
    }
  }
  function changeDocs(next: Documents) {
    try {
      if (localStorage.getItem(knowledgeKey) !== loaded.current.docs) {
        report("Thư viện đã thay đổi. Tải lại trước khi ghi.");
        return false;
      }
      const text = JSON.stringify(documents.parse(next));
      localStorage.setItem(knowledgeKey, text);
      loaded.current.docs = text;
      setDocs(next);
      report("");
      return true;
    } catch {
      report("Chưa cập nhật được thư viện trên máy.");
      return false;
    }
  }
  function enter(text = "", profile?: Profile) {
    task.current++;
    current = undefined;
    setResult(undefined);
    editing(profile);
    write(text);
    open("");
    report("");
    if (path !== "/ho-so") {
      prepare(profile ? { edit: profile } : { text });
      router.push("/ho-so?moi=1");
    } else navigateTo("/ho-so?moi=1", true);
  }
  const profiles = (
    <Profiles
      vault={vault}
      update={update}
      load={(p) => void load(p)}
      compare={compare}
    />
  );
  const assistant = result && (
    <Assistant
      key={result.profile.id + system[0] + result.profile.birth.viewYear}
      result={result}
      rows={rows}
      docs={relevant}
      enter={(v) => enter(v)}
    />
  );
  const menu = [
    ...pages,
    ...systems.map(([id, name]) => ["/ho-so?xem=" + id, name]),
    ...traits.map((name) => ["/tu-soi?phan=" + encodeURIComponent(name), name]),
  ];
  const controls = (
    <div className="lbs-row lbs-tools">
      <button onClick={() => hide(!hidden)}>
        {hidden ? "Hiện tên" : "Ẩn tên"}
      </button>
      <button onClick={() => window.print()}>In / PDF</button>
      {section && result && (
        <details>
          <summary>Thêm …</summary>
          <div>
            <button onClick={() => enter("", result.profile)}>
              Sửa thông tin sinh
            </button>
            <button onClick={() => enter()}>Lập lá số mới</button>
            <Link href="/so-sanh">So sánh</Link>
            <button onClick={exportProfile}>Tải hồ sơ .lbs</button>
            <Link
              href={"/luan-giai?xem=" + system[0] + (hidden ? "&an=1" : "")}
            >
              Luận giải và in
            </Link>
          </div>
        </details>
      )}
    </div>
  );
  return (
    <div className="lbs">
      <div className="lbs-top">
        <Link href={target[0]}>
          <ChevronLeft size={16} />
          {target[1]}
        </Link>
        <strong>{title}</strong>
        <div>
          <button aria-label="Tìm" onClick={() => open("Tìm")}>
            <Search />
          </button>
          <button aria-label="Trạng thái" onClick={() => open("Trạng thái")}>
            <Info />
          </button>
          <Link href="/tai-khoan" aria-label="Cài đặt">
            <Settings />
          </Link>
        </div>
      </div>
      {error && <p role="alert">{error}</p>}
      {message && <p role="status">{message}</p>}
      {ready && (
        <>
          {path === "/ho-so" && !result && !edit && !draft && (
            <Guide replay={query.has("huong-dan")} />
          )}
          {section && !result && (
            <>
              <Birth360
                key={edit?.id || draft}
                previous={edit}
                initial={draft}
                onRead={(v) => {
                  show(v);
                  navigateTo(
                    "/ho-so?xem=" +
                      (query.get("xem") || (v.chart ? "tu-vi" : "am-lich")),
                    true,
                  );
                }}
              />
              <button
                className="lbs-example"
                onClick={() => load(fromBirth(example))}
              >
                Xem thử bằng dữ liệu mẫu
              </button>
              {profiles}
            </>
          )}
          {path === "/luan-giai" && result && !needsTime && (
            <Report
              result={result}
              system={system}
              rows={rows}
              hidden={hidden}
              hide={() => hide(!hidden)}
            />
          )}
          {section && result && (path !== "/luan-giai" || needsTime) && (
            <>
              <section className="lbs-card">
                <div className="lbs-row lbs-title">
                  <h1>
                    {hidden
                      ? "Hồ sơ"
                      : result.profile.birth.name || "Lá số của bạn"}
                  </h1>
                  <button className="primary" onClick={save}>
                    Lưu hồ sơ
                  </button>
                </div>
                {!hidden && (
                  <p>
                    {formatDate(result.dates.solar)} ·{" "}
                    {result.profile.mode === "unknown"
                      ? "Chưa biết giờ"
                      : result.profile.time || result.chart?.hourName}{" "}
                    · {result.profile.place}
                  </p>
                )}
                {controls}
                <details className="lbs-help" open={query.has("hoi")}>
                  <summary>Hỏi trợ lý</summary>
                  {assistant}
                </details>
                <div className="lbs-picker">
                  <select
                    aria-label="Cách xem"
                    value={system[0]}
                    onChange={(e) =>
                      navigateTo(
                        e.target.value.startsWith("/")
                          ? e.target.value
                          : "/ho-so?xem=" + e.target.value,
                      )
                    }
                  >
                    {["Tử Vi", "Phương Đông", "Phương Tây"].map((group) => (
                      <optgroup key={group} label={group}>
                        {systems
                          .filter((s) => s[2] === group)
                          .map(([id, name]) => (
                            <option key={id} value={id}>
                              {name}
                            </option>
                          ))}
                      </optgroup>
                    ))}
                    <optgroup label="Bẩm sinh">
                      {traits.map((t) => (
                        <option
                          key={t}
                          value={"/tu-soi?phan=" + encodeURIComponent(t)}
                        >
                          {t}
                        </option>
                      ))}
                    </optgroup>
                  </select>
                  <span>{total} cách xem</span>
                </div>
                <h2 className="lbs-print">{system[1]}</h2>
                {!hidden && result.difference && <p>{result.difference}</p>}
                {needsTime ? (
                  <>
                    <p>{system[1]} cần giờ sinh để tính.</p>
                    <button onClick={() => enter("", result.profile)}>
                      Bổ sung giờ sinh
                    </button>
                  </>
                ) : system[0] === "tu-vi" ? (
                  <TuVi
                    key={result.profile.id}
                    result={result}
                    hidden={hidden}
                    update={(p) => void load(p, false)}
                  />
                ) : (
                  <article>
                    <h2>{system[1]}</h2>
                    <Diagram id={system[0]} result={result} />
                    <Lines lines={rows} />
                  </article>
                )}
                <Link href="/kien-thuc" className="lbs-library">
                  AI dùng {relevant.length} tài liệu khi phân tích · Thư viện
                  kiến thức
                </Link>
              </section>
            </>
          )}
          {path === "/so-sanh" && query.has("doc") && comparison.length > 0 ? (
            <>
              {controls}
              <Compare results={comparison} hidden={hidden} />
              <Link href="/so-sanh">Chọn lại hồ sơ</Link>
            </>
          ) : (
            (path === "/so-sanh" || path === "/ca-nhan") && profiles
          )}
          {path === "/ca-nhan" && <ConsentSettings />}
          {path === "/tu-soi" && (
            <Traits
              initial={vault.innate_traits?.features || {}}
              index={trait}
              change={(i) =>
                navigateTo(
                  "/tu-soi?phan=" + encodeURIComponent(traits[i]),
                  true,
                )
              }
              save={(features) => {
                if (allowed("store_innate_traits"))
                  update({
                    ...vault,
                    innate_traits: { storage: "text_choices_only", features },
                  });
              }}
            />
          )}
          {path === "/kien-thuc" && (
            <Library docs={docs} update={changeDocs} admin={admin} />
          )}
          {path === "/tai-khoan" && (
            <section className="lbs-card lbs-list">
              <h1>Tài khoản demo</h1>
              <label>
                Vai trò
                <select
                  value={admin ? "admin" : "user"}
                  onChange={(e) => {
                    administrator = e.target.value === "admin";
                    role(administrator);
                  }}
                >
                  <option value="user">Thành viên</option>
                  <option value="admin">Quản trị</option>
                </select>
              </label>
              <LockSettings />
              <Link href="/ca-nhan">Hồ sơ của tôi</Link>
              <Link href="/kien-thuc">Thư viện kiến thức</Link>
              {admin && <Link href="/quan-tri">Quản trị</Link>}
              <Link href="/ho-so?moi=1&huong-dan=1">
                Xem lại hướng dẫn Tinh Bàn 360
              </Link>
              <Link href="/huong-dan">Cách đọc lá số</Link>
              <button
                onClick={() => {
                  current = undefined;
                  comparison = [];
                  administrator = false;
                  if (device.enabled) device.lock();
                  router.push("/");
                }}
              >
                Thoát phiên demo
              </button>
            </section>
          )}
          {path === "/quan-tri" && (
            <section className="lbs-card">
              <h1>Quản trị demo</h1>
              {admin ? (
                <>
                  <p>
                    {vault.profiles.length} hồ sơ · {docs.length} tài liệu trên
                    máy
                  </p>
                  <Link href="/kien-thuc">Quản lý thư viện chung</Link>
                </>
              ) : (
                <Link href="/tai-khoan">
                  Chọn vai trò quản trị trong tài khoản demo
                </Link>
              )}
            </section>
          )}
        </>
      )}
      <nav className="lbs-dock">
        <Link href="/">
          <Home />
          Trang chủ
        </Link>
        <Link href="/ho-so">
          <BookOpen />
          Lá số
        </Link>
        <button onClick={() => open("Trợ lý")}>
          <MessageCircle />
          Trợ lý
        </button>
        <button onClick={() => open("Menu")}>
          <Menu />
          Menu
        </button>
        <Link href="/tai-khoan">
          <User />
          Tài khoản
        </Link>
      </nav>
      <Dialog
        open={!!popup}
        onOpenChange={(v) => {
          if (!v) open("");
        }}
      >
        <DialogContent className="lbs-popup" aria-describedby={undefined}>
          <DialogTitle>{popup}</DialogTitle>
          {popup === "Trạng thái" ? (
            <p>
              {online ? "Có mạng" : "Ngoại tuyến"} ·{" "}
              {offline ? "Đã tải bản ngoại tuyến" : "Chưa sẵn sàng ngoại tuyến"}{" "}
              · Khóa trang {device.enabled ? "đang bật" : "đang tắt"} ·{" "}
              {vault.profiles.length} hồ sơ · {docs.length} tài liệu · {total}{" "}
              cách xem
            </p>
          ) : popup === "Trợ lý" ? (
            assistant || (
              <Link href="/ho-so">Nhập thông tin sinh để hỏi trợ lý</Link>
            )
          ) : (
            <>
              <input
                aria-label="Tìm tính năng"
                placeholder="Tìm tính năng…"
                value={search}
                onChange={(e) => filter(e.target.value)}
              />
              <div className="lbs-list">
                {menu
                  .filter(([, name]) => plain(name).includes(plain(search)))
                  .map(([href, name]) => (
                    <Link key={href} href={href} onClick={() => open("")}>
                      {name}
                    </Link>
                  ))}
              </div>
            </>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
export default function Screen() {
  return (
    <Suspense fallback={<p>Đang mở Tinh Bàn…</p>}>
      <DeviceGate>
        <Workspace />
      </DeviceGate>
    </Suspense>
  );
}
