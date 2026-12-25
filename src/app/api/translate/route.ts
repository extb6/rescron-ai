import { NextResponse } from "next/server";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const cache = new Map<string, string>();
const MAX_CACHE = 6000;

function extract(data: unknown): string {
  if (!Array.isArray(data)) return "";
  // clients5 style: ["Bonjour le monde"]
  if (typeof data[0] === "string") return data[0];
  // gtx style: [[["Bonjour le monde","Hello world",...]], ...]
  if (Array.isArray(data[0])) {
    return (data[0] as unknown[])
      .map((seg) => (Array.isArray(seg) && typeof seg[0] === "string" ? seg[0] : ""))
      .join("");
  }
  return "";
}

async function translateOne(text: string, tl: string): Promise<string> {
  const key = `${tl}:${text}`;
  const hit = cache.get(key);
  if (hit !== undefined) return hit;
  const q = encodeURIComponent(text);
  const code = encodeURIComponent(tl);
  const endpoints = [
    `https://translate.googleapis.com/translate_a/single?client=gtx&sl=en&tl=${code}&dt=t&q=${q}`,
    `https://clients5.google.com/translate_a/t?client=dict-chrome-ex&sl=en&tl=${code}&q=${q}`,
    `https://translate.google.com/translate_a/single?client=gtx&sl=en&tl=${code}&dt=t&q=${q}`,
  ];
  for (const url of endpoints) {
    try {
      const res = await fetch(url, {
        headers: { Accept: "application/json" },
        cache: "no-store",
        signal: AbortSignal.timeout(7000),
      });
      if (!res.ok) continue;
      const out = extract(await res.json()).trim();
      if (out) {
        if (cache.size > MAX_CACHE) cache.clear();
        cache.set(key, out);
        return out;
      }
    } catch {
      /* try the next endpoint */
    }
  }
  return text;
}

export async function POST(req: Request) {
  try {
    const body = (await req.json()) as { tl?: string; texts?: unknown };
    const tl = String(body.tl || "").trim().toLowerCase();
    const texts = Array.isArray(body.texts) ? body.texts.map((t) => String(t ?? "")).slice(0, 60) : [];
    if (!tl || tl === "en" || /[^a-z-]/.test(tl) || !texts.length) {
      return NextResponse.json({ translations: texts });
    }
    const results: string[] = new Array(texts.length);
    let cursor = 0;
    const workers = Array.from({ length: Math.min(4, texts.length) }, async () => {
      while (cursor < texts.length) {
        const idx = cursor;
        cursor += 1;
        const text = texts[idx];
        if (!text.trim() || text.length > 900) {
          results[idx] = text;
          continue;
        }
        try {
          results[idx] = await translateOne(text, tl);
        } catch {
          results[idx] = text;
        }
      }
    });
    await Promise.all(workers);
    return NextResponse.json({ translations: results });
  } catch {
    return NextResponse.json({ translations: [] }, { status: 400 });
  }
}
