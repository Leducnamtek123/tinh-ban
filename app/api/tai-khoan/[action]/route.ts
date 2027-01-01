import { NextRequest, NextResponse } from "next/server";

const sessionCookie = "tb_session",
  challengeCookie = "tb_google";
type Ctx = { params: Promise<{ action: string }> };
const reply = (body: object, status = 200) =>
  NextResponse.json(body, {
    status,
    headers: { "cache-control": "private, no-store" },
  });

async function account(req: NextRequest, { params }: Ctx) {
  const { action } = await params;
  if (
    !(req.method === "GET"
      ? action === "session"
      : ["begin", "exchange", "logout", "register", "login"].includes(action))
  )
    return reply({}, 405);
  if (req.method === "POST") {
    const expected = new URL(req.url).protocol + "//" + req.headers.get("host");
    if (req.headers.get("origin") !== expected)
      return reply({ error: "Nguồn yêu cầu không hợp lệ." }, 403);
  }
  const origin = process.env.TINHBAN_ENGINE;
  if (!origin) return reply({ error: "Chưa kết nối dịch vụ tài khoản." }, 503);
  const fields: Record<string, string> = {};
  if (["exchange", "register", "login"].includes(action)) {
    if (!req.headers.get("content-type")?.startsWith("application/json"))
      return reply({}, 415);
    const reader = req.body?.getReader();
    if (!reader) return reply({}, 400);
    const chunks: Uint8Array[] = [];
    let size = 0;
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      size += value.byteLength;
      if (size > 7000) {
        await reader.cancel();
        return reply({}, 413);
      }
      chunks.push(value);
    }
    try {
      const body: unknown = JSON.parse(Buffer.concat(chunks).toString("utf8"));
      if (!body || typeof body !== "object") return reply({}, 400);
      for (const key of action === "exchange"
        ? ["credential"]
        : ["email", "password", "name"]) {
        const v = (body as Record<string, unknown>)[key];
        if (v !== undefined && typeof v !== "string") return reply({}, 400);
        if (typeof v === "string") fields[key] = v;
      }
    } catch {
      return reply({}, 400);
    }
    if (action === "exchange" && !fields.credential) return reply({}, 400);
  }
  try {
    const result = await fetch(origin + "/auth/" + action, {
      method: "POST",
      cache: "no-store",
      signal: AbortSignal.timeout(7500),
      body: JSON.stringify({
        session: req.cookies.get(sessionCookie)?.value,
        challenge: req.cookies.get(challengeCookie)?.value,
        ...fields,
      }),
    });
    const { session, challenge, ...visible } = await result.json();
    if (visible.user?.subject) {
      const admins = process.env.TINHBAN_ADMIN_SUBJECTS?.split(",") ?? [];
      visible.user.admin = admins.some((id) => id.trim() === visible.user.subject);
    }
    const response = reply(visible, result.status);
    const opts = {
      httpOnly: true,
      sameSite: "lax" as const,
      path: "/",
      secure: req.nextUrl.protocol === "https:",
    };
    if (challenge)
      response.cookies.set(challengeCookie, challenge, {
        ...opts,
        maxAge: 300,
      });
    if (session)
      response.cookies.set(sessionCookie, session, {
        ...opts,
        maxAge: 7 * 86400,
      });
    if (action === "exchange" || action === "logout")
      response.cookies.set(challengeCookie, "", { ...opts, maxAge: 0 });
    if (action === "logout")
      response.cookies.set(sessionCookie, "", { ...opts, maxAge: 0 });
    return response;
  } catch {
    return reply({ error: "Chưa kết nối dịch vụ tài khoản." }, 503);
  }
}
export { account as GET, account as POST };
