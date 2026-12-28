import { NextResponse, type NextRequest } from "next/server";
import { appendFile, mkdir } from "node:fs/promises";
import path from "node:path";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const WINDOW_MS = 60_000;
const MAX_REQUESTS = 5;
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

type Bucket = { count: number; resetAt: number };

// Simple in-memory limiter. It resets when the server restarts, which is fine for the demo.
const buckets = new Map<string, Bucket>();

function getClientKey(req: NextRequest): string {
  const forwarded = req.headers.get("x-forwarded-for");
  if (forwarded) return forwarded.split(",")[0].trim() || "unknown";
  return req.headers.get("x-real-ip") || "local";
}

function rateLimit(key: string): { allowed: boolean; retryAfter: number } {
  const now = Date.now();
  const bucket = buckets.get(key);
  if (!bucket || now >= bucket.resetAt) {
    buckets.set(key, { count: 1, resetAt: now + WINDOW_MS });
    return { allowed: true, retryAfter: 0 };
  }
  if (bucket.count >= MAX_REQUESTS) {
    return { allowed: false, retryAfter: Math.max(1, Math.ceil((bucket.resetAt - now) / 1000)) };
  }
  bucket.count += 1;
  return { allowed: true, retryAfter: 0 };
}

// Remove control characters and trim; JSON.stringify handles escaping on write.
function clean(value: unknown): string {
  if (typeof value !== "string") return "";
  return value.replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, "").trim();
}

export async function POST(req: NextRequest) {
  const key = getClientKey(req);
  const limit = rateLimit(key);
  if (!limit.allowed) {
    return NextResponse.json(
      { ok: false, error: "Too many messages in a short time. Please wait a minute and try again." },
      { status: 429, headers: { "Retry-After": String(limit.retryAfter) } },
    );
  }

  const declaredLength = Number(req.headers.get("content-length") || 0);
  if (declaredLength > 20_000) {
    return NextResponse.json({ ok: false, error: "Message is too large." }, { status: 400 });
  }

  let body: Record<string, unknown>;
  try {
    const raw = await req.text();
    if (raw.length > 20_000) {
      return NextResponse.json({ ok: false, error: "Message is too large." }, { status: 400 });
    }
    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) throw new Error("not an object");
    body = parsed as Record<string, unknown>;
  } catch {
    return NextResponse.json({ ok: false, error: "Invalid request. Expected a JSON object." }, { status: 400 });
  }

  // Honeypot: a hidden field real people never see. Bots that fill it are rejected.
  if (clean(body.company).length > 0) {
    return NextResponse.json({ ok: false, error: "Your message could not be accepted." }, { status: 400 });
  }

  const name = clean(body.name);
  const email = clean(body.email).toLowerCase();
  const message = clean(body.message);

  const fields: { name?: string; email?: string; message?: string } = {};
  if (name.length < 2 || name.length > 80) fields.name = "Please enter your name (2–80 characters).";
  if (email.length > 254 || !EMAIL_RE.test(email)) fields.email = "Please enter a valid e-mail address.";
  if (message.length < 10 || message.length > 4000) fields.message = "Message must be between 10 and 4000 characters.";

  if (Object.keys(fields).length > 0) {
    return NextResponse.json({ ok: false, error: "Please check the highlighted fields.", fields }, { status: 400 });
  }

  try {
    const configuredDir = process.env.DATA_DIR;
    const dataDir = configuredDir
      ? path.resolve(/* turbopackIgnore: true */ configuredDir)
      : path.join(process.cwd(), "data");
    await mkdir(dataDir, { recursive: true });
    const entry = { receivedAt: new Date().toISOString(), name, email, message };
    await appendFile(path.join(dataDir, "messages.jsonl"), `${JSON.stringify(entry)}\n`, "utf8");
  } catch (err) {
    console.error("contact: failed to store message", err);
    return NextResponse.json({ ok: false, error: "The message could not be stored. Please try again later." }, { status: 500 });
  }

  return NextResponse.json({ ok: true });
}
