import "server-only";

// O'quvchi fikrlarini GitHub Issues'ga yuborish. Token faqat serverda (Vercel env):
//   GITHUB_FEEDBACK_TOKEN - fine-grained token, faqat fikrlar repo'siga "Issues: Read and write"
//   GITHUB_FEEDBACK_REPO  - "owner/name", masalan "khabibkhanov/courses-feedback"
// Ikkalasi bo'lmasa hech narsa yuborilmaydi: izoh bazada qoladi, sayt odatdagidek ishlaydi.

const API = "https://api.github.com";

function config() {
  const token = process.env.GITHUB_FEEDBACK_TOKEN;
  const repo = process.env.GITHUB_FEEDBACK_REPO;
  return token && repo ? { token, repo } : null;
}

export const githubEnabled = () => config() !== null;

async function call<T>(method: "POST" | "PATCH", path: string, payload: unknown): Promise<T> {
  const c = config();
  if (!c) throw new Error("GitHub sozlanmagan");
  const res = await fetch(`${API}/repos/${c.repo}${path}`, {
    method,
    headers: {
      Authorization: `Bearer ${c.token}`,
      Accept: "application/vnd.github+json",
      "X-GitHub-Api-Version": "2022-11-28",
      "Content-Type": "application/json",
    },
    body: JSON.stringify(payload),
    signal: AbortSignal.timeout(10_000),
  });
  if (!res.ok) throw new Error(`GitHub ${method} ${path}: ${res.status} ${await res.text().catch(() => "")}`);
  return res.json() as Promise<T>;
}

/** Issue ochadi va uning raqamini qaytaradi. Yo'q label'larni GitHub o'zi yaratadi. */
export async function createIssue(title: string, body: string, labels: string[]): Promise<number> {
  const issue = await call<{ number: number }>("POST", "/issues", { title, body, labels });
  return issue.number;
}

export async function commentIssue(number: number, body: string): Promise<void> {
  await call("POST", `/issues/${number}/comments`, { body });
}

/**
 * O'quvchi matnini kod blokiga o'raydi: markdown, @mention va #havolalar ishlamaydi.
 * Fence matndagi eng uzun backtick ketma-ketligidan uzunroq bo'ladi.
 */
export function fence(text: string): string {
  const longest = Math.max(0, ...(text.match(/`+/g) ?? []).map((s) => s.length));
  const f = "`".repeat(Math.max(3, longest + 1));
  return `${f}text\n${text}\n${f}`;
}

/** Sarlavha uchun qisqa, bir qatorli parcha. */
export const snippet = (text: string, max = 60) => {
  const one = text.replace(/\s+/g, " ").trim();
  return one.length > max ? `${one.slice(0, max - 1)}…` : one;
};
