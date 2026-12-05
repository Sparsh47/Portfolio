import type { VisitorStore } from "./visitor-counter";

const cookie = "atlas_visitor";
export const visitorIdPattern = /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
export const automatedAgentPattern = /bot\b|spider|crawler|headless|lighthouse|pagespeed|playwright|puppeteer|selenium|prerender|slurp|facebookexternalhit|preview/i;

function reply(body: object, status = 200, setCookie?: string) {
  const headers = new Headers({ "Cache-Control": "private, no-store" });
  if (setCookie) headers.set("Set-Cookie", setCookie);
  return Response.json(body, { status, headers });
}

export async function visitorResponse(
  request: Request,
  getStore: () => VisitorStore,
) {
  try {
    if (request.method === "GET" || request.method === "HEAD") return reply({ count: await getStore().read() });
    if (request.method !== "POST") return reply({ error: "Method not supported" }, 405);
    const origin = request.headers.get("origin");
    const site = request.headers.get("sec-fetch-site");
    const url = new URL(request.url);
    // A reverse proxy may forward an HTTP request for the site's public HTTPS origin.
    const host = request.headers.get("host");
    const forwarded = request.headers.get("x-forwarded-host")?.split(",")[0].trim();
    const sameOrigin = origin === url.origin || [host, forwarded].some(value => value && origin === "https://" + value);
    if (!origin || !sameOrigin || (site && site !== "same-origin")) {
      return reply({ error: "Same-origin request required" }, 403);
    }
    const agent = request.headers.get("user-agent") || "";
    const purpose = [request.headers.get("purpose"), request.headers.get("sec-purpose")].join(" ");
    if (!agent || automatedAgentPattern.test(agent) || /prefetch|prerender/i.test(purpose)) {
      return reply({ count: await getStore().read() });
    }
    const saved = request.headers.get("cookie")?.split(";").map(part => part.trim())
      .find(part => part.startsWith(cookie + "="))?.slice(cookie.length + 1);
    const candidate = request.headers.get("x-atlas-visitor") ?? "";
    if (candidate !== "cookie" && !visitorIdPattern.test(candidate)) return reply({ error: "Invalid visit" }, 400);
    const visitor = saved && visitorIdPattern.test(saved) ? saved : candidate;
    if (visitor === "cookie") return reply({ count: await getStore().read() });
    const count = await getStore().record(visitor);
    const secure = origin.startsWith("https://") ? "; Secure" : "";
    return reply({ count }, 200, `${cookie}=${visitor}; Path=/api/visitors; Max-Age=34560000; HttpOnly; SameSite=Lax${secure}`);
  } catch {
    return reply({ error: "Visitor count unavailable" }, 503);
  }
}
