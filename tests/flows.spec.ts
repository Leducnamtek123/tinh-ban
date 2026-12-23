import { expect, test, type Page } from "@playwright/test";
import { example } from "../lib/types";

const key = "tinh-ban:phien:v1";

async function restore(page: Page, data: unknown) {
  await page.goto("/la-so");
  // Hydrate before seeding storage so only the reload consumes the mocked outage.
  await page.locator(".empty a, #thien-ban").first().waitFor();
  await page.evaluate(
    ([id, json]) => sessionStorage.setItem(id, json),
    [key, JSON.stringify(data)],
  );
  await page.reload();
}

test("quick entry, accessible errors and a stale response on touch", async ({
  page,
}) => {
  await page.goto("/");
  await expect(page.locator(".flight-runway")).toBeInViewport();
  await expect(page.locator(".flight-screen")).toHaveAttribute(
    "data-ready",
    "false",
  );
  await expect(page.locator(".flight-poster")).toHaveJSProperty(
    "draggable",
    false,
  );
  await expect(page.locator("audio")).toHaveJSProperty("loop", true);
  await expect(page.locator("audio")).toHaveAttribute(
    "src",
    /^\/music\/.+\.m4a$/,
  );
  await page.getByRole("link", { name: "Xem nhanh" }).tap();
  const form = page.locator("#nhap-lieu");
  await expect(form).toBeInViewport();
  expect(
    await page.evaluate(() => document.body.scrollWidth <= innerWidth),
  ).toBe(true);
  const submit = form.locator("button[type=submit]");
  await submit.tap();
  await expect(page.locator("#day")).toBeFocused();
  await expect(page.locator("#error-day")).toContainText("Vui lòng");
  await page.locator("#day").fill("15");
  await page.locator("#month").fill("05");
  await page.locator("#year").fill("1990");
  await page.locator("#hour").tap();
  await page.getByRole("option").first().tap();
  let release!: () => void;
  const pending = new Promise<void>((resolve) => {
    release = resolve;
  });
  await page.route(
    "**/api/la-so",
    async (route) => {
      const response = await route.fetch();
      await pending;
      await route.fulfill({ response });
    },
    { times: 1 },
  );
  const started = page.waitForRequest("**/api/la-so");
  await submit.tap();
  await started;
  await page.locator("#day").fill("16");
  release();
  await expect(submit).toBeEnabled();
  await submit.tap();
  const review = page.getByRole("dialog");
  await expect(review).toContainText("16/05/1990");
  await expect(review).toContainText("Tý");
  await review.getByRole("button", { name: "Đọc lá số" }).tap();
  await expect(page.locator("#thien-ban .cell")).toHaveCount(12);
  await page.reload();
  await expect(page.locator("#thien-ban")).toContainText("16/05/1990");
});

test("recover corrupt charts, retry after outage and skip malformed birth", async ({
  page,
  request,
}) => {
  const chart = await (
    await request.post("/api/la-so", { data: example })
  ).json();
  await page.route(
    "**/api/la-so",
    (route) => route.fulfill({ status: 503, json: {} }),
    { times: 1 },
  );
  await restore(page, {
    birth: example,
    chart: { houses: Array(12).fill(null) },
  });
  await page.getByRole("button", { name: "Thử lại" }).click();
  await expect(page.locator("#thien-ban .cell")).toHaveCount(12);
  await restore(page, { birth: { ...example, hour: 12 }, chart });
  await expect(
    page.getByRole("heading", { name: "Chưa có lá số trong phiên này" }),
  ).toBeVisible();
  await expect(page.locator(".empty a")).toHaveAttribute("href", "/#nhap-lieu");
});

test("a legacy chart remains readable offline and can regain all three readings", async ({
  page,
  request,
}) => {
  const chart = await (
    await request.post("/api/la-so", { data: example })
  ).json();
  delete chart.themes;
  await page.route("**/api/la-so", (route) => route.abort(), { times: 1 });
  await restore(page, { birth: example, chart });
  await expect(page.locator("#thien-ban .cell")).toHaveCount(12);
  await page.getByRole("button", { name: "Thử lại" }).click();
  await expect(page.locator(".folio-choice")).toHaveCount(3);
  expect(
    await page.evaluate(
      (k) => JSON.parse(sessionStorage.getItem(k)!).chart.themes.length,
      key,
    ),
  ).toBe(3);
});

test("desktop sample, evidence links and 3D loading on demand", async ({
  page,
}) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  const models: string[] = [];
  page.on("request", (req) => {
    if (req.url().endsWith(".glb")) models.push(req.url());
  });
  await page.goto("/la-so/mau");
  await expect(page.locator("#thien-ban .cell")).toHaveCount(12);
  await expect(page.locator(".folio-choice")).toHaveCount(3);
  for (const choice of await page.locator(".folio-choice").all()) {
    await choice.click();
    await expect(page.locator(".insight")).toHaveCount(3);
    await page.locator(".evidence").first().click();
    await expect(page.locator(".cell.chosen")).toHaveCount(1);
    await expect(page.locator('[data-relation="trine"]')).toHaveCount(2);
    await expect(page.locator('[data-relation="opposite"]')).toHaveCount(1);
  }
  expect(models).toHaveLength(0);
  const requested = page.waitForRequest("**/phien/tinh-duyen.glb");
  await page.locator(".object-launch").click();
  await requested;
  await page.getByRole("button", { name: "Ẩn tên, ngày sinh" }).click();
  await expect(page.locator("#thien-ban")).not.toContainText("15/05/1990");
});

test("assistant request omits identity and keeps the full Unicode question", async ({
  page,
}) => {
  await page.route("**/api/tro-ly", (route) =>
    route.fulfill({
      contentType: "application/x-ndjson",
      body:
        JSON.stringify({
          done: true,
          answer: "Đã nhận câu hỏi.",
          sources: [],
          followUp: "",
        }) + "\n",
    }),
  );
  await page.goto("/la-so/mau#tro-ly");
  const input = page.locator("#chat-question");
  const text = "🌸".repeat(1200);
  await input.fill(text);
  const sending = page.waitForRequest("**/api/tro-ly");
  await input.press("Enter");
  const data = (await sending).postDataJSON();
  expect(data.birth.name).toBe("");
  expect(data.messages).toEqual([{ role: "user", content: text }]);
  await expect(page.locator(".chart-chat")).toContainText("Đã nhận câu hỏi.");
});
