import { accountHeaders, accountUser } from "@/lib/server/account-auth";
import { limitAttempt } from "@/lib/server/site-content";
import { privateHeaders, readJSON, sameOrigin } from "@/lib/server/site-security";
import { getSolarMembers } from "@/lib/server/solar-members";
import {
  createSolarCreatorRequest,
  deleteSolarCreatorRequest,
  updateSolarCreatorRequestStatus,
} from "@/lib/server/solar-creator-requests";
import {
  getSolarProductionRole,
  isSolarContentCreator,
  type SolarCreatorTargetRole,
} from "@/lib/data/solar-creator-requests";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  const headers = accountHeaders();
  if (!sameOrigin(request)) {
    return Response.json({ error: "INVALID" }, { status: 403, headers: privateHeaders });
  }

  try {
    const user = await accountUser(request, headers);
    if (!user) {
      return Response.json({ error: "AUTH_REQUIRED" }, { status: 401, headers: privateHeaders });
    }

    const ip =
      request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ?? "unknown";
    if (
      !(await limitAttempt("solar-creq:ip:" + ip, 20, 900)) ||
      !(await limitAttempt("solar-creq:user:" + user.id, 15, 900))
    ) {
      return Response.json({ error: "RATE_LIMIT" }, { status: 429, headers: privateHeaders });
    }

    const members = await getSolarMembers();
    const memberRecord = members.find((m) => m.userId === user.id);
    if (!memberRecord || !isSolarContentCreator(memberRecord.rank)) {
      return Response.json({ error: "FORBIDDEN" }, { status: 403, headers: privateHeaders });
    }

    const body = (await readJSON(request, 16000)) as {
      targetRole?: SolarCreatorTargetRole;
      targetMemberId?: string;
      title?: string;
      details?: string;
    };
    if (
      !body ||
      typeof body.targetRole !== "string" ||
      typeof body.title !== "string"
    ) {
      return Response.json({ error: "INVALID" }, { status: 400, headers: privateHeaders });
    }

    let targetMemberId: string | undefined;
    let targetMemberName: string | undefined;
    if (typeof body.targetMemberId === "string" && body.targetMemberId.trim()) {
      const targetMember = members.find(
        (m) =>
          m.id === body.targetMemberId?.trim() &&
          getSolarProductionRole(m.rank) === body.targetRole,
      );
      if (targetMember) {
        targetMemberId = targetMember.id;
        targetMemberName = targetMember.name;
      }
    }

    const created = await createSolarCreatorRequest({
      creatorMemberId: memberRecord.id,
      creatorUserId: user.id,
      creatorName: memberRecord.name,
      creatorRank: memberRecord.rank,
      targetRole: body.targetRole,
      targetMemberId,
      targetMemberName,
      title: body.title,
      details: typeof body.details === "string" ? body.details : "",
    });
    if (!created) {
      return Response.json({ error: "INVALID" }, { status: 400, headers: privateHeaders });
    }

    return Response.json({ ok: true, request: created }, { headers: privateHeaders });
  } catch {
    return Response.json({ error: "UNAVAILABLE" }, { status: 503, headers: privateHeaders });
  }
}

export async function PATCH(request: Request) {
  const headers = accountHeaders();
  if (!sameOrigin(request)) {
    return Response.json({ error: "INVALID" }, { status: 403, headers: privateHeaders });
  }

  try {
    const user = await accountUser(request, headers);
    if (!user) {
      return Response.json({ error: "AUTH_REQUIRED" }, { status: 401, headers: privateHeaders });
    }

    const members = await getSolarMembers();
    const memberRecord = members.find((m) => m.userId === user.id);
    const productionRole = memberRecord ? getSolarProductionRole(memberRecord.rank) : null;
    if (!memberRecord || !productionRole) {
      return Response.json({ error: "FORBIDDEN" }, { status: 403, headers: privateHeaders });
    }

    const body = (await readJSON(request, 16000)) as {
      id?: string;
      status?: "accepted" | "completed" | "rejected";
      responseNote?: string;
    };
    if (
      !body ||
      typeof body.id !== "string" ||
      (body.status !== "accepted" &&
        body.status !== "completed" &&
        body.status !== "rejected")
    ) {
      return Response.json({ error: "INVALID" }, { status: 400, headers: privateHeaders });
    }

    const updated = await updateSolarCreatorRequestStatus({
      id: body.id.trim(),
      handlerRole: productionRole,
      handlerMemberId: memberRecord.id,
      handlerUserId: user.id,
      handlerName: memberRecord.name,
      status: body.status,
      responseNote: typeof body.responseNote === "string" ? body.responseNote : undefined,
    });

    if (!updated) {
      return Response.json({ error: "NOT_FOUND" }, { status: 404, headers: privateHeaders });
    }

    return Response.json({ ok: true, request: updated }, { headers: privateHeaders });
  } catch {
    return Response.json({ error: "UNAVAILABLE" }, { status: 503, headers: privateHeaders });
  }
}

export async function DELETE(request: Request) {
  const headers = accountHeaders();
  if (!sameOrigin(request)) {
    return Response.json({ error: "INVALID" }, { status: 403, headers: privateHeaders });
  }

  try {
    const user = await accountUser(request, headers);
    if (!user) {
      return Response.json({ error: "AUTH_REQUIRED" }, { status: 401, headers: privateHeaders });
    }

    const url = new URL(request.url);
    const id = url.searchParams.get("id")?.trim() || "";
    if (!id) {
      return Response.json({ error: "INVALID" }, { status: 400, headers: privateHeaders });
    }

    const deleted = await deleteSolarCreatorRequest({
      id,
      creatorUserId: user.id,
    });
    return Response.json({ ok: deleted }, { headers: privateHeaders });
  } catch {
    return Response.json({ error: "UNAVAILABLE" }, { status: 503, headers: privateHeaders });
  }
}
