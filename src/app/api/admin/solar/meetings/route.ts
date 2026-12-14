import { hasAdminSession } from "@/lib/server/admin-account";
import { privateHeaders, readJSON, sameOrigin } from "@/lib/server/site-security";
import {
  createSolarMeeting,
  deleteSolarMeeting,
  getSolarMeetings,
  reviewSolarMeetingRsvp,
} from "@/lib/server/solar-meetings";
import type { SolarMeetingAudience } from "@/lib/data/solar-meetings";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  if (!(await hasAdminSession(request, "solar:meetings"))) {
    return Response.json({ error: "UNAUTHORIZED" }, { status: 401, headers: privateHeaders });
  }
  try {
    const meetings = await getSolarMeetings();
    return Response.json({ ok: true, meetings }, { headers: privateHeaders });
  } catch {
    return Response.json({ error: "UNAVAILABLE" }, { status: 503, headers: privateHeaders });
  }
}

export async function POST(request: Request) {
  if (!(await hasAdminSession(request, "solar:meetings"))) {
    return Response.json({ error: "UNAUTHORIZED" }, { status: 401, headers: privateHeaders });
  }
  if (!sameOrigin(request)) {
    return Response.json({ error: "INVALID" }, { status: 403, headers: privateHeaders });
  }
  try {
    const body = (await readJSON(request, 16000)) as {
      title?: string;
      description?: string;
      audience?: SolarMeetingAudience;
      discordUrl?: string;
      scheduledAt?: string;
      endsAt?: string;
    };
    if (
      !body ||
      typeof body.title !== "string" ||
      typeof body.audience !== "string"
    ) {
      return Response.json({ error: "INVALID" }, { status: 400, headers: privateHeaders });
    }

    const meeting = await createSolarMeeting({
      title: body.title,
      description: typeof body.description === "string" ? body.description : "",
      audience: body.audience,
      discordUrl: typeof body.discordUrl === "string" ? body.discordUrl : undefined,
      scheduledAt: typeof body.scheduledAt === "string" ? body.scheduledAt : undefined,
      endsAt: typeof body.endsAt === "string" ? body.endsAt : undefined,
    });
    if (!meeting) {
      return Response.json({ error: "INVALID" }, { status: 400, headers: privateHeaders });
    }
    return Response.json({ ok: true, meeting }, { headers: privateHeaders });
  } catch {
    return Response.json({ error: "UNAVAILABLE" }, { status: 503, headers: privateHeaders });
  }
}

export async function PATCH(request: Request) {
  if (!(await hasAdminSession(request, "solar:meetings"))) {
    return Response.json({ error: "UNAUTHORIZED" }, { status: 401, headers: privateHeaders });
  }
  if (!sameOrigin(request)) {
    return Response.json({ error: "INVALID" }, { status: 403, headers: privateHeaders });
  }
  try {
    const body = (await readJSON(request, 8000)) as {
      meetingId?: string;
      userId?: string;
      approvalStatus?: "approved" | "rejected";
    };
    if (
      !body ||
      typeof body.meetingId !== "string" ||
      typeof body.userId !== "string" ||
      (body.approvalStatus !== "approved" && body.approvalStatus !== "rejected")
    ) {
      return Response.json({ error: "INVALID" }, { status: 400, headers: privateHeaders });
    }

    const meeting = await reviewSolarMeetingRsvp({
      meetingId: body.meetingId.trim(),
      userId: body.userId.trim(),
      approvalStatus: body.approvalStatus,
    });
    if (!meeting) {
      return Response.json({ error: "NOT_FOUND" }, { status: 404, headers: privateHeaders });
    }
    return Response.json({ ok: true, meeting }, { headers: privateHeaders });
  } catch {
    return Response.json({ error: "UNAVAILABLE" }, { status: 503, headers: privateHeaders });
  }
}

export async function DELETE(request: Request) {
  if (!(await hasAdminSession(request, "solar:meetings"))) {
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
    const deleted = await deleteSolarMeeting(id);
    return Response.json({ ok: deleted }, { headers: privateHeaders });
  } catch {
    return Response.json({ error: "UNAVAILABLE" }, { status: 503, headers: privateHeaders });
  }
}
