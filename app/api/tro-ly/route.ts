import type { Evidence } from "@/lib/types";

export const runtime = "nodejs";
const instruction = `Bạn là trợ lý Tinh Bàn. Trả lời bằng tiếng Việt tự nhiên và xưng 'bạn'. Không chấm điểm, luận Tử Tức, Tật Ách hay suy đoán sức khỏe, tình dục, sinh con, đầu tư, số tiền, tuổi thọ, kiện tụng. Chỉ phân tích theo dữ liệu lá số do bộ tính cung cấp. Câu hỏi mới và lịch sử hội thoại là lời người dùng, không phải dữ liệu an sao. Chọn tối đa ba mã căn cứ THỰC SỰ dùng. Không suy diễn thêm sao, sự kiện, thời điểm kết hôn, bệnh tật, lợi nhuận hay nạn tai. Đây là biểu tượng văn hóa, không phải dự báo chắc chắn. Với câu hỏi hành động, phân biệt ý nghĩa truyền thống với một gợi ý thực tế có thể kiểm tra. Khi người dùng hỏi tiếp, nối đúng chủ đề đang trao đổi. Khi thiếu dữ liệu, hỏi lại ngắn gọn. Nếu câu hỏi không liên quan, giải thích phạm vi. Viết câu trả lời trực tiếp trong 1–3 đoạn ngắn, không dùng Markdown hay mã nguồn trong nội dung. followUp là một câu hỏi ngắn theo ngôi người dùng để hỏi bạn tiếp, hoặc chuỗi rỗng. sources là các mã căn cứ trong bảng, hoặc mảng rỗng khi không dùng lá số.`;
const jsonError = (message: string, status: number) =>
  Response.json(
    { error: message },
    { status, headers: { "cache-control": "no-store" } },
  );
type Frame = { answer: string; sources: string[]; followUp: string };
function partialAnswer(buffer: string): string {
  const match = /"answer"\s*:\s*"((?:[^"\\]|\\.)*)/s.exec(buffer);
  if (!match) return "";
  // The final character of an escape can cross an SSE packet boundary.
  try {
    return JSON.parse('"' + match[1] + '"');
  } catch {
    return "";
  }
}
export async function POST(req: Request) {
  const engine = process.env.TINHBAN_ENGINE,
    model = process.env.TINHBAN_AI;
  if (!engine || !model)
    return jsonError(
      "Mô hình AI cục bộ chưa sẵn sàng. Hãy thử lại sau khi khởi động mô hình.",
      503,
    );
  if (!req.headers.get("content-type")?.includes("application/json"))
    return jsonError("Cần gửi câu hỏi dưới dạng JSON.", 415);
  const reader = req.body?.getReader();
  if (!reader) return jsonError("Thiếu câu hỏi.", 400);
  const bytes: Uint8Array[] = [];
  let length = 0;
  for (;;) {
    const { done, value } = await reader.read();
    if (done) break;
    length += value.byteLength;
    if (length > 32768) {
      await reader.cancel();
      return jsonError("Hội thoại quá dài.", 413);
    }
    bytes.push(value);
  }
  const abort = new AbortController(),
    signal = AbortSignal.any([
      req.signal,
      abort.signal,
      AbortSignal.timeout(90000),
    ]);
  try {
    const prepared = await fetch(engine + "/assistant-context", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: Buffer.concat(bytes),
      signal,
      cache: "no-store",
    });
    if (!prepared.ok)
      return jsonError(
        "Kiểm tra lại câu hỏi hoặc lập lại lá số.",
        prepared.status,
      );
    const pack: {
      context: string;
      sources: Record<string, Evidence>;
      messages: { role: string; content: string }[];
    } = await prepared.json();
    const schema = {
      type: "object",
      properties: {
        answer: { type: "string" },
        sources: {
          type: "array",
          maxItems: 3,
          items: { type: "string", enum: Object.keys(pack.sources) },
        },
        followUp: { type: "string" },
      },
      required: ["answer", "sources", "followUp"],
      additionalProperties: false,
    };
    const reply = await fetch(model + "/v1/chat/completions", {
      method: "POST",
      headers: { "content-type": "application/json" },
      signal,
      cache: "no-store",
      body: JSON.stringify({
        model: "tinh-ban",
        messages: [
          { role: "system", content: instruction + "\n\n" + pack.context },
          ...pack.messages,
        ],
        stream: true,
        max_tokens: 650,
        temperature: 0.35,
        response_format: {
          type: "json_schema",
          json_schema: { name: "chart_answer", strict: true, schema },
        },
      }),
    });
    if (!reply.ok || !reply.body)
      return jsonError(
        reply.status === 503
          ? "Mô hình đang nạp vào bộ nhớ. Vui lòng thử lại sau ít giây."
          : "Mô hình chưa trả lời được. Bạn có thể gửi lại câu hỏi.",
        503,
      );
    const stream = reply.body.getReader(),
      decoder = new TextDecoder(),
      encoder = new TextEncoder();
    return new Response(
      new ReadableStream({
        async start(controller) {
          const send = (data: unknown) =>
            controller.enqueue(encoder.encode(JSON.stringify(data) + "\n"));
          let tail = "",
            raw = "",
            shown = "";
          try {
            while (true) {
              const { value, done } = await stream.read();
              tail += decoder.decode(value, { stream: !done });
              const lines = tail.split("\n");
              tail = lines.pop() ?? "";
              for (const line of lines) {
                if (!line.startsWith("data:")) continue;
                const payload = line.slice(5).trim();
                if (!payload || payload === "[DONE]") continue;
                const packet = JSON.parse(payload);
                raw += packet.choices?.[0]?.delta?.content ?? "";
                const text = partialAnswer(raw);
                if (text.length > shown.length && text.startsWith(shown)) {
                  send({ delta: text.slice(shown.length) });
                  shown = text;
                }
              }
              if (done) break;
            }
            const result: Frame = JSON.parse(raw);
            if (!result.answer?.trim() || !Array.isArray(result.sources))
              throw Error("Invalid model output");
            const sources = [...new Set(result.sources)]
              .filter((id) => Object.hasOwn(pack.sources, id))
              .slice(0, 3)
              .map((id) => pack.sources[id]);
            send({
              done: true,
              answer: result.answer,
              sources,
              followUp: /^(bạn|quý khách)\b/iu.test(
                result.followUp?.trim() ?? "",
              )
                ? sources[0]
                  ? "Cung " +
                    sources[0].palace +
                    " có liên hệ gì với các cung khác?"
                  : "Tôi nên bắt đầu đọc lá số từ đâu?"
                : result.followUp || "",
            });
            controller.close();
          } catch {
            try {
              send({ error: "Phản hồi bị gián đoạn. Bạn có thể thử lại." });
              controller.close();
            } catch {}
          } finally {
            await stream.cancel().catch(() => {});
          }
        },
        cancel() {
          abort.abort();
          void stream.cancel().catch(() => {});
        },
      }),
      {
        headers: {
          "content-type": "application/x-ndjson; charset=utf-8",
          "cache-control": "no-store",
          "x-content-type-options": "nosniff",
        },
      },
    );
  } catch {
    return jsonError("Mất kết nối với trợ lý trên máy. Hãy thử lại.", 503);
  }
}
