import { fail, ipHash } from "@/lib/request";

// Rust kodi o'quvchi brauzerida ishlamaydi: rasmiy Rust Playground (play.rust-lang.org) kompilyatsiya qiladi va ishga tushiradi.
// So'rov shu route orqali o'tadi: rate limit va kod hajmi cheklovi bitta joyda.
const PLAYGROUND = "https://play.rust-lang.org/execute";
const CODE_MAX = 20_000;
// Klient 30 s kutadi: server undan oldin javob berishi kerak, aks holda o'quvchi aniq sababni ko'rmaydi.
const TIMEOUT_MS = 25_000;
// Oddiy xotiradagi limit: har bir serverless nusxada alohida, suiiste'molni jilovlash uchun yetarli.
const WINDOW_MS = 60_000;
const PER_WINDOW = 20;
const hits = new Map<string, number[]>();

function overLimit(key: string): boolean {
  const now = Date.now();
  const recent = (hits.get(key) ?? []).filter((t) => now - t < WINDOW_MS);
  recent.push(now);
  hits.set(key, recent);
  if (hits.size > 5000) for (const [k, v] of hits) if (now - v[v.length - 1] > WINDOW_MS) hits.delete(k);
  return recent.length > PER_WINDOW;
}

export async function POST(request: Request) {
  if (overLimit(ipHash(request.headers))) return fail(429, "Juda ko'p so'rov. Bir daqiqadan keyin urinib ko'ring.");
  const payload = await request.json().catch(() => null);
  const code = typeof payload?.code === "string" ? payload.code : "";
  if (!code.trim() || code.length > CODE_MAX) return fail(400, "Kod bo'sh yoki juda uzun.");

  try {
    const res = await fetch(PLAYGROUND, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        channel: "stable",
        mode: "debug",
        edition: "2024",
        crateType: "bin",
        tests: false,
        backtrace: false,
        code,
      }),
      // O'quvchi "To'xtatish"ni bossa yoki sahifani yopsa, Playground so'rovi ham bekor qilinadi.
      signal: AbortSignal.any([request.signal, AbortSignal.timeout(TIMEOUT_MS)]),
    });
    if (!res.ok) {
      const body = await res.json().catch(() => null);
      return fail(502, typeof body?.error === "string" ? `Rust Playground: ${body.error}` : `Rust Playground ${res.status} qaytardi.`);
    }
    return Response.json(await res.json());
  } catch {
    return fail(502, "Rust Playground bilan aloqa bo'lmadi.");
  }
}
