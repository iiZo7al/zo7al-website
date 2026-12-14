import { hasAdminSession } from "@/lib/server/admin-account";
import { privateHeaders, readJSON, sameOrigin } from "@/lib/server/site-security";
import {
  createSolarTournament,
  deleteSolarTournament,
  getSolarTournaments,
} from "@/lib/server/solar-tournaments";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  if (!(await hasAdminSession(request, "solar:tournaments"))) {
    return Response.json({ error: "UNAUTHORIZED" }, { status: 401, headers: privateHeaders });
  }
  try {
    const tournaments = await getSolarTournaments();
    return Response.json({ ok: true, tournaments }, { headers: privateHeaders });
  } catch {
    return Response.json({ error: "UNAVAILABLE" }, { status: 503, headers: privateHeaders });
  }
}

export async function POST(request: Request) {
  if (!(await hasAdminSession(request, "solar:tournaments"))) {
    return Response.json({ error: "UNAUTHORIZED" }, { status: 401, headers: privateHeaders });
  }
  if (!sameOrigin(request)) {
    return Response.json({ error: "INVALID" }, { status: 403, headers: privateHeaders });
  }
  try {
    const body = (await readJSON(request, 16000)) as {
      title?: string;
      description?: string;
      gameId?: string;
      gameLabel?: string;
      backgroundUrl?: string;
      scheduledAt?: string;
      endsAt?: string;
    };
    if (
      !body ||
      typeof body.title !== "string" ||
      typeof body.gameId !== "string" ||
      typeof body.scheduledAt !== "string"
    ) {
      return Response.json({ error: "INVALID" }, { status: 400, headers: privateHeaders });
    }

    const tournament = await createSolarTournament({
      title: body.title,
      description: typeof body.description === "string" ? body.description : "",
      gameId: body.gameId,
      gameLabel: typeof body.gameLabel === "string" ? body.gameLabel : body.gameId,
      backgroundUrl: typeof body.backgroundUrl === "string" ? body.backgroundUrl : undefined,
      scheduledAt: body.scheduledAt,
      endsAt: typeof body.endsAt === "string" ? body.endsAt : undefined,
    });
    if (!tournament) {
      return Response.json({ error: "INVALID" }, { status: 400, headers: privateHeaders });
    }
    return Response.json({ ok: true, tournament }, { headers: privateHeaders });
  } catch {
    return Response.json({ error: "UNAVAILABLE" }, { status: 503, headers: privateHeaders });
  }
}

export async function DELETE(request: Request) {
  if (!(await hasAdminSession(request, "solar:tournaments"))) {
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
    const deleted = await deleteSolarTournament(id);
    return Response.json({ ok: deleted }, { headers: privateHeaders });
  } catch {
    return Response.json({ error: "UNAVAILABLE" }, { status: 503, headers: privateHeaders });
  }
}
