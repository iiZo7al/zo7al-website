import { hasAdminSession } from "@/lib/server/admin-account";
import { privateHeaders, sameOrigin } from "@/lib/server/site-security";
import {
  adminDeleteSolarCreatorRequest,
  getSolarCreatorRequests,
} from "@/lib/server/solar-creator-requests";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  if (!(await hasAdminSession(request, "solar:creator_requests"))) {
    return Response.json({ error: "UNAUTHORIZED" }, { status: 401, headers: privateHeaders });
  }
  try {
    const requests = await getSolarCreatorRequests();
    return Response.json({ ok: true, requests }, { headers: privateHeaders });
  } catch {
    return Response.json({ error: "UNAVAILABLE" }, { status: 503, headers: privateHeaders });
  }
}

export async function DELETE(request: Request) {
  if (!(await hasAdminSession(request, "solar:creator_requests"))) {
    return Response.json({ error: "UNAUTHORIZED" }, { status: 401, headers: privateHeaders });
  }
  if (!sameOrigin(request)) {
    return Response.json({ error: "INVALID" }, { status: 403, headers: privateHeaders });
  }
  try {
    const url = new URL(request.url);
    const id = url.searchParams.get("id")?.trim() || "";
    if (!id) {
      return Response.json({ error: "INVALID" }, { status: 400, headers: privateHeaders });
    }
    const deleted = await adminDeleteSolarCreatorRequest(id);
    return Response.json({ ok: deleted }, { headers: privateHeaders });
  } catch {
    return Response.json({ error: "UNAVAILABLE" }, { status: 503, headers: privateHeaders });
  }
}
