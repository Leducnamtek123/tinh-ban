import { test, expect, type Page } from "@playwright/test";
import { readFile } from "node:fs/promises";
import { timMuc } from "../lib/lbs/dictionary/tu-dien";
import { fromBirth } from "../lib/lbs/systems";
import { registerMember, mockAdminSession } from "./account";
import { readVault } from "../lib/lbs/vault";
import { parseTimeline, timelineJson, type NguoiLq } from "../lib/lbs/related";
import { example } from "../lib/types";

async function choose(page: Page, label: string, name: string) {
  await page.getByRole("combobox", { name: label, exact: true }).click();
  await page.getByRole("option", { name, exact: true }).click();
}
test("calendar validates dates and shows festivals across calendar systems", async ({
  page,
}) => {
  for (const [id, date, festival] of [
    ["thien-chua", "5/4/2026", "Lễ Phục Sinh"],
    ["hoi-giao", "18/2/2026", "1 Ramadan"],
    ["an-do", "8/11/2026", "Diwali"],
  ]) {
    await page.goto("/ngay-tot?lich=" + id);
    await page.getByLabel("Ngày cần xem").fill(date);
    await page.getByRole("button", { name: "Xem", exact: true }).click();
    await expect(page.locator(".calendar-layout")).toContainText(festival);
  }
  await page.getByLabel("Ngày cần xem").fill("31/2/2026");
  await page.getByRole("button", { name: "Xem", exact: true }).click();
  await expect(page.locator("#day-error")).toBeVisible();
});
test("all secondary stars resolve to their own dictionary entry", async ({
  page,
}) => {
  await page.goto("/ho-so?mau=1");
  const stars = page.locator(".inscription-minor [data-term]");
  await expect(stars).toHaveCount(79);
  const names = await stars.allTextContents();
  expect(new Set(names).size).toBe(79);
  for (const name of names) expect(timMuc(name)?.ten).toBe(name);
  await page.locator('.inscription-minor [data-term="Đào Hoa"]').click();
  await expect(page.getByRole("dialog")).toContainText("Trên lá số đang xem");
  await page.goto("/tu-dien");
  await page.getByLabel("Tra từ").fill("dao hoa");
  await expect(page.locator(".term-list")).toContainText("Đào Hoa");
});
test("book exports only selected pages and hides identity", async ({
  page,
}) => {
  await page.goto("/ho-so?mau=1&an=1");
  await page.getByRole("button", { name: "Mệnh thư" }).click();
  expect(
    await page.locator(".lbs-pages article").count(),
  ).toBeGreaterThanOrEqual(50);
  await page.locator(".book-export summary").click();
  await choose(page, "Phạm vi xuất", "Khoảng trang");
  await page.getByLabel("Đến trang").fill("0");
  await expect(page.getByText("Tải HTML")).toBeDisabled();
  await page.getByLabel("Đến trang").fill("2");
  const download = page.waitForEvent("download");
  await page.getByText("Tải HTML").click();
  const html = await readFile(await (await download).path(), "utf8");
  expect(html.match(/<article /g)).toHaveLength(2);
  expect(html).not.toContain(example.name);
  expect(html).not.toContain("15/05/1990");
});
test("period and topic export requires consent and strips identifiers", async ({
  page,
}) => {
  await page.goto("/ho-so?mau=1");
  await choose(page, "Cách xem", "Chuyên đề");
  await expect(page.locator(".period-switch button")).toHaveCount(4);
  await page.getByText("Tuần này", { exact: true }).click();
  await page.getByText("Dữ liệu cho AI, bot và agent").click();
  await page
    .getByLabel("Bổ sung thông tin")
    .fill(example.name + " 15/05/1990 08:30");
  await page.getByText("Thêm văn bản", { exact: true }).click();
  await expect(page.getByText("Tải gói JSON")).toBeDisabled();
  await page.getByRole("checkbox", { name: /Cho phép dùng/ }).check();
  const download = page.waitForEvent("download");
  await page.getByText("Tải gói JSON").click();
  const json = await readFile(await (await download).path(), "utf8");
  expect(json).not.toContain(example.name);
  expect(json).not.toContain("15/05/1990");
  expect(JSON.parse(json).ranh_do.length).toBeGreaterThan(0);
  expect(JSON.parse(json).nhan).toContain("Tuần này");
});
test("demo moderation and global AI pause survive navigation", async ({
  page,
}) => {
  await mockAdminSession(page);
  await page.goto("/cong-dong");
  await choose(page, "Kênh cộng đồng", "Tài trợ và quảng cáo");
  await page.getByLabel("Nội dung", { exact: true }).fill("Hội sách mùa xuân");
  await page.getByLabel("Ngân sách mẫu").fill("6000000");
  await page.getByText("Tạo chiến dịch").click();
  await expect(page.locator("#community-error")).toBeVisible();
  await page.getByRole("checkbox", { name: /Tôi đồng ý/ }).check();
  await page.getByText("Tạo chiến dịch").click();
  await expect(page.getByText(/Chờ duyệt/)).toBeVisible();
  await page.goto("/tai-khoan");
  await page.getByRole("link", { name: "Quản trị" }).click();
  await page.getByText("Dừng tất cả AI").click();
  await choose(page, "Mục quản trị", "Cộng đồng");
  await page.getByRole("button", { name: "Duyệt", exact: true }).click();
  await page
    .getByRole("alertdialog")
    .getByText("Duyệt", { exact: true })
    .click();
  await page.goto("/cong-dong");
  await expect(page.getByText("Hội sách mùa xuân")).toBeVisible();
  await page.goto("/ho-so?mau=1&hoi=1");
  await page.evaluate(
    () =>
      Object.assign(window, { __TINHBAN_AI__: async () => "unexpected" }) &&
      true,
  );
  await page.locator(".lbs-help textarea").fill("Cung Mệnh");
  await page.getByRole("button", { name: "Hỏi", exact: true }).click();
  await expect(page.locator(".lbs-help [role=status]")).toContainText(
    "Trên máy",
  );
});
test("knowledge library keeps personal drafts separate and actions above the dock", async ({
  page,
}) => {
  await mockAdminSession(page);
  await page.setViewportSize({ width: 360, height: 640 });
  await page.goto("/tai-khoan");
  await page.getByRole("link", { name: "Quản trị" }).click();
  await choose(page, "Mục quản trị", "Dữ liệu");
  await page.getByRole("link", { name: "Quản lý thư viện chung" }).click();
  const library = page.locator(".lbs-knowledge");
  const shared = library.getByRole("button", { name: "Thư viện chung" });
  const personal = library.getByRole("button", { name: "Của tôi" });
  const field = library.getByLabel("Tài liệu", { exact: true });
  const save = library.getByRole("button", { name: "Lưu tài liệu" });
  await expect(shared).toHaveAttribute("aria-pressed", "true");
  await personal.click();
  await expect(personal).toHaveAttribute("aria-pressed", "true");
  await expect(page.locator(".lbs-context")).toBeVisible();
  const dock = await page.locator(".lbs-context").boundingBox();
  const action = await save.boundingBox();
  expect(action!.y + action!.height).toBeLessThanOrEqual(dock!.y);
  await field.click();
  await expect(page.getByRole("dialog")).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(field).toBeFocused();
  await field.fill("Bản nháp cá nhân");
  await shared.click();
  await expect(field).toHaveValue("");
  await field.fill("Nội dung chung");
  await save.click();
  await expect(library.locator("summary")).toContainText("Nội dung chung");
  await personal.click();
  await expect(field).toHaveValue("Bản nháp cá nhân");
  await expect(library.locator("summary")).toHaveCount(0);
  await shared.click();
  await expect(shared).toHaveAttribute("aria-pressed", "true");
  await page.unroute("**/api/tai-khoan/session");
  await registerMember(page);
  await page.reload();
  await expect(library.locator("summary")).toContainText("Nội dung chung");
  await expect(save).toHaveCount(0);
});

test("mobile dock switches views and the print dialog starts at the left edge", async ({
  page,
}) => {
  await page.goto("/ho-so?mau=1");
  const dock = page.locator(".lbs-context");
  for (const [width, height] of [
    [320, 640],
    [360, 640],
    [412, 850],
    [640, 360],
    [820, 1080],
    [1024, 768],
  ]) {
    await page.setViewportSize({ width, height });
    await expect(page.locator(".board")).toBeVisible();
    await expect(
      page.getByRole("button", { name: "Mệnh thư", exact: true }),
    ).toHaveCount(1);
    expect(
      await page
        .locator(".board-scroll")
        .evaluate((el) => el.scrollWidth <= el.clientWidth + 1),
    ).toBe(true);
    if (width <= 820) await expect(dock.locator("button")).toHaveCount(5);
  }
  await page.setViewportSize({ width: 360, height: 640 });
  await dock.getByText("Thêm").click();
  await page.getByRole("dialog").getByText("Chuyên đề").click();
  await expect(page.locator(".period-switch")).toBeVisible();
  await dock.getByText("Mệnh thư").click();
  await expect(page.locator(".lbs-pages article svg")).not.toHaveCount(0);
  await page.emulateMedia({ media: "print" });
  await expect(page.locator(".lbs-book")).toHaveCSS("translate", "none");
  await expect(page.locator(".lbs-book")).toHaveCSS("position", "static");
  expect(
    await page
      .locator(".lbs-pages article")
      .first()
      .evaluate((article) => article.getBoundingClientRect().x),
  ).toBeGreaterThanOrEqual(0);
});
test("a saved edit preserves the profile, favorite and note, a damaged row is isolated", async ({
  page,
}) => {
  const profile = {
    ...fromBirth(example),
    note: "Ghi chú mẫu",
    favorite: true,
  };
  const original = { vault_version: "1.5.0", profiles: [profile] };
  expect(
    readVault(
      JSON.stringify({ ...original, profiles: [null, profile, profile] }),
    ),
  ).toEqual({ saved: original, skipped: 2 });
  const { vaultKey: key } = await registerMember(page);
  await page.goto("/ca-nhan");
  await page.evaluate(
    ({ key, original }) => localStorage.setItem(key, JSON.stringify(original)),
    { key, original },
  );
  await page.reload();
  await page.getByRole("button", { name: "Sửa", exact: true }).click();
  await page.getByLabel("Họ và tên", { exact: true }).fill("Hồ sơ thử");
  await page.getByRole("button", { name: "Lập lá số", exact: true }).click();
  await page.getByText("Lưu thay đổi và xem").click();
  await page
    .getByRole("alertdialog")
    .getByText("Cho phép", { exact: true })
    .click();
  await expect(page.locator(".board-core")).toContainText("Hồ sơ thử");
  const saved = await page.evaluate((k) => localStorage.getItem(k), key);
  expect(readVault(saved).saved.profiles).toEqual([
    { ...profile, birth: { ...profile.birth, name: "Hồ sơ thử" } },
  ]);
});
test("anonymous timeline round-trips, rejects overlaps and keeps local labels", () => {
  const person: NguoiLq = {
    rel_id: "rel-0",
    profile_token: "person-2",
    label: "Hồ sơ 2",
    role: "PARENT",
    primary_palace_link: "Phụ Mẫu",
    cohabitation_periods: [{ from_age: 0, to_age: 12, is_current: false }],
  };
  const packet = timelineJson("primary", [person]);
  packet.related_profiles_timeline.related_profiles[0].label = "Tên trong tệp";
  expect(parseTimeline(packet, [person], 35)).toEqual([person]);
  packet.related_profiles_timeline.related_profiles[0].cohabitation_periods.push(
    { from_age: 12, to_age: null, is_current: true },
  );
  expect(() => parseTimeline(packet, [person], 35)).toThrow();
});
