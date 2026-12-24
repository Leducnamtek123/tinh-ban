"use client";
import { useConfirmation } from "./confirmation";
import { Input } from "../ui/input";
import { FormSelect } from "../ui/form-select";
import { SelectItem, SelectGroup, SelectLabel } from "../ui/select";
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
  key,
  knowledgeKey,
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
import "./workspace.css";
import "./features.css";

const pages = [
  ["/lap-la-so", "Lập lá số"],
  ["/tu-dien", "Từ điển"],
  ["/ngay-tot", "Ngày tốt"],
  ["/chuyen-de", "Chuyên đề"],
  ["/ca-nhan-hoa", "Cá nhân hóa"],
  ["/cong-dong", "Cộng đồng"],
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
  ["/ho-so?mau=1", "Lá số mẫu"],
];
const navigation = pages.filter(([href]) =>
  ["/ho-so", "/tu-soi", "/so-sanh", "/kien-thuc", "/ca-nhan"].includes(href),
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
let comparison: Result[] = [];
let administrator = false;

function Workspace() {
  const { allowed, dialog } = useConfirmation();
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
  const [storageError, setStorageError] = useState("");
  const [ready, start] = useState(false);
  const [hidden, hide] = useState(query.has("an"));
  const [prefs, apply] = useState(preferences);
  const [collapsed, collapse] = useState(false);
  useEffect(() => {
    if (prefs.dock !== "tu-an") return;
    let previous = window.scrollY;
    function scroll() {
      collapse(window.scrollY > 90 && window.scrollY > previous);
      previous = window.scrollY;
    }
    window.addEventListener("scroll", scroll, { passive: true });
    return () => window.removeEventListener("scroll", scroll);
  }, [prefs.dock]);
  const [admin, role] = useState(false);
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
    if (!result) window.scrollTo(0, 0);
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
    let latest: Profile | undefined;
    try {
      const raw = localStorage.getItem(key);
      const saved = vaultSchema.parse(JSON.parse(raw || "null") || empty);
      loaded.current.vault = raw;
      setVault(saved);
      latest = saved.profiles[0];
    } catch {
      setStorageError(
        "Không đọc được kho hồ sơ trên máy. Kiểm tra kho trước khi lưu.",
      );
    }
    try {
      const source = localStorage.getItem(knowledgeKey);
      setDocs(documents.parse(JSON.parse(source || "[]")));
      loaded.current.docs = source;
    } catch {
      setStorageError((previous) =>
        [previous, "Không đọc được thư viện kiến thức trên máy."]
          .filter(Boolean)
          .join(" "),
      );
    }
    const savedPrefs = preferences();
    apply(savedPrefs);
    if (savedPrefs.hidden) hide(true);
    if (section) incoming.current ??= consume();
    const entry = incoming.current;
    if (section && query.has("mau")) void load(fromBirth(example), false);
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
    chooseCategory(groups[0]);
    notify("");
  }, [path, query]);
  // An asynchronous import must not overwrite edits made while reading the file.
  const vaultSnapshot = loaded.current.vault;
  function update(next: Vault) {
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
  async function save() {
    if (!result || !(await allowed("store_profiles"))) return;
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
  const profiles = (
    <Profiles
      vault={vault}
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
    <div
      className="lbs"
      data-font={prefs.font}
      data-dock={prefs.dock === "tu-an" && collapsed ? "an" : prefs.dock}
    >
      {dialog}
      <header className="lbs-top">
        <Link className="lbs-brand" href="/">
          <ArmillaryMark size={29} />
          Tinh Bàn
        </Link>
        <nav aria-label="Điều hướng Tinh Bàn">
          {navigation.map(([href, name]) => (
            <Link
              key={href}
              href={href}
              aria-current={path === href ? "page" : undefined}
            >
              {name}
            </Link>
          ))}
        </nav>
        <Link className="lbs-back" href={target[0]} aria-label={target[1]}>
          <ChevronLeft size={16} />
          <span>{target[1]}</span>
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
      </header>
      <div className="lbs-content">
        {storageError && <p role="alert">{storageError}</p>}
        {error && <p role="alert">{error}</p>}
        {message && <p role="status">{message}</p>}
        {ready && (
          <>
            <SelectionHelp slug={system[0]} />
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
              <Dictionary result={result} initial={query.get("q") || ""} />
            )}
            {path === "/ca-nhan-hoa" && <Personalization apply={apply} />}
            {path === "/chuyen-de" && (
              <section className="lbs-card">
                <h1>Chuyên đề</h1>
                {result ? (
                  <Topics result={result} />
                ) : (
                  <Link href="/lap-la-so">Lập lá số để xem chuyên đề</Link>
                )}
              </section>
            )}
            {section && !result && (
              <>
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
                      onClick={() => load(fromBirth(example))}
                    >
                      Xem thử bằng dữ liệu mẫu <ArrowUpRight size={17} />
                    </button>
                  </div>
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
                </div>
                {path === "/ho-so" && !edit && !draft && (
                  <Guide replay={query.has("huong-dan")} />
                )}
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
                      <button className="primary" onClick={save}>
                        <Bookmark size={15} />
                        Lưu hồ sơ
                      </button>
                    </div>
                    {!hidden && (
                      <p>
                        {formatDate(result.dates.solar)} ·{" "}
                        {result.profile.mode === "unknown"
                          ? "Chưa biết giờ"
                          : result.profile.time || result.chart?.hourName}{" "}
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
                              : "/ho-so?xem=" + value,
                          )
                        }
                      >
                        {["Tử Vi", "Phương Đông", "Phương Tây"].map((group) => (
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
                        ))}
                        <SelectGroup>
                          <SelectLabel>Tra cứu</SelectLabel>
                          <SelectItem value="/chuyen-de">Chuyên đề</SelectItem>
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
                        <ReadingBook
                          title={system[1]}
                          result={result}
                          hidden={hidden}
                          lines={rows}
                        />
                        <Diagram id={system[0]} result={result} />
                        <Lines lines={rows} />
                      </article>
                    )}
                  </div>
                </section>
              </>
            )}
            {path === "/so-sanh" &&
            query.has("doc") &&
            comparison.length > 0 ? (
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
                save={async (features) => {
                  if (await allowed("store_innate_traits"))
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
                  <FormSelect
                    aria-label="Vai trò"
                    value={admin ? "admin" : "user"}
                    onValueChange={(value) => {
                      administrator = value === "admin";
                      role(administrator);
                    }}
                  >
                    <SelectItem value="user">Thành viên</SelectItem>
                    <SelectItem value="admin">Quản trị</SelectItem>
                  </FormSelect>
                </label>
                <Link href="/ca-nhan-hoa">
                  <Settings />
                  Cá nhân hóa {prefs.display && "· " + prefs.display}
                  <ChevronRight />
                </Link>
                <LockSettings />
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
                <button
                  onClick={() => {
                    current = undefined;
                    comparison = [];
                    administrator = false;
                    if (device.enabled) device.lock();
                    router.push("/");
                  }}
                >
                  <LogOut size={16} />
                  Thoát phiên demo
                </button>
              </section>
            )}
            {path === "/quan-tri" && (
              <section className="lbs-card">
                <h1>Quản trị demo</h1>
                {admin ? (
                  <Admin profiles={vault.profiles.length} docs={docs.length} />
                ) : (
                  <Link href="/tai-khoan">
                    Chọn vai trò quản trị trong tài khoản demo
                  </Link>
                )}
              </section>
            )}
          </>
        )}
      </div>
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
          href="/ho-so"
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
          aria-current={path === "/tai-khoan" ? "page" : undefined}
        >
          <User />
          Tài khoản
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
                  <Link key={href} href={href} onClick={() => open("")}>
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
