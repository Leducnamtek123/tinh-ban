import { readdir, readFile, writeFile } from "node:fs/promises";

const build = (await readFile(".next/BUILD_ID", "utf8")).trim();
const pages = [
  "/ngay-tot",
  "/tu-dien",
  "/lap-la-so",
  "/ca-nhan-hoa",
  "/chuyen-de",
  "/cong-dong",
  "/ho-so",
  "/ca-nhan",
  "/tai-khoan",
  "/quan-tri",
  "/kien-thuc",
  "/so-sanh",
  "/luan-giai",
  "/tu-soi",
];
const files = new Set([
  "/tinh-ban.wasm",
  "/manifest.webmanifest",
  "/icon.svg",
  "/journey/observatory.webp",
  "/journey/observatory-small.webp",
  "/images/armillary/instrument.webp",
  "/images/thien-cau.webp",
  "/images/paper-grain.png",
  "/fonts/brush/viet-full.woff2",
]);
for (const file of await readdir("public/ocr")) files.add("/ocr/" + file);
for (const page of pages) {
  const html = await readFile(".next/server/app" + page + ".html", "utf8");
  for (const match of html.matchAll(
    /(?:src|href)="(\/_next\/static\/[^"]+\.(?:js|css))"/g,
  ))
    files.add(match[1]);
}
const worker = await readFile("scripts/offline-worker.js", "utf8");
await writeFile(
  "public/360-sw.js",
  "const build=" +
    JSON.stringify(build) +
    ",pages=" +
    JSON.stringify(pages) +
    ",files=" +
    JSON.stringify([...files]) +
    ";\n" +
    worker,
);
