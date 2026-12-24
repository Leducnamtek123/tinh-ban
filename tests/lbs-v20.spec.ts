import { test, expect, type Page } from "@playwright/test";
import { readFile } from "node:fs/promises";
import { timMuc } from "../lib/lbs/dictionary/tu-dien";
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
  await choose(page, "Vai trò", "Quản trị");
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
