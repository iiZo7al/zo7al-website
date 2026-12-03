import { accountHeaders, accountUser } from "@/lib/server/account-auth";
import { privateHeaders, readJSON, sameOrigin } from "@/lib/server/site-security";
import { getSolarMembers } from "@/lib/server/solar-members";
import { recordSolarMeetingAttendance } from "@/lib/server/solar-meetings";
import { isAcceptedSolarMember } from "@/lib/server/solar-member-status";
import type { SolarMeetingAttendanceStatus } from "@/lib/data/solar-meetings";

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

    const body = (await readJSON(request, 4000)) as {
      meetingId?: string;
      status?: SolarMeetingAttendanceStatus;
      reason?: string;
    };
    const meetingId = typeof body?.meetingId === "string" ? body.meetingId.trim() : "";
    const status = typeof body?.status === "string" ? body.status : undefined;
    const reason = typeof body?.reason === "string" ? body.reason.trim() : undefined;

    if (!meetingId || !status || !["attending", "maybe", "not_attending"].includes(status)) {
      return Response.json({ error: "INVALID" }, { status: 400, headers: privateHeaders });
    }

    // Require reason for "maybe" and "not_attending"
    if ((status === "maybe" || status === "not_attending") && !reason) {
      return Response.json({ error: "REASON_REQUIRED" }, { status: 400, headers: privateHeaders });
    }

    const members = await getSolarMembers();
    const memberRecord = members.find((m) => m.userId === user.id);

    const recorded = await recordSolarMeetingAttendance({
      meetingId,
      memberId: memberRecord?.id,
      userId: user.id,
      status,
      reason,
    });

    if (!recorded) {
      return Response.json({ error: "NOT_FOUND" }, { status: 404, headers: privateHeaders });
    }

    return Response.json({ ok: true }, { headers: privateHeaders });
  } catch {
    return Response.json({ error: "UNAVAILABLE" }, { status: 503, headers: privateHeaders });
  }
}
