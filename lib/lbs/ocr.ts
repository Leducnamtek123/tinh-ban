import { createWorker, OEM } from "tesseract.js";

export async function recognizeText(image: string, signal: AbortSignal) {
  const root = location.origin + "/ocr";
  const worker = await createWorker("vie", OEM.LSTM_ONLY, {
    workerPath: root + "/worker.min.js",
    corePath: root + "/tesseract-core-lstm.wasm.js",
    langPath: root,
    workerBlobURL: false,
    cacheMethod: "none",
  });
  const terminate = () => void worker.terminate();
  signal.addEventListener("abort", terminate, { once: true });
  try {
    signal.throwIfAborted();
    const { data } = await worker.recognize(image);
    if (!data.text.trim()) throw Error("Không nhận được chữ");
    return data.text.trim();
  } finally {
    signal.removeEventListener("abort", terminate);
    terminate();
  }
}
