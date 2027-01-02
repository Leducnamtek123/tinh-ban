"use client";
import { useAccount } from "../account/google-login";
import { useConfirmation } from "./confirmation";
import { DockContext, MobileDock } from "./mobile-dock";
import { Input } from "../ui/input";
import { FormSelect } from "../ui/form-select";
import { SelectItem, SelectGroup, SelectLabel } from "../ui/select";
import { Component, type ReactNode, useEffect, useState, useRef } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import {
  Home,
  ScanFace,
  Hand,
  Fingerprint,
  Signature,
  List,
  ScrollText,
  BookOpen,
  MessageCircle,
  Menu,
  User,
  Search,
  Info,
  Settings,
  ChevronLeft,
  ChevronRight,
  ArrowUpRight,
  Eye,
  EyeOff,
  Printer,
  Bookmark,
  LibraryBig,
  UserRound,
  BookMarked,
  Compass,
  Settings2,
  LogOut,
} from "lucide-react";
import { ArmillaryMark } from "../ui/navigation-icons";
import { ArmillaryBanner } from "../armillary/banner";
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
  key as legacyVaultKey,
  knowledgeKey as legacyKnowledgeKey,
  accountKey,
  sharedKey,
  download,
  vaultSchema,
  readVault,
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
import { TuVi, ReadingLines } from "./reader";
import { Assistant } from "./assistant";
import { example, formatDate } from "@/lib/types";
import { Suspense } from "react";
import { ReadingBook } from "./book";
import { Admin } from "./admin";
import { deXuatTuThuVien } from "@/lib/lbs/staff";
import { Community } from "./community";
import { SelectionHelp } from "./selection";
import { Calendar } from "./calendar";
import { Dictionary } from "./dictionary";
import { Topics } from "./topics";
import { Personalization } from "./preferences";
import { preferences } from "@/lib/lbs/preferences";
import { LICH } from "@/lib/lbs/calendar/lich-ton-giao";
import { SquarePen } from "lucide-react";
import { chartLink, pageParent, pageTitle, pages } from "@/lib/lbs/trang";
import "./workspace.css";
import "./features.css";
const navigation = pages.filter(([href]) =>
  [
    "/lap-la-so",
    "/ho-so",
    "/tu-soi",
    "/so-sanh",
    "/kien-thuc",
    "/ca-nhan",
  ].includes(href),
);
const shortcuts = [
  ...pages.map(([href, name]) => ({ href, name, group: "Trang" })),
  ...LICH.map((l) => ({
    href: "/ngay-tot?lich=" + l.id,
    name: l.ten,
    group: "Lịch",
  })),
  ...systems.map(([id, name, group]) => ({
    href: "/ho-so?xem=" + id,
    name,
    group,
  })),
  ...traits.map((name) => ({
    href: "/tu-soi?phan=" + encodeURIComponent(name),
    name,
    group: "Bẩm sinh",
  })),
];
const groups = ["Tất cả", ...new Set(shortcuts.map((item) => item.group))];
let current: Result | undefined;
let sampleId: string | undefined;
let comparison: Result[] = [];
let owner: string | undefined;
const privatePages = new Set([
  "/ca-nhan",
  "/ca-nhan-hoa",
  "/so-sanh",
  "/kien-thuc",
  "/cong-dong",
  "/quan-tri",
]);

function Workspace() {
  const { allowed, dialog, ask } = useConfirmation();
  const device = useDeviceLock();
  const { user, showLogin, logout } = useAccount();
  const admin = user?.admin === true;
  const key = user ? accountKey(legacyVaultKey, user.subject) : null;
  const knowledgeKey = user
    ? accountKey(legacyKnowledgeKey, user.subject)
    : null;
  const [legacy, setLegacy] = useState(false);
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
  const [skipped, setSkipped] = useState(0);
  const [storageError, setStorageError] = useState("");
  const [ready, start] = useState(false);
  const [hidden, hide] = useState(query.has("an"));
  const [prefs, apply] = useState(() => preferences(user?.subject));
  const [slot, setSlot] = useState<HTMLDivElement | null>(null);
  const [collapsed, collapse] = useState(false);
  useEffect(() => {
    let previous = window.scrollY;
    function scroll() {
      if (Math.abs(window.scrollY - previous) < 4 && window.scrollY > 90)
        return;
      collapse(window.scrollY > 90 && window.scrollY > previous);
      previous = window.scrollY;
    }
    window.addEventListener("scroll", scroll, { passive: true });
    return () => window.removeEventListener("scroll", scroll);
  }, []);
  const [popup, open] = useState("");
  const [category, chooseCategory] = useState(groups[0]);
  const [search, filter] = useState("");
  const [offline, cached] = useState(false);
  const [online, connect] = useState(true);
  const task = useRef(0);
  const incoming = useRef<ReturnType<typeof consume>>(undefined);
  const loaded = useRef<{ vault: string | null; docs: string | null }>({
    vault: null,
    docs: null,
  });
  const sharedSnapshot = useRef<string | null>(null);
  const previousQuery = useRef(query.toString());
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
  const title = pageTitle(path, result ? system[1] : "Tinh Bàn 360");
  const sample = query.has("mau");
  const chartHref = chartLink("/ho-so", system[0], sample, hidden);
  const reportHref = chartLink("/luan-giai", system[0], sample, hidden);
  const comparing =
    path === "/so-sanh" && query.has("doc") && comparison.length > 0;
  const needsLogin = !user && privatePages.has(path);
  const target = pageParent(path, chartHref, comparing);
  function openSample() {
    if (current && current.profile.id === sampleId) {
      setResult(current);
      return;
    }
    const profile = fromBirth(example);
    sampleId = profile.id;
    void load(profile, false);
  }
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
    if (!result || result.profile.id !== value.profile.id)
      window.scrollTo(0, 0);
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
    if (owner && owner !== user?.subject) {
      consume();
      current = undefined;
      comparison = [];
      sampleId = undefined;
    }
    owner = user?.subject;
    let latest: Profile | undefined;
    try {
      const raw = key ? localStorage.getItem(key) : null;
      const { saved, skipped } = readVault(raw);
      setSkipped(skipped);
      loaded.current.vault = raw;
      setVault(saved);
      latest = saved.profiles[0];
    } catch {
      setStorageError(
        "Không đọc được kho hồ sơ trên máy. Kiểm tra kho trước khi lưu.",
      );
    }
    try {
      const source = knowledgeKey ? localStorage.getItem(knowledgeKey) : null;
      const shared = user ? localStorage.getItem(sharedKey) : null;
      const personalDocs = documents.parse(JSON.parse(source ?? "[]"));
      const sharedDocs = documents.parse(JSON.parse(shared ?? "[]"));
      setDocs([
        ...personalDocs.filter((d) => !d.shared),
        ...sharedDocs.filter((d) => d.shared),
      ]);
      loaded.current.docs = source;
      sharedSnapshot.current = shared;
      if (user && path === "/ca-nhan") {
        setLegacy(
          (!loaded.current.vault && !!localStorage.getItem(legacyVaultKey)) ||
            (!source && !!localStorage.getItem(legacyKnowledgeKey)),
        );
      }
    } catch {
      setStorageError((previous) =>
        [previous, "Không đọc được thư viện kiến thức trên máy."]
          .filter(Boolean)
          .join(" "),
      );
    }
    const savedPrefs = preferences(user?.subject);
    apply(savedPrefs);
    if (savedPrefs.hidden) hide(true);
    // Signing in refreshes the vault without replacing an open form with the last saved chart.
    if (!ready) {
      if (section) incoming.current ??= consume();
      const entry = incoming.current;
      if (section && query.has("mau")) openSample();
      else if (entry && "text" in entry) {
        current = undefined;
        write(entry.text);
      } else if (entry && "edit" in entry) {
        current = undefined;
        editing(entry.edit);
      } else if (entry && "birth" in entry) {
        current = undefined;
        void load(fromBirth(entry.birth));
      } else if (current && !query.has("moi")) setResult(current);
      else if (
        latest &&
        (section || ["/tu-dien", "/ngay-tot", "/chuyen-de"].includes(path)) &&
        !query.has("moi")
      )
        void load(latest, false);
      start(true);
    }
    return () => {
      task.current++;
      window.removeEventListener("online", status);
      window.removeEventListener("offline", status);
    };
  }, [key]);
  useEffect(() => {
    if (previousQuery.current !== query.toString()) {
      previousQuery.current = query.toString();
      if (section && query.has("mau")) openSample();
      else if (section && query.has("moi") && result) {
        task.current++;
        setResult(undefined);
        editing(undefined);
        write("");
      } else if (section && !result && current && !query.has("moi"))
        setResult(current);
      if (query.has("an")) hide(true);
    }
    open("");
    filter("");
    chooseCategory(groups[0]);
    notify("");
  }, [path, query]);
  // An asynchronous import must not overwrite edits made while reading the file.
  const vaultSnapshot = loaded.current.vault;
  function update(next: Vault, repair = false) {
    if (!key) return false;
    if (skipped && !repair && next !== empty) {
      report("Hãy xử lý các hồ sơ lỗi trước khi lưu.");
      window.scrollTo(0, 0);
      return false;
    }
    try {
      if (localStorage.getItem(key) !== vaultSnapshot) {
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
      setSkipped(0);
      report("");
      notify("Đã cập nhật kho trên máy.");
      return true;
    } catch {
      report("Chưa lưu được. Kiểm tra dung lượng và giới hạn 100 hồ sơ.");
      return false;
    }
  }
  async function exportProfile() {
    if (!result || !(await allowed("export_vault"))) return;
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
  async function save(profile: Profile) {
    if (!user) {
      showLogin();
      return false;
    }
    if (!(await allowed("store_profiles"))) return false;
    const old = vault.profiles.find((v) => v.id === profile.id);
    const saved = {
      ...profile,
      note: old?.note ?? profile.note,
      favorite: old?.favorite || false,
    };
    return update({
      ...vault,
      profiles: [saved, ...vault.profiles.filter((p) => p.id !== profile.id)],
    });
  }
  async function finishBirth(next: Result) {
    const editingSaved =
      edit?.id === next.profile.id &&
      vault.profiles.some((p) => p.id === edit.id);
    if (editingSaved && !(await save(next.profile))) return;
    show(next);
    navigateTo(
      "/ho-so?xem=" + (query.get("xem") || (next.chart ? "tu-vi" : "am-lich")),
      true,
    );
  }
  async function compare(profiles: Profile[]) {
    try {
      const request = ++task.current;
      const results = await Promise.all(profiles.map(calculate));
      if (request !== task.current) return;
      comparison = results;
      navigateTo("/so-sanh?doc=1");
    } catch {
      report("Chưa tính được đủ các hồ sơ đã chọn.");
    }
  }
  async function importLegacy() {
    if (
      !user ||
      !(await ask({
        title: "Nhập dữ liệu demo?",
        description:
          "Chỉ sao chép vào kho trống trên trình duyệt này. Tài liệu được nhập ở trạng thái tắt.",
        action: "Nhập dữ liệu",
      }))
    )
      return;
    try {
      const rawVault =
        loaded.current.vault === null && localStorage.getItem(legacyVaultKey);
      const rawDocs =
        loaded.current.docs === null &&
        localStorage.getItem(legacyKnowledgeKey);
      const previous = rawVault
        ? vaultSchema.parse(JSON.parse(rawVault))
        : null;
      const items = rawDocs ? documents.parse(JSON.parse(rawDocs)) : [];
      if (previous?.profiles.length && !(await allowed("store_profiles")))
        return;
      if (previous?.innate_traits && !(await allowed("store_innate_traits")))
        return;
      if (previous && !update(previous)) return;
      if (
        items.length &&
        !changeDocs([
          ...docs,
          ...items.map((item) => ({ ...item, shared: false, active: false })),
        ])
      )
        return;
      setLegacy(false);
      notify("Đã nhập dữ liệu demo trên máy.");
    } catch {
      report("Chưa đọc được dữ liệu demo. Hãy kiểm tra kho cũ.");
    }
  }
  function changeDocs(next: Documents) {
    const shared = path === "/kien-thuc" && query.get("chung") === "1";
    if (!knowledgeKey || (shared && !admin)) return false;
    const storageKey = shared ? sharedKey : knowledgeKey;
    const snapshot = shared ? sharedSnapshot.current : loaded.current.docs;
    try {
      if (localStorage.getItem(storageKey) !== snapshot) {
        report("Thư viện đã thay đổi. Tải lại trước khi ghi.");
        return false;
      }
      const text = JSON.stringify(
        documents.parse(next.filter((d) => d.shared === shared)),
      );
      localStorage.setItem(storageKey, text);
      if (shared) sharedSnapshot.current = text;
      else loaded.current.docs = text;
      setDocs(next);
      if (admin)
        try {
          deXuatTuThuVien(
            next
              .filter(
                (d) =>
                  d.shared &&
                  d.active &&
                  !docs.some(
                    (prev) =>
                      prev.text === d.text &&
                      prev.shared &&
                      prev.active &&
                      prev.scope === d.scope,
                  ),
              )
              .map((d) => ({
                id: d.scope,
                ten: "Tài liệu chung",
                cach_xem: [d.scope === "all" ? "tat-ca" : d.scope],
              })),
          );
        } catch {
          report("Đã lưu tài liệu nhưng chưa gửi được đề xuất bài học.");
          return true;
        }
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
    sampleId = undefined;
    setResult(undefined);
    editing(profile);
    window.scrollTo(0, 0);
    write(text);
    open("");
    report("");
    if (path !== "/ho-so") {
      prepare(profile ? { edit: profile } : { text });
      router.push("/ho-so?moi=1");
    } else navigateTo("/ho-so?moi=1", true);
  }
  const profiles = user && (
    <Profiles
      vault={vault}
      choosing={path === "/so-sanh"}
      hidden={hidden}
      update={update}
      load={(p) => void load(p)}
      edit={(p) => enter("", p)}
      compare={compare}
    />
  );
  const assistant = result && (
    <Assistant
      slug={system[0]}
      key={JSON.stringify([
        result.profile.id,
        system[0],
        result.profile.birth.viewYear,
        result.profile.calc_options,
        hidden,
      ])}
      result={result}
      rows={rows}
      docs={relevant}
      enter={(v) => enter(v)}
    />
  );
  const menu = shortcuts.filter(
    (item) =>
      (admin || item.href !== "/quan-tri") &&
      (category === groups[0] || category === item.group) &&
      plain(item.name).includes(plain(search)),
  );
  const controls = (
    <div className="lbs-row lbs-tools">
      <button onClick={() => hide(!hidden)}>
        {hidden ? <Eye size={15} /> : <EyeOff size={15} />}
        {hidden ? "Hiện tên" : "Ẩn tên"}
      </button>
      <button onClick={() => window.print()}>
        <Printer size={15} />
        In / PDF
      </button>
      {section && result && (
        <details>
          <summary>Thêm …</summary>
          <div>
            <button onClick={() => enter("", result.profile)}>
              Sửa thông tin sinh
            </button>
            <Link href="/lap-la-so">Lập lá số mới</Link>
            <Link href="/so-sanh">So sánh</Link>
            <button onClick={exportProfile}>Tải hồ sơ .lbs</button>
            <Link href={reportHref}>Luận giải và in</Link>
          </div>
        </details>
      )}
    </div>
  );
  const accountPages = ["/tai-khoan", "/ca-nhan", "/ca-nhan-hoa", "/kien-thuc"];
  return (
    <DockContext.Provider value={{ slot, open }}>
      <div
        className="lbs"
        data-disabled={prefs.dock === "an"}
        data-font={prefs.font}
        data-dock={prefs.dock === "tu-an" && collapsed ? "an" : prefs.dock}
      >
        {dialog}
        <header className="lbs-top">
          <Link className="lbs-brand" href="/" aria-label="Tinh Bàn, trang chủ">
            <ArmillaryMark size={29} />
            Tinh Bàn
          </Link>
          <nav aria-label="Điều hướng Tinh Bàn">
            {navigation.map(([href, name]) => (
              <Link
                key={href}
                href={href === "/ho-so" && section && result ? chartHref : href}
                aria-current={path === href ? "page" : undefined}
              >
                {name}
              </Link>
            ))}
            <button
              className="lbs-desktop-assistant"
              onClick={() => open("Trợ lý")}
            >
              <MessageCircle size={16} /> Trợ lý
            </button>
            <button className="lbs-desktop-menu" onClick={() => open("Menu")}>
              <Menu size={16} /> Menu
            </button>
          </nav>
          <Link
            className="lbs-back"
            href={target[0]}
            aria-label={"Quay lại " + target[1]}
          >
            <ChevronLeft size={16} />
            <span>{target[1]}</span>
          </Link>
          {target[0] !== "/" && (
            <Link className="lbs-home" href="/" aria-label="Về trang chủ">
              <Home size={18} />
            </Link>
          )}
          <strong>{title}</strong>
          <div>
            <button aria-label="Tìm" onClick={() => open("Tìm")}>
              <Search />
            </button>
            <button aria-label="Trạng thái" onClick={() => open("Trạng thái")}>
              <Info />
            </button>
            {path === "/ca-nhan-hoa" ? (
              <button
                className="lbs-settings-menu"
                aria-label="Mở menu"
                onClick={() => open("Menu")}
              >
                <Menu />
              </button>
            ) : (
              <Link href="/ca-nhan-hoa" aria-label="Cài đặt">
                <Settings />
              </Link>
            )}
            {user ? (
              <Link
                className="lbs-account-link"
                href="/tai-khoan"
                aria-current={path === "/tai-khoan" ? "page" : undefined}
              >
                <User /> Tài khoản
              </Link>
            ) : (
              <button
                className="lbs-account-link"
                aria-label="Đăng nhập"
                onClick={showLogin}
              >
                <User /> Đăng nhập
              </button>
            )}
          </div>
        </header>
        <div className="lbs-content">
          {skipped > 0 && (
            <section className="lbs-card">
              <p role="alert">
                Đang mở kho ở chế độ chỉ đọc. Có {skipped} hồ sơ lỗi hoặc trùng
                mã.
              </p>
              <div className="lbs-row">
                <button
                  onClick={async () => {
                    if (vaultSnapshot && (await allowed("export_vault")))
                      download(vaultSnapshot, "kho-goc.lbs");
                  }}
                >
                  Tải bản gốc
                </button>
                <button
                  onClick={async () => {
                    if (
                      (await allowed("store_profiles")) &&
                      (await ask({
                        title: "Chỉ giữ hồ sơ hợp lệ?",
                        description:
                          "Thao tác này loại bỏ " +
                          skipped +
                          " hồ sơ lỗi hoặc trùng mã khỏi kho trên máy.",
                        action: "Sửa kho",
                        destructive: true,
                      }))
                    )
                      update(vault, true);
                  }}
                >
                  Sửa kho
                </button>
              </div>
            </section>
          )}
          {storageError && <p role="alert">{storageError}</p>}
          {error && <p role="alert">{error}</p>}
          {message && <p role="status">{message}</p>}
          {ready && needsLogin && (
            <section className="lbs-card lbs-access">
              <h1>{title}</h1>
              <h2>Đăng nhập để tiếp tục</h2>
              <p>
                Dùng tài khoản Tinh Bàn để mở mục này. Bạn vẫn có thể lập và xem
                lá số với tư cách khách.
              </p>
              <div className="lbs-row">
                <button className="primary" onClick={showLogin}>
                  Đăng nhập
                </button>
                <Link href="/ho-so">Xem lá số</Link>
              </div>
            </section>
          )}
          {ready && !needsLogin && (
            <>
              <SelectionHelp result={result} slug={system[0]} />
              {path === "/cong-dong" && <Community />}
              {path === "/lap-la-so" && (
                <div className="standalone">
                  <Birth360
                    onRead={(v) => {
                      show(v);
                      router.push(
                        "/ho-so?xem=" + (v.chart ? "tu-vi" : "am-lich"),
                      );
                    }}
                  />
                </div>
              )}
              {path === "/ngay-tot" && (
                <Calendar
                  key={query.get("lich")}
                  initial={query.get("lich") || "am"}
                  birthYear={result?.dates.lunar.year}
                />
              )}
              {path === "/tu-dien" && (
                <Dictionary
                  key={query.get("q")}
                  result={result}
                  initial={query.get("q") || ""}
                />
              )}
              {path === "/ca-nhan-hoa" && <Personalization apply={apply} />}
              {path === "/chuyen-de" && (
                <section className="lbs-card">
                  <h1>Chuyên đề</h1>
                  {result ? (
                    <Topics result={result} />
                  ) : (
                    <div className="lbs-empty">
                      <p>Chọn một lá số để xem các chuyên đề theo năm.</p>
                      <Link
                        href={vault.profiles.length ? "/ca-nhan" : "/lap-la-so"}
                      >
                        {vault.profiles.length ? "Chọn hồ sơ" : "Lập lá số"}
                        <ChevronRight size={16} />
                      </Link>
                    </div>
                  )}
                </section>
              )}
              {section && !result && (
                <>
                  {path === "/ho-so" && !edit && !draft && (
                    <Guide replay={query.has("huong-dan")} />
                  )}
                  <div className="lbs-entry">
                    <div className="lbs-intro">
                      <div className="lbs-sky-title">
                        Tinh Bàn <span>360°</span>
                      </div>
                      <h1>Nhập một lần, xem đủ {total} cách</h1>
                      <p>
                        {systems.length} cách theo ngày sinh và {traits.length}{" "}
                        phần Tự soi bẩm sinh
                      </p>
                      <ArmillaryBanner />
                      <button
                        className="lbs-example"
                        onClick={() =>
                          navigateTo(
                            chartLink("/ho-so", system[0], true, hidden),
                          )
                        }
                      >
                        Xem thử bằng dữ liệu mẫu <ArrowUpRight size={17} />
                      </button>
                    </div>
                    <Birth360
                      key={edit?.id || draft}
                      previous={edit}
                      initial={draft}
                      saved={vault.profiles.some((p) => p.id === edit?.id)}
                      onRead={finishBirth}
                    />
                  </div>
                  <nav className="feature-links">
                    <Link href="/tu-dien">Từ điển</Link>
                    <Link href="/ngay-tot">Ngày tốt</Link>
                    <Link href="/cong-dong">Cộng đồng</Link>
                  </nav>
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
                  <section className="lbs-card lbs-result">
                    <aside className="lbs-overview">
                      <div className="lbs-row lbs-title">
                        <h1>
                          {hidden
                            ? "Hồ sơ"
                            : result.profile.birth.name || "Lá số của bạn"}
                        </h1>
                        <button
                          className="primary"
                          onClick={() => save(result.profile)}
                        >
                          <Bookmark size={15} />
                          Lưu hồ sơ
                        </button>
                      </div>
                      {!hidden && (
                        <p>
                          {formatDate(result.dates.solar)} ·{" "}
                          {result.profile.mode === "unknown"
                            ? "Chưa biết giờ"
                            : result.profile.time || result.dates.hourName}{" "}
                          {result.profile.place && " · " + result.profile.place}
                        </p>
                      )}
                      {controls}
                      <details className="lbs-help" open={query.has("hoi")}>
                        <summary>
                          <MessageCircle size={17} />
                          Hỏi trợ lý
                          <ChevronRight size={16} />
                        </summary>
                        {assistant}
                      </details>
                      <div className="lbs-picker">
                        <FormSelect
                          aria-label="Cách xem"
                          value={system[0]}
                          onValueChange={(value) =>
                            navigateTo(
                              value.startsWith("/")
                                ? value
                                : chartLink("/ho-so", value, sample, hidden),
                            )
                          }
                        >
                          {["Tử Vi", "Phương Đông", "Phương Tây"].map(
                            (group) => (
                              <SelectGroup key={group}>
                                <SelectLabel>{group}</SelectLabel>
                                {systems
                                  .filter((s) => s[2] === group)
                                  .map(([id, name]) => (
                                    <SelectItem key={id} value={id}>
                                      {name}
                                    </SelectItem>
                                  ))}
                              </SelectGroup>
                            ),
                          )}
                          <SelectGroup>
                            <SelectLabel>Tra cứu</SelectLabel>
                            <SelectItem value="/chuyen-de">
                              Chuyên đề
                            </SelectItem>
                            <SelectItem value="/tu-dien">Từ điển</SelectItem>
                          </SelectGroup>
                          <SelectGroup>
                            <SelectLabel>Lịch</SelectLabel>
                            <SelectItem value="/ngay-tot">Ngày tốt</SelectItem>
                            {LICH.map((l) => (
                              <SelectItem
                                key={l.id}
                                value={"/ngay-tot?lich=" + l.id}
                              >
                                {l.id === "am" ? "Lịch âm xem ngày" : l.ten}
                              </SelectItem>
                            ))}
                          </SelectGroup>
                          <SelectGroup>
                            <SelectLabel>Bẩm sinh</SelectLabel>
                            {traits.map((t) => (
                              <SelectItem
                                key={t}
                                value={"/tu-soi?phan=" + encodeURIComponent(t)}
                              >
                                {t}
                              </SelectItem>
                            ))}
                          </SelectGroup>
                        </FormSelect>
                        <span>{total} cách xem</span>
                      </div>
                      <Link href="/kien-thuc" className="lbs-library">
                        <LibraryBig size={17} />
                        <span>
                          AI dùng {relevant.length} tài liệu khi phân tích · Thư
                          viện kiến thức
                        </span>
                      </Link>
                    </aside>
                    <div className="lbs-reading">
                      <h2 className="lbs-print">{system[1]}</h2>
                      {!hidden && result.difference && (
                        <p>{result.difference}</p>
                      )}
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
                          openCopy={(copy) => {
                            show(copy);
                            navigateTo(
                              chartLink("/ho-so", "tu-vi", false, hidden),
                            );
                          }}
                        />
                      ) : (
                        <article key={system[0]}>
                          <h2>{system[1]}</h2>
                          <MobileDock
                            active={1}
                            items={[
                              {
                                name: "Cách xem",
                                icon: List,
                                select: () =>
                                  document
                                    .querySelector<HTMLButtonElement>(
                                      '.lbs-overview [aria-label="Cách xem"]',
                                    )
                                    ?.click(),
                              },
                              {
                                name: "Kết quả",
                                icon: BookOpen,
                                select: () =>
                                  document
                                    .querySelector(".lbs-reading")
                                    ?.scrollIntoView(),
                              },
                              {
                                name: "Mệnh thư",
                                icon: BookMarked,
                                select: () =>
                                  document
                                    .querySelector<HTMLButtonElement>(
                                      ".lbs-reading .open-book",
                                    )
                                    ?.click(),
                              },
                              {
                                name: "Luận giải",
                                icon: ScrollText,
                                select: () => router.push(reportHref),
                              },
                            ]}
                          />
                          <ReadingBook
                            title={system[1]}
                            result={result}
                            hidden={hidden}
                            lines={rows}
                          />
                          {(!hidden || system[0] !== "than-so") && (
                            <Diagram id={system[0]} result={result} />
                          )}
                          <ReadingLines
                            lines={rows}
                            result={result}
                            group={system[2]}
                          />
                        </article>
                      )}
                    </div>
                  </section>
                </>
              )}
              {comparing ? (
                <>
                  {controls}
                  <Compare results={comparison} hidden={hidden} />
                  <Link href="/so-sanh">Chọn lại hồ sơ</Link>
                </>
              ) : (
                (path === "/so-sanh" || path === "/ca-nhan") && profiles
              )}
              {path === "/ca-nhan" && user && (
                <>
                  {legacy && (
                    <section className="lbs-card">
                      <h2>Dữ liệu demo trên máy</h2>
                      <p>
                        Chỉ nhập nếu hồ sơ và tài liệu demo trên trình duyệt này
                        là của bạn.
                      </p>
                      <button onClick={importLegacy}>Nhập dữ liệu demo</button>
                    </section>
                  )}
                  <ConsentSettings subject={user.subject} />
                </>
              )}
              {path === "/tu-soi" && (
                <>
                  <MobileDock
                    active={trait}
                    items={traits.map((name, i) => ({
                      name,
                      icon: [ScanFace, Hand, Fingerprint, Signature][i],
                      select: () => {
                        navigateTo(
                          "/tu-soi?phan=" + encodeURIComponent(name),
                          true,
                        );
                        window.scrollTo(0, 0);
                      },
                    }))}
                  />
                  <Traits
                    initial={vault.innate_traits?.features || {}}
                    index={trait}
                    change={(i) =>
                      navigateTo(
                        "/tu-soi?phan=" + encodeURIComponent(traits[i]),
                        true,
                      )
                    }
                    save={async (features) => {
                      if (!user) return showLogin();
                      if (await allowed("store_innate_traits"))
                        update({
                          ...vault,
                          innate_traits: {
                            storage: "text_choices_only",
                            features,
                          },
                        });
                    }}
                  />
                </>
              )}
              {accountPages.includes(path) && (
                <MobileDock
                  active={accountPages.indexOf(path)}
                  items={accountPages.map((href, i) => ({
                    name: ["Tài khoản", "Hồ sơ", "Cá nhân hóa", "Kiến thức"][i],
                    icon: [User, UserRound, Settings, LibraryBig][i],
                    select: () => {
                      if (path === href) window.scrollTo(0, 0);
                      else router.push(href);
                    },
                  }))}
                />
              )}
              {path === "/kien-thuc" && (
                <Library
                  docs={docs}
                  update={changeDocs}
                  admin={admin}
                  shared={query.get("chung") === "1"}
                  onChangeLibrary={(shared) =>
                    navigateTo(
                      shared ? "/kien-thuc?chung=1" : "/kien-thuc",
                      true,
                    )
                  }
                />
              )}
              {path === "/tai-khoan" && (
                <section className="lbs-card lbs-account">
                  <h1>Tài khoản</h1>
                  <div className="lbs-split">
                    <div className="account-session">
                      {user ? (
                        <>
                          <div>
                            <h2>{user.name}</h2>
                            <p>{user.email}</p>
                          </div>
                          <LockSettings />
                        </>
                      ) : (
                        <div>
                          <h2>Bạn đang dùng chế độ khách</h2>
                          <p>
                            Đăng nhập để lưu hồ sơ và tài liệu riêng trên trình
                            duyệt này.
                          </p>
                          <button className="primary" onClick={showLogin}>
                            Đăng nhập
                          </button>
                        </div>
                      )}
                    </div>
                    <nav className="lbs-list" aria-label="Mục tài khoản">
                      <Link href="/ca-nhan-hoa">
                        <Settings size={18} />
                        Cá nhân hóa {prefs.display && "· " + prefs.display}
                        <ChevronRight size={16} />
                      </Link>
                      <Link href="/ca-nhan">
                        <UserRound size={18} />
                        Hồ sơ của tôi
                        <ChevronRight size={16} />
                      </Link>
                      <Link href="/kien-thuc">
                        <LibraryBig size={18} />
                        Thư viện kiến thức
                        <ChevronRight size={16} />
                      </Link>
                      {admin && (
                        <Link href="/quan-tri">
                          <Settings2 size={18} />
                          Quản trị
                          <ChevronRight size={16} />
                        </Link>
                      )}
                      <Link href="/ho-so?moi=1&huong-dan=1">
                        <Compass size={18} />
                        Xem lại hướng dẫn Tinh Bàn 360
                        <ChevronRight size={16} />
                      </Link>
                      <Link href="/huong-dan">
                        <BookMarked size={18} />
                        Cách đọc lá số
                        <ChevronRight size={16} />
                      </Link>
                    </nav>
                  </div>
                  {user && (
                    <button
                      className="account-exit"
                      onClick={async () => {
                        try {
                          await logout();
                          if (device.enabled) device.lock();
                          router.replace("/");
                        } catch {
                          report("Chưa đăng xuất được. Hãy thử lại.");
                        }
                      }}
                    >
                      <LogOut size={16} />
                      Đăng xuất
                    </button>
                  )}
                </section>
              )}
              {path === "/quan-tri" && (
                <section className="lbs-card">
                  <h1>Quản trị demo</h1>
                  {admin ? (
                    <Admin
                      profiles={vault.profiles.length}
                      docs={docs.length}
                    />
                  ) : (
                    <Link href="/tai-khoan">
                      Tài khoản này chưa có quyền quản trị. Về tài khoản
                    </Link>
                  )}
                </section>
              )}
            </>
          )}
        </div>
        <div ref={setSlot} className="lbs-slot" />
        <nav className="lbs-dock" aria-label="Lối tắt">
          <Link href="/">
            <Home />
            Trang chủ
          </Link>
          <Link
            href="/lap-la-so"
            aria-current={path === "/lap-la-so" ? "page" : undefined}
          >
            <SquarePen />
            Lập lá số
          </Link>
          <Link
            href={section && result ? chartHref : "/ho-so"}
            aria-current={path === "/ho-so" ? "page" : undefined}
          >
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
          <Link
            href="/tai-khoan"
            onClick={(e) => {
              if (!user) {
                e.preventDefault();
                showLogin();
              }
            }}
            aria-current={path === "/tai-khoan" ? "page" : undefined}
          >
            <User />
            {user ? "Tài khoản" : "Đăng nhập"}
          </Link>
        </nav>
        <Dialog
          open={!!popup}
          onOpenChange={(v) => {
            if (!v) {
              open("");
              filter("");
              chooseCategory(groups[0]);
            }
          }}
        >
          <DialogContent className="lbs-popup" aria-describedby={undefined}>
            <DialogTitle>{popup}</DialogTitle>
            {popup === "Trạng thái" ? (
              <p>
                {online ? "Có mạng" : "Ngoại tuyến"} ·{" "}
                {offline
                  ? "Đã tải bản ngoại tuyến"
                  : "Chưa sẵn sàng ngoại tuyến"}{" "}
                · Khóa trang {device.enabled ? "đang bật" : "đang tắt"} ·{" "}
                {vault.profiles.length} hồ sơ · {docs.length} tài liệu · {total}{" "}
                cách xem
              </p>
            ) : popup === "Trợ lý" ? (
              assistant || (
                <div className="lbs-list">
                  <Link href="/lap-la-so">
                    Nhập thông tin sinh để hỏi trợ lý
                  </Link>
                  <Link href="/ho-so?mau=1&hoi=1" onClick={() => open("")}>
                    Hỏi thử với lá số mẫu
                  </Link>
                </div>
              )
            ) : (
              <>
                <Input
                  aria-label="Tìm tính năng"
                  placeholder="Tìm tính năng…"
                  value={search}
                  onChange={(e) => filter(e.target.value)}
                />
                <div
                  className="lbs-groups"
                  role="group"
                  aria-label="Nhóm tính năng"
                >
                  {groups.map((group) => (
                    <button
                      key={group}
                      aria-pressed={category === group}
                      onClick={() => chooseCategory(group)}
                    >
                      {group}
                    </button>
                  ))}
                </div>
                <div className="lbs-list">
                  {!menu.length && <p>Chưa tìm thấy mục phù hợp.</p>}
                  {menu.map(({ href, name }) => (
                    <Link
                      key={href}
                      href={href}
                      onClick={() => {
                        open("");
                        if (href.startsWith(path + "?")) window.scrollTo(0, 0);
                      }}
                    >
                      {name}
                      <ChevronRight size={16} />
                    </Link>
                  ))}
                </div>
              </>
            )}
          </DialogContent>
        </Dialog>
      </div>
    </DockContext.Provider>
  );
}
class PageBoundary extends Component<{ children: ReactNode }> {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  render() {
    if (!this.state.failed) return this.props.children;
    return (
      <div className="lbs">
        <div className="lbs-content">
          <section className="lbs-card">
            <h1>Chưa mở được trang</h1>
            <p role="alert">
              Bạn có thể tải lại hoặc quay về Tinh Bàn để chọn mục khác.
            </p>
            <div className="lbs-row">
              <button onClick={() => window.location.reload()}>Tải lại</button>
              <Link href="/ho-so?moi=1">Về Tinh Bàn</Link>
            </div>
          </section>
        </div>
      </div>
    );
  }
}
export default function Screen() {
  const path = usePathname();
  const { user, resetKey } = useAccount();
  if (user === undefined) return <p role="status">Đang mở Tinh Bàn…</p>;
  return (
    <Suspense fallback={<p>Đang mở Tinh Bàn…</p>}>
      <DeviceGate>
        <PageBoundary
          key={JSON.stringify([
            path,
            resetKey,
            privatePages.has(path) && user?.subject,
          ])}
        >
          <Workspace />
        </PageBoundary>
      </DeviceGate>
    </Suspense>
  );
}
