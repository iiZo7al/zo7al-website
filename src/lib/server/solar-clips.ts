import "server-only";
import crypto from "node:crypto";
import { siteDatabase } from "@/lib/server/site-db";
import { sanitizeRsvps } from "@/lib/server/solar-meetings";
import {
  SOLAR_MEETING_AUDIENCES,
  type SolarEventRsvp,
  type SolarMeetingAudience,
  type SolarRsvpStatus,
} from "@/lib/data/solar-meetings";
import {
  SOLAR_TEAM_CLIPS_DEFAULT_URL,
  type SolarTeamClip,
} from "@/lib/data/solar-clips";

const CACHE_KEY = "solar_team_clips";
const VALID_AUDIENCES = new Set<string>(SOLAR_MEETING_AUDIENCES.map((a) => a.id));
const VALID_RSVP_STATUSES = new Set<string>(["attending", "maybe", "not_attending"]);

function safeDiscordUrl(raw: unknown): string {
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
  return SOLAR_TEAM_CLIPS_DEFAULT_URL;
}

function sanitizeClip(raw: unknown): SolarTeamClip | null {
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
    discordUrl: safeDiscordUrl(r.discordUrl),
    ...(scheduledAt ? { scheduledAt } : {}),
    ...(endsAt ? { endsAt } : {}),
    rsvps: sanitizeRsvps(r.rsvps),
    createdAt,
  };
}

async function saveClips(clips: SolarTeamClip[]): Promise<void> {
  const db = await siteDatabase();
  await db.query(
    `INSERT INTO site_platform_cache (platform, payload, updated_at)
     VALUES ($1, $2, now())
     ON CONFLICT (platform)
     DO UPDATE SET payload = $2, updated_at = now()`,
    [CACHE_KEY, JSON.stringify({ clips })],
  );
}

export async function getSolarTeamClips(): Promise<SolarTeamClip[]> {
  try {
    const db = await siteDatabase();
    const res = await db.query(
      "SELECT payload FROM site_platform_cache WHERE platform = $1 LIMIT 1",
      [CACHE_KEY],
    );
    const rawList = res.rows[0]?.payload?.clips;
    if (!Array.isArray(rawList)) return [];
    return rawList
      .map(sanitizeClip)
      .filter((c): c is SolarTeamClip => c !== null)
      .sort((a, b) => Date.parse(b.createdAt) - Date.parse(a.createdAt));
  } catch {
    return [];
  }
}

export async function createSolarTeamClip(input: {
  title: string;
  description?: string;
  audience: SolarMeetingAudience;
  discordUrl?: string;
  scheduledAt?: string;
  endsAt?: string;
}): Promise<SolarTeamClip | null> {
  if (!VALID_AUDIENCES.has(input.audience)) return null;
  const title = input.title.trim().slice(0, 160);
  if (!title) return null;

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

  const clip: SolarTeamClip = {
    id: `clip_${crypto.randomUUID()}`,
    title,
    description: (input.description ?? "").trim().slice(0, 1500),
    audience: input.audience,
    discordUrl: safeDiscordUrl(input.discordUrl),
    ...(scheduledAt ? { scheduledAt } : {}),
    ...(endsAt ? { endsAt } : {}),
    rsvps: [],
    createdAt: new Date().toISOString(),
  };

  const existing = await getSolarTeamClips();
  await saveClips([clip, ...existing]);
  return clip;
}

export async function submitSolarClipRsvp(input: {
  clipId: string;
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

  const existing = await getSolarTeamClips();
  const idx = existing.findIndex((c) => c.id === input.clipId);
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
  await saveClips(updated);
  return entry;
}

export async function reviewSolarClipRsvp(input: {
  clipId: string;
  userId: string;
  approvalStatus: "approved" | "rejected";
}): Promise<SolarTeamClip | null> {
  if (input.approvalStatus !== "approved" && input.approvalStatus !== "rejected") {
    return null;
  }

  const existing = await getSolarTeamClips();
  const idx = existing.findIndex((c) => c.id === input.clipId);
  if (idx === -1) return null;

  const target = existing[idx];
  const rsvps = [...(target.rsvps ?? [])];
  const rIdx = rsvps.findIndex(
    (r) => r.userId === input.userId && r.status === "not_attending",
  );
  if (rIdx === -1) return null;

  rsvps[rIdx] = {
    ...rsvps[rIdx],
    approvalStatus: input.approvalStatus,
    updatedAt: new Date().toISOString(),
  };

  const updatedClip: SolarTeamClip = { ...target, rsvps };
  const updated = [...existing];
  updated[idx] = updatedClip;
  await saveClips(updated);
  return updatedClip;
}

export async function deleteSolarTeamClip(id: string): Promise<boolean> {
  const existing = await getSolarTeamClips();
  const next = existing.filter((c) => c.id !== id);
  if (next.length === existing.length) return false;
  await saveClips(next);
  return true;
}
