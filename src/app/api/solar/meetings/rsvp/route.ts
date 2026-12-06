import { accountHeaders, accountUser } from "@/lib/server/account-auth";
import { privateHeaders, readJSON, sameOrigin } from "@/lib/server/site-security";
import { getSolarMembers } from "@/lib/server/solar-members";
import { submitSolarMeetingRsvp } from "@/lib/server/solar-meetings";
import { isAcceptedSolarMember } from "@/lib/server/solar-member-status";
import type { SolarRsvpStatus } from "@/lib/data/solar-meetings";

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

    const body = (await readJSON(request, 8000)) as {
      meetingId?: string;
      status?: SolarRsvpStatus;
      reason?: string;
    };

    const meetingId = typeof body?.meetingId === "string" ? body.meetingId.trim() : "";
    const status = body?.status;
    const reason = typeof body?.reason === "string" ? body.reason.trim() : "";

    if (
      !meetingId ||
      (status !== "attending" && status !== "maybe" && status !== "not_attending")
    ) {
      return Response.json({ error: "INVALID" }, { status: 400, headers: privateHeaders });
    }

    if ((status === "maybe" || status === "not_attending") && !reason) {
      return Response.json({ error: "REASON_REQUIRED" }, { status: 400, headers: privateHeaders });
    }

    const members = await getSolarMembers();
    const memberRecord = members.find((m) => m.userId === user.id);

    const rsvp = await submitSolarMeetingRsvp({
      meetingId,
      memberId: memberRecord?.id ?? "",
      userId: user.id,
      memberName: memberRecord?.name ?? user.email?.split("@")[0] ?? "عضو Solar",
      memberRank: memberRecord?.rank ?? "",
      status,
      reason,
    });

    if (!rsvp) {
      return Response.json({ error: "NOT_FOUND" }, { status: 404, headers: privateHeaders });
    }

    return Response.json({ ok: true, rsvp }, { headers: privateHeaders });
  } catch {
    return Response.json({ error: "UNAVAILABLE" }, { status: 503, headers: privateHeaders });
  }
}
