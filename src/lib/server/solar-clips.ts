import "server-only";
import crypto from "node:crypto";
import { siteDatabase } from "@/lib/server/site-db";
import {
  SOLAR_MEETING_AUDIENCES,
  type SolarMeetingAudience,
} from "@/lib/data/solar-meetings";
import {
  SOLAR_TEAM_CLIPS_DEFAULT_URL,
  type SolarTeamClip,
  type SolarClipAttendanceStatus,
} from "@/lib/data/solar-clips";

const CACHE_KEY = "solar_team_clips";
const VALID_AUDIENCES = new Set<string>(SOLAR_MEETING_AUDIENCES.map((a) => a.id));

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

  const attendanceRaw = r.attendance;
  let attendance: Record<string, SolarClipAttendanceStatus> | undefined;
  if (attendanceRaw && typeof attendanceRaw === "object") {
    attendance = {};
    for (const [key, value] of Object.entries(attendanceRaw)) {
      if (typeof value === "string" && ["attending", "maybe", "not_attending"].includes(value)) {
        attendance[key] = value as SolarClipAttendanceStatus;
      }
    }
  }

  return {
    id,
    title,
    description,
    audience,
    discordUrl: safeDiscordUrl(r.discordUrl),
    scheduledAt,
    endsAt,
    attendance,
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
    scheduledAt,
    endsAt,
    attendance: {},
    createdAt: new Date().toISOString(),
  };

  const existing = await getSolarTeamClips();
  await saveClips([clip, ...existing]);
  return clip;
}

export async function deleteSolarTeamClip(id: string): Promise<boolean> {
  const existing = await getSolarTeamClips();
  const next = existing.filter((c) => c.id !== id);
  if (next.length === existing.length) return false;
  await saveClips(next);
  return true;
}

export async function recordSolarTeamClipAttendance(input: {
  clipId: string;
  memberId?: string;
  userId: string;
  status: SolarClipAttendanceStatus;
}): Promise<boolean> {
  const existing = await getSolarTeamClips();
  const idx = existing.findIndex((c) => c.id === input.clipId);
  if (idx === -1) return false;

  const target = existing[idx];
  const attendance = { ...(target.attendance ?? {}) };

  if (input.memberId) {
    attendance[input.memberId] = input.status;
  }

  const updated = [...existing];
  updated[idx] = {
    ...target,
    attendance,
  };

  await saveClips(updated);
  return true;
}
