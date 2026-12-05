import { visitorStore } from "@/lib/visitor-counter";
import { visitorResponse } from "@/lib/visitor-request";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  return visitorResponse(request, visitorStore);
}

export const POST = GET;
