import { accountHeaders, accountUser } from "@/lib/server/account-auth";
import { privateHeaders, readJSON, sameOrigin } from "@/lib/server/site-security";
import { getSolarMembers } from "@/lib/server/solar-members";
import { recordSolarTeamClipAttendance } from "@/lib/server/solar-clips";
import { isAcceptedSolarMember } from "@/lib/server/solar-member-status";
import type { SolarClipAttendanceStatus } from "@/lib/data/solar-clips";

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

    const isMember = await isAcceptedSolarMember(user.id);
    if (!isMember) {
      return Response.json({ error: "FORBIDDEN" }, { status: 403, headers: privateHeaders });
    }

    const body = (await readJSON(request, 4000)) as { clipId?: string; status?: SolarClipAttendanceStatus };
    const clipId = typeof body?.clipId === "string" ? body.clipId.trim() : "";
    const status = typeof body?.status === "string" ? body.status : undefined;
    if (!clipId || !status || !["attending", "maybe", "not_attending"].includes(status)) {
      return Response.json({ error: "INVALID" }, { status: 400, headers: privateHeaders });
    }

    const members = await getSolarMembers();
    const memberRecord = members.find((m) => m.userId === user.id);

    const recorded = await recordSolarTeamClipAttendance({
      clipId,
      memberId: memberRecord?.id,
      userId: user.id,
      status,
    });

    if (!recorded) {
      return Response.json({ error: "NOT_FOUND" }, { status: 404, headers: privateHeaders });
    }

    return Response.json({ ok: true }, { headers: privateHeaders });
  } catch {
    return Response.json({ error: "UNAVAILABLE" }, { status: 503, headers: privateHeaders });
  }
}