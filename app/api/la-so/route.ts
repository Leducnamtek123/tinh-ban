export const runtime = "nodejs";
export async function POST(request: Request) {
  const origin = process.env.TINHBAN_ENGINE;
  if (!origin)
    return Response.json({ error: "Bộ tính chưa khởi động." }, { status: 503 });
  if (!request.headers.get("content-type")?.includes("application/json"))
    return Response.json({ error: "Cần gửi dữ liệu JSON." }, { status: 415 });
  const stream = request.body?.getReader();
  if (!stream)
    return Response.json({ error: "Thiếu dữ liệu." }, { status: 400 });
  let size = 0;
  const chunks: Uint8Array[] = [];
  try {
    while (true) {
      const chunk = await stream.read();
      if (chunk.done) break;
      size += chunk.value.length;
      if (size > 8192) {
        await stream.cancel();
        return Response.json({ error: "Dữ liệu quá dài." }, { status: 413 });
      }
      chunks.push(chunk.value);
    }
    const res = await fetch(origin + "/chart", {
      method: "POST",
      body: Buffer.concat(chunks).toString("utf8"),
      headers: { "content-type": "application/json" },
      signal: AbortSignal.timeout(5000),
      cache: "no-store",
    });
    return new Response(await res.text(), {
      status: res.status,
      headers: {
        "content-type": "application/json; charset=utf-8",
        "cache-control": "no-store",
      },
    });
  } catch {
    return Response.json(
      { error: "Chưa kết nối được bộ tính. Vui lòng thử lại." },
      { status: 503 },
    );
  }
}
