import { copyFile, mkdir } from "node:fs/promises";
const target = "public/ocr";
await mkdir(target, { recursive: true });
for (const source of [
  "tesseract.js/dist/worker.min.js",
  "tesseract.js-core/tesseract-core-lstm.wasm.js",
  "@tesseract.js-data/vie/4.0.0_best_int/vie.traineddata.gz",
]) {
  const file = source.split("/").at(-1);
  await copyFile("node_modules/" + source, target + "/" + file);
}
