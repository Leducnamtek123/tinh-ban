import { randomUUID, createHash } from "node:crypto";
import { createReadStream, existsSync } from "node:fs";
import sources from "../assets/sources.json";
import { expect, test } from "@playwright/test";
import { closeSync, openSync, readFileSync, readSync } from "node:fs";
import { example, type Birth } from "../lib/types";
import { isBirth } from "../lib/birth-guard";
import { parseChart } from "../lib/chart";
import { chatHistory } from "../lib/chat-history";
import { artPath, folios } from "../components/folios/catalog";

test("birth payload matches the exact Rust wire types", () => {
  const valid: (value: unknown) => value is Birth = isBirth;
  expect(valid(example)).toBe(true);
  for (const field of Object.keys(example)) {
    const missing = { ...example, [field]: undefined };
    expect(valid(JSON.parse(JSON.stringify(missing)))).toBe(false);
  }
  for (const value of [null, {}, "", [], true, { ...example, extra: 1 }]) {
    expect(valid(value)).toBe(false);
  }
  for (const key of ["day", "month", "hour", "year", "viewYear"] as const) {
    for (const invalid of [
      null,
      String(example[key]),
      example[key] + 0.1,
      false,
      -1,
    ]) {
      expect(valid({ ...example, [key]: invalid })).toBe(false);
    }
  }
  for (const bad of [
    { name: null },
    { gender: "male" },
    { calendar: "moon" },
    { leap: 1 },
    { leap: true },
    { year: 1899 },
    { year: 2100 },
    { viewYear: 1899 },
    { viewYear: 2200 },
    { hour: 12 },
    { day: 0 },
    { month: 0 },
    { month: 13 },
    { name: "🌸".repeat(81) },
    { calendar: "lunar", day: 31 },
  ])
    expect(valid({ ...example, ...bad })).toBe(false);
  for (const good of [
    { name: "", hour: 0, gender: "nu", year: 1900, viewYear: 1900 },
    { name: "🌸".repeat(80), hour: 11, year: 2099, viewYear: 2199 },
    { calendar: "lunar", month: 2, day: 30, leap: true },
    { calendar: "solar", day: 1, month: 1, year: 2024, viewYear: 2023 },
  ])
    expect(valid({ ...example, ...good })).toBe(true);
});

test("every civil month including 1900 and 2000 ends on the right day", () => {
  for (let year = 1900; year < 2100; year++) {
    const leap = year % 4 === 0 && (year % 100 !== 0 || year % 400 === 0);
    const days = [31, leap ? 29 : 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];
    days.forEach((day, i) => {
      const birth = { ...example, year, month: i + 1, day, hour: i };
      expect(isBirth(birth)).toBe(true);
      expect(isBirth({ ...birth, day: day + 1 })).toBe(false);
    });
  }
});

test("the chart endpoint validates both calendars, request limits and evidence", async ({
  request,
}) => {
  const post = (input: Partial<Birth>) =>
    request.post("/api/la-so", { data: { ...example, ...input } });
  const result = await post({});
  expect(result.ok()).toBeTruthy();
  expect(result.headers()["cache-control"]).toContain("no-store");
  const raw = await result.json();
  const chart = parseChart(raw, example)!;
  expect(
    chart.themes.map(({ id, name, palace }) => ({ id, name, palace })),
  ).toEqual(folios.map(({ id, name, palace }) => ({ id, name, palace })));
  const lunar = { ...example, ...chart.lunar, calendar: "lunar" as const };
  expect(await (await post(lunar)).json()).toEqual(chart);
  expect(
    (
      await post({ year: 2024, month: 1, day: 1, hour: 0, viewYear: 2023 })
    ).ok(),
  ).toBe(true);
  for (const bad of [
    { leap: true },
    { hour: 12 },
    { day: 31, month: 4 },
    { viewYear: 1988 },
  ]) {
    expect((await post(bad)).ok()).toBe(false);
  }
  expect((await post({ name: "a".repeat(8200) })).status()).toBe(413);
  expect((await request.post("/api/la-so", { data: "text" })).status()).toBe(
    415,
  );
  expect(parseChart(raw, { ...example, day: 1 })).toBeNull();
  raw.themes[0].insights[0].evidence[0].stars.push("Sao không có");
  expect(parseChart(raw, example)).toBeNull();
});

const pair = (question: string, answer: string) => [
  { role: "user" as const, content: question, name: "An" },
  { role: "assistant" as const, content: answer, sources: ["P1"] },
];
const last = { role: "user" as const, content: "Hỏi tiếp" };

test("chat sends only the latest four full pairs and current question", () => {
  expect(chatHistory([])).toEqual([]);
  for (let count = 0; count <= 80; count++) {
    const turns = Array.from({ length: count }, (_, i) =>
      pair(" " + i, "  " + i + "\n"),
    ).flat();
    const history = Object.freeze(
      [...turns, last].map((turn) => Object.freeze(turn)),
    );
    const sent = chatHistory(history);
    expect(sent).toEqual([
      ...turns.slice(-8).map(({ role, content }) => ({ role, content })),
      last,
    ]);
  }
});

test("chat truncates by Unicode code point before applying the Rust budget", () => {
  const recent = { ...last, content: "🌸".repeat(500) };
  const long = pair("ệ".repeat(1201), "🌿".repeat(3000));
  const exact = chatHistory([...long, recent]);
  expect(exact.map((m) => Array.from(m.content).length)).toEqual([
    1200, 2500, 500,
  ]);
  expect(exact[1].content).toBe("🌿".repeat(2500));
  const over = { ...recent, content: recent.content + "a" };
  expect(chatHistory([...long, over])).toEqual([over]);
  expect(chatHistory([...pair("q", "a"), ...long, recent])).toEqual(exact);
  expect(
    chatHistory([{ ...last, content: "🌸".repeat(1201) }])[0].content,
  ).toBe("🌸".repeat(1200));
});

test("3D assets and audio contain actual media bytes", () => {
  for (const { id } of folios) {
    expect(
      readFileSync("public" + artPath(id, "webp")).toString("ascii", 8, 12),
    ).toBe("WEBP");
    expect(
      readFileSync("public" + artPath(id, "glb")).toString("ascii", 0, 4),
    ).toBe("glTF");
  }
  expect(readFileSync("public/models/rong.glb").toString("ascii", 0, 4)).toBe(
    "glTF",
  );
  for (const name of [
    "son-thuy-thanh-am",
    "nhat-nguyet-tinh-ha",
    "van-du-tinh-hai",
    "lan-dinh-cam-van",
  ]) {
    const file = openSync("public/music/" + name + ".m4a", "r");
    try {
      const header = Buffer.alloc(8);
      readSync(file, header);
      expect(header.toString("ascii", 4)).toBe("ftyp");
    } finally {
      closeSync(file);
    }
  }
});

test("sign-in returns a private seven-day cookie and logout invalidates the session", async ({
  request,
  baseURL,
}) => {
  const url = "/api/tai-khoan/";
  const headers = { origin: baseURL! };
  const data = {
    email: randomUUID() + "@example.test",
    name: "An",
    password: randomUUID(),
  };
  expect((await request.post(url + "register", { data })).status()).toBe(403);
  const response = await request.post(url + "register", { data, headers });
  expect(response.ok()).toBe(true);
  expect(Object.hasOwn(await response.json(), "session")).toBe(false);
  const cookie = response.headers()["set-cookie"] ?? "";
  expect(/HttpOnly/i.test(cookie) && /Max-Age=604800/i.test(cookie)).toBe(true);
  const session = async () =>
    (await (await request.get(url + "session")).json()).user;
  expect((await session()).name).toBe(data.name);
  await request.post(url + "logout", { headers });
  expect(await session()).toBeNull();
  expect((await request.post(url + "login", { data, headers })).ok()).toBe(
    true,
  );
  expect((await session()).name).toBe(data.name);
});

test("source references resolve and installed assistant weights match the pinned hash", async () => {
  for (const [file, source] of Object.entries(sources)) {
    if (!file.startsWith(".runtime/")) expect(existsSync(file)).toBe(true);
    if ("license" in source && !source.license.startsWith("https:"))
      expect(existsSync(source.license)).toBe(true);
    if ("notice" in source) expect(existsSync(source.notice)).toBe(true);
    if ("sha256" in source && existsSync(file)) {
      const hash = createHash("sha256");
      for await (const chunk of createReadStream(file)) hash.update(chunk);
      expect(hash.digest("hex")).toBe(source.sha256);
    }
  }
});
