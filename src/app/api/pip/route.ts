import { answerPip, type PipQuestion } from "@/lib/pip";
import { getPortfolioData, type PortfolioData } from "@/lib/portfolio-data";

export const runtime = "nodejs";

const minute = 60_000;
let windowStart = 0;
let requests = 0;
const clients = new Map<string, number>();
let portfolio: Promise<PortfolioData> | undefined;
let expires = 0;

function allowRequest(request: Request) {
  const now = Date.now();
  if (now - windowStart >= minute) {
    windowStart = now;
    clients.clear();
    requests = 0;
  }
  // Vercel sets this header itself. Elsewhere, share a per-instance allowance.
  const client = process.env.VERCEL === "1" ? request.headers.get("x-vercel-forwarded-for")?.slice(0, 100) : undefined;
  const used = client ? clients.get(client) || 0 : 0;
  if (requests >= 90 || used >= 12) return false;
  requests++;
  if (client) clients.set(client, used + 1);
  return true;
}

function readPortfolio() {
  if (!portfolio || Date.now() >= expires) {
    expires = Date.now() + minute;
    portfolio = getPortfolioData().then(data => {
      if (data.unavailable.length) expires = Date.now() + 5000;
      return data;
    }).catch(error => {
      portfolio = undefined;
      throw error;
    });
  }
  return portfolio;
}

const maxBody = 2048;
async function readQuestion(request: Request): Promise<PipQuestion | undefined> {
  if (!request.body || Number(request.headers.get("content-length")) > maxBody) return;
  const reader = request.body.getReader();
  const chunks: Uint8Array[] = [];
  let size = 0;
  const timer = setTimeout(() => { void reader.cancel().catch(() => {}); }, 3000);
  try {
    for (;;) {
      const { done, value } = await reader.read();
      if (done) break;
      size += value.length;
      if (size > maxBody) {
        await reader.cancel();
        return;
      }
      chunks.push(value);
    }
    const parsed = JSON.parse(Buffer.concat(chunks).toString("utf8"));
    if (!parsed || Object.keys(parsed).some(key => key !== "question" && key !== "context")) return;
    const { question, context } = parsed;
    if (typeof question !== "string" || !question.trim() || question.length > 320) return;
    if (context !== undefined && (typeof context !== "string" || context.length > 256)) return;
    return { question: question.trim(), context };
  } catch {
    return;
  } finally {
    clearTimeout(timer);
    reader.releaseLock();
  }
}

export async function POST(request: Request) {
  const headers = { "Cache-Control": "no-store" };
  const origin = request.headers.get("origin");
  // Next can reconstruct request.url with an internal hostname behind an ingress.
  // Fetch Metadata is set by the browser. The incoming Host is also available on plain next start.
  const site = request.headers.get("sec-fetch-site");
  const url = new URL(request.url);
  const host = request.headers.get("host");
  const validOrigin = !origin || origin === url.origin || (host && origin === url.protocol + "//" + host);
  if (site === "cross-site" || (site !== "same-origin" && !validOrigin)) {
    return Response.json({ error: "Please ask Pip from the portfolio." }, { status: 403, headers });
  }
  if (request.headers.get("content-type")?.split(";")[0].trim().toLowerCase() !== "application/json") {
    return Response.json({ error: "Send one question as JSON." }, { status: 415, headers });
  }
  if (!allowRequest(request)) {
    return Response.json({ error: "Pip is getting several questions. Please try again in a minute." }, { status: 429, headers: { ...headers, "Retry-After": "60" } });
  }
  const input = await readQuestion(request);
  if (!input) return Response.json({ error: "Send a question between 1 and 320 characters." }, { status: 400, headers });
  try {
    return Response.json(await answerPip(input, readPortfolio, process.env.GROQ_API_KEY), { headers });
  } catch {
    return Response.json({ error: "Pip couldn’t load the portfolio. Please try again." }, { status: 503, headers });
  }
}
