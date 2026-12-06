import "server-only";
import crypto from "node:crypto";
import { siteDatabase } from "@/lib/server/site-db";
import { getSolarMembers } from "@/lib/server/solar-members";
import { getSolarSettings } from "@/lib/server/solar-settings";
import { createSolarWarningPledge } from "@/lib/server/solar-warnings";
import {
  SOLAR_MEETING_AUDIENCES,
  doesRankMatchMeetingAudience,
  getDefaultMeetingDiscordUrl,
  type SolarEventRsvp,
  type SolarMeeting,
  type SolarMeetingAudience,
  type SolarRsvpApprovalStatus,
  type SolarRsvpStatus,
} from "@/lib/data/solar-meetings";

const CACHE_KEY = "solar_meetings";
const VALID_AUDIENCES = new Set<string>(SOLAR_MEETING_AUDIENCES.map((a) => a.id));
const VALID_RSVP_STATUSES = new Set<string>(["attending", "maybe", "not_attending"]);
const VALID_APPROVAL_STATUSES = new Set<string>(["pending", "approved", "rejected"]);

function safeDiscordUrl(raw: unknown, audience: SolarMeetingAudience): string {
  if (typeof raw === "string") {
    const trimmed = raw.trim();
    if (trimmed) {
      try {
        const parsed = new URL(trimmed);
        if (parsed.protocol === "https:" || parsed.protocol === "http:") {
          return parsed.toString();
        }
      } catch {
        // fallback to default
      }
    }
  }
  return getDefaultMeetingDiscordUrl(audience);
}

function sanitizeStringArray(raw: unknown): string[] {
  if (!Array.isArray(raw)) return [];
  return Array.from(
    new Set(
      raw.filter((v): v is string => typeof v === "string" && v.trim().length > 0).map((v) => v.trim()),
    ),
  );
}

export function sanitizeRsvps(raw: unknown): SolarEventRsvp[] {
  if (!Array.isArray(raw)) return [];
  const out: SolarEventRsvp[] = [];
  const seen = new Set<string>();
  for (const item of raw) {
    if (!item || typeof item !== "object") continue;
    const r = item as Record<string, unknown>;
    const userId = typeof r.userId === "string" ? r.userId.trim() : "";
    const memberId = typeof r.memberId === "string" ? r.memberId.trim() : "";
    const memberName = typeof r.memberName === "string" ? r.memberName.trim().slice(0, 80) : "";
    const memberRank = typeof r.memberRank === "string" ? r.memberRank.trim().slice(0, 80) : "";
    const status =
      typeof r.status === "string" && VALID_RSVP_STATUSES.has(r.status)
        ? (r.status as SolarRsvpStatus)
        : null;
    if (!userId || !memberName || !status || seen.has(userId)) continue;
    seen.add(userId);

    const reason =
      typeof r.reason === "string" && r.reason.trim()
        ? r.reason.trim().slice(0, 500)
        : undefined;
    const approvalStatus =
      status === "not_attending" &&
      typeof r.approvalStatus === "string" &&
      VALID_APPROVAL_STATUSES.has(r.approvalStatus)
        ? (r.approvalStatus as SolarRsvpApprovalStatus)
        : status === "not_attending"
          ? "pending"
          : undefined;

    out.push({
      memberId,
      userId,
      memberName,
      memberRank,
      status,
      ...(reason ? { reason } : {}),
      ...(approvalStatus ? { approvalStatus } : {}),
      updatedAt:
        typeof r.updatedAt === "string" && Number.isFinite(Date.parse(r.updatedAt))
          ? new Date(r.updatedAt).toISOString()
          : new Date().toISOString(),
    });
  }
  return out;
}

function sanitizeMeeting(raw: unknown): SolarMeeting | null {
  if (!raw || typeof raw !== "object") return null;
  const r = raw as Record<string, unknown>;
  const id = typeof r.id === "string" && r.id.trim() ? r.id.trim() : "";
  const title = typeof r.title === "string" ? r.title.trim().slice(0, 160) : "";
  const description = typeof r.description === "string" ? r.description.trim().slice(0, 1500) : "";
  const audience =
    typeof r.audience === "string" && VALID_AUDIENCES.has(r.audience)
      ? (r.audience as SolarMeetingAudience)
      : null;
  if (!id || !title || !audience) return null;

  const scheduledAt =
    typeof r.scheduledAt === "string" && r.scheduledAt.trim() && Number.isFinite(Date.parse(r.scheduledAt))
      ? new Date(r.scheduledAt).toISOString()
      : undefined;

  const endsAt =
    typeof r.endsAt === "string" && r.endsAt.trim() && Number.isFinite(Date.parse(r.endsAt))
      ? new Date(r.endsAt).toISOString()
      : undefined;

  const createdAt =
    typeof r.createdAt === "string" && Number.isFinite(Date.parse(r.createdAt))
      ? new Date(r.createdAt).toISOString()
      : new Date().toISOString();

  return {
    id,
    title,
    description,
    audience,
    discordUrl: safeDiscordUrl(r.discordUrl, audience),
    ...(scheduledAt ? { scheduledAt } : {}),
    ...(endsAt ? { endsAt } : {}),
    attendedMemberIds: sanitizeStringArray(r.attendedMemberIds),
    attendedUserIds: sanitizeStringArray(r.attendedUserIds),
    warnedUserIds: sanitizeStringArray(r.warnedUserIds),
    rsvps: sanitizeRsvps(r.rsvps),
    autoWarnProcessed: r.autoWarnProcessed === true,
    ...(typeof r.warnedCount === "number" ? { warnedCount: r.warnedCount } : {}),
    createdAt,
  };
}

async function saveMeetings(meetings: SolarMeeting[]): Promise<void> {
  const db = await siteDatabase();
  await db.query(
    `INSERT INTO site_platform_cache (platform, payload, updated_at)
     VALUES ($1, $2, now())
     ON CONFLICT (platform)
     DO UPDATE SET payload = $2, updated_at = now()`,
    [CACHE_KEY, JSON.stringify({ meetings })],
  );
}

async function readRawMeetings(): Promise<SolarMeeting[]> {
  try {
    const db = await siteDatabase();
    const res = await db.query(
      "SELECT payload FROM site_platform_cache WHERE platform = $1 LIMIT 1",
      [CACHE_KEY],
    );
    const rawList = res.rows[0]?.payload?.meetings;
    if (!Array.isArray(rawList)) return [];
    return rawList
      .map(sanitizeMeeting)
      .filter((m): m is SolarMeeting => m !== null)
      .sort((a, b) => Date.parse(b.createdAt) - Date.parse(a.createdAt));
  } catch {
    return [];
  }
}

export function getMeetingEndTimestamp(meeting: SolarMeeting): number | null {
  if (meeting.endsAt && Number.isFinite(Date.parse(meeting.endsAt))) {
    return Date.parse(meeting.endsAt);
  }
  if (meeting.scheduledAt && Number.isFinite(Date.parse(meeting.scheduledAt))) {
    return Date.parse(meeting.scheduledAt) + 60 * 60 * 1000;
  }
  return null;
}

export async function processExpiredMeetingsAutoWarnings(
  meetings: SolarMeeting[],
): Promise<SolarMeeting[]> {
  const now = Date.now();
  const needsProcessing = meetings.some((m) => {
    if (m.autoWarnProcessed) return false;
    const endMs = getMeetingEndTimestamp(m);
    return endMs !== null && now > endMs;
  });

  if (!needsProcessing) return meetings;

  try {
    const [members, settings] = await Promise.all([
      getSolarMembers(),
      getSolarSettings(),
    ]);
    const customAdminLabels = settings.customAdminSubTypes.map((s) => s.label);
    let changed = false;

    const updated = [...meetings];
    for (let i = 0; i < updated.length; i++) {
      const m = updated[i];
      if (m.autoWarnProcessed) continue;
      const endMs = getMeetingEndTimestamp(m);
      if (endMs === null || now <= endMs) continue;

      const attendedMembers = new Set(m.attendedMemberIds ?? []);
      const attendedUsers = new Set(m.attendedUserIds ?? []);
      const warnedUsers = new Set(m.warnedUserIds ?? []);
      const rsvpByUser = new Map((m.rsvps ?? []).map((r) => [r.userId, r]));

      const absentMembers = members.filter((member) => {
        if (!doesRankMatchMeetingAudience(member.rank, m.audience, customAdminLabels)) {
          return false;
        }
        if (attendedMembers.has(member.id)) return false;
        if (member.userId && attendedUsers.has(member.userId)) return false;

        // Excused if not_attending was approved by admin
        const rsvp = member.userId ? rsvpByUser.get(member.userId) : undefined;
        if (rsvp && rsvp.status === "not_attending" && rsvp.approvalStatus === "approved") {
          return false;
        }
        return true;
      });

      let warnedCount = 0;
      for (const member of absentMembers) {
        if (member.userId && warnedUsers.has(member.userId)) continue;
        const created = await createSolarWarningPledge({
          memberId: member.id,
          reason: `عدم حضور الاجتماع: ${m.title}`,
          durationKey: "7_days",
        });
        if (created) {
          warnedCount++;
          if (member.userId) warnedUsers.add(member.userId);
        }
      }

      updated[i] = {
        ...m,
        autoWarnProcessed: true,
        warnedCount: warnedUsers.size || warnedCount,
        warnedUserIds: Array.from(warnedUsers),
      };
      changed = true;
    }

    if (changed) {
      await saveMeetings(updated);
    }
    return updated;
  } catch {
    return meetings;
  }
}

export async function getSolarMeetings(): Promise<SolarMeeting[]> {
  const meetings = await readRawMeetings();
  return processExpiredMeetingsAutoWarnings(meetings);
}

export async function createSolarMeeting(input: {
  title: string;
  description?: string;
  audience: SolarMeetingAudience;
  discordUrl?: string;
  scheduledAt?: string;
  endsAt?: string;
}): Promise<SolarMeeting | null> {
  if (!VALID_AUDIENCES.has(input.audience)) return null;
  const title = input.title.trim().slice(0, 160);
  if (!title) return null;

  const description = (input.description ?? "").trim().slice(0, 1500);
  const scheduledAt =
    input.scheduledAt && input.scheduledAt.trim() && Number.isFinite(Date.parse(input.scheduledAt))
      ? new Date(input.scheduledAt).toISOString()
      : undefined;

  let endsAt =
    input.endsAt && input.endsAt.trim() && Number.isFinite(Date.parse(input.endsAt))
      ? new Date(input.endsAt).toISOString()
      : undefined;

  if (scheduledAt && !endsAt) {
    endsAt = new Date(Date.parse(scheduledAt) + 60 * 60 * 1000).toISOString();
  }

  const meeting: SolarMeeting = {
    id: `meet_${crypto.randomUUID()}`,
    title,
    description,
    audience: input.audience,
    discordUrl: safeDiscordUrl(input.discordUrl, input.audience),
    ...(scheduledAt ? { scheduledAt } : {}),
    ...(endsAt ? { endsAt } : {}),
    attendedMemberIds: [],
    attendedUserIds: [],
    warnedUserIds: [],
    rsvps: [],
    autoWarnProcessed: false,
    createdAt: new Date().toISOString(),
  };

  const existing = await readRawMeetings();
  await saveMeetings([meeting, ...existing]);
  return meeting;
}

export async function recordSolarMeetingAttendance(input: {
  meetingId: string;
  memberId?: string;
  userId: string;
}): Promise<boolean> {
  const existing = await readRawMeetings();
  const idx = existing.findIndex((m) => m.id === input.meetingId);
  if (idx === -1) return false;

  const target = existing[idx];
  const attendedMemberIds = new Set(target.attendedMemberIds ?? []);
  const attendedUserIds = new Set(target.attendedUserIds ?? []);

  if (input.memberId) attendedMemberIds.add(input.memberId);
  if (input.userId) attendedUserIds.add(input.userId);

  const updated = [...existing];
  updated[idx] = {
    ...target,
    attendedMemberIds: Array.from(attendedMemberIds),
    attendedUserIds: Array.from(attendedUserIds),
  };

  await saveMeetings(updated);
  return true;
}

export async function submitSolarMeetingRsvp(input: {
  meetingId: string;
  memberId: string;
  userId: string;
  memberName: string;
  memberRank: string;
  status: SolarRsvpStatus;
  reason?: string;
}): Promise<SolarEventRsvp | null> {
  if (!VALID_RSVP_STATUSES.has(input.status)) return null;
  const reason = (input.reason ?? "").trim().slice(0, 500);
  if ((input.status === "maybe" || input.status === "not_attending") && !reason) {
    return null;
  }

  const existing = await readRawMeetings();
  const idx = existing.findIndex((m) => m.id === input.meetingId);
  if (idx === -1) return null;

  const target = existing[idx];
  const entry: SolarEventRsvp = {
    memberId: input.memberId,
    userId: input.userId,
    memberName: input.memberName,
    memberRank: input.memberRank,
    status: input.status,
    ...(reason ? { reason } : {}),
    ...(input.status === "not_attending" ? { approvalStatus: "pending" } : {}),
    updatedAt: new Date().toISOString(),
  };

  const nextRsvps = [
    entry,
    ...(target.rsvps ?? []).filter((r) => r.userId !== input.userId),
  ];

  const updated = [...existing];
  updated[idx] = { ...target, rsvps: nextRsvps };
  await saveMeetings(updated);
  return entry;
}

export async function reviewSolarMeetingRsvp(input: {
  meetingId: string;
  userId: string;
  approvalStatus: "approved" | "rejected";
}): Promise<SolarMeeting | null> {
  if (input.approvalStatus !== "approved" && input.approvalStatus !== "rejected") {
    return null;
  }

  const existing = await readRawMeetings();
  const idx = existing.findIndex((m) => m.id === input.meetingId);
  if (idx === -1) return null;

  const target = existing[idx];
  const rsvps = [...(target.rsvps ?? [])];
  const rIdx = rsvps.findIndex(
    (r) => r.userId === input.userId && r.status === "not_attending",
  );
  if (rIdx === -1) return null;

  const targetRsvp = rsvps[rIdx];
  rsvps[rIdx] = {
    ...targetRsvp,
    approvalStatus: input.approvalStatus,
    updatedAt: new Date().toISOString(),
  };

  const warnedUserIds = new Set(target.warnedUserIds ?? []);
  const attendedUsers = new Set(target.attendedUserIds ?? []);
  const attendedMembers = new Set(target.attendedMemberIds ?? []);
  const endMs = getMeetingEndTimestamp(target);

  // If rejected after the meeting already ended and member didn't attend, warn immediately
  if (
    input.approvalStatus === "rejected" &&
    endMs !== null &&
    Date.now() > endMs &&
    !attendedUsers.has(input.userId) &&
    !(targetRsvp.memberId && attendedMembers.has(targetRsvp.memberId)) &&
    !warnedUserIds.has(input.userId) &&
    targetRsvp.memberId
  ) {
    const created = await createSolarWarningPledge({
      memberId: targetRsvp.memberId,
      reason: `عدم حضور الاجتماع: ${target.title}`,
      durationKey: "7_days",
    });
    if (created) {
      warnedUserIds.add(input.userId);
    }
  }

  const updatedMeeting: SolarMeeting = {
    ...target,
    rsvps,
    warnedUserIds: Array.from(warnedUserIds),
    ...(warnedUserIds.size > 0 ? { warnedCount: warnedUserIds.size } : {}),
  };

  const updated = [...existing];
  updated[idx] = updatedMeeting;
  await saveMeetings(updated);
  return updatedMeeting;
}

export async function deleteSolarMeeting(id: string): Promise<boolean> {
  const existing = await readRawMeetings();
  const next = existing.filter((m) => m.id !== id);
  if (next.length === existing.length) return false;
  await saveMeetings(next);
  return true;
}
