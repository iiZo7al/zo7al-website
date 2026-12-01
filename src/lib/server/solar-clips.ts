import "server-only";
import crypto from "node:crypto";
import { siteDatabase } from "@/lib/server/site-db";
import { getSolarMembers } from "@/lib/server/solar-members";
import { getSolarSettings } from "@/lib/server/solar-settings";
import { createSolarWarningPledge } from "@/lib/server/solar-warnings";
import {
  SOLAR_MEETING_AUDIENCES,
  doesRankMatchMeetingAudience,
  type SolarMeetingAudience,
} from "@/lib/data/solar-meetings";
import {
  SOLAR_TEAM_CLIPS_DEFAULT_URL,
  type SolarTeamClip,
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

function sanitizeStringArray(raw: unknown): string[] {
  if (!Array.isArray(raw)) return [];
  return Array.from(
    new Set(
      raw.filter((v): v is string => typeof v === "string" && v.trim().length > 0).map((v) => v.trim()),
    ),
  );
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
    attendedMemberIds: sanitizeStringArray(r.attendedMemberIds),
    attendedUserIds: sanitizeStringArray(r.attendedUserIds),
    autoWarnProcessed: r.autoWarnProcessed === true,
    ...(typeof r.warnedCount === "number" ? { warnedCount: r.warnedCount } : {}),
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

async function readRawClips(): Promise<SolarTeamClip[]> {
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

export function getClipEndTimestamp(clip: SolarTeamClip): number | null {
  if (clip.endsAt && Number.isFinite(Date.parse(clip.endsAt))) {
    return Date.parse(clip.endsAt);
  }
  if (clip.scheduledAt && Number.isFinite(Date.parse(clip.scheduledAt))) {
    return Date.parse(clip.scheduledAt) + 60 * 60 * 1000;
  }
  return null;
}

export async function processExpiredClipsAutoWarnings(
  clips: SolarTeamClip[],
): Promise<SolarTeamClip[]> {
  const now = Date.now();
  const needsProcessing = clips.some((c) => {
    if (c.autoWarnProcessed) return false;
    const endMs = getClipEndTimestamp(c);
    return endMs !== null && now > endMs;
  });

  if (!needsProcessing) return clips;

  try {
    const [members, settings] = await Promise.all([
      getSolarMembers(),
      getSolarSettings(),
    ]);
    const customAdminLabels = settings.customAdminSubTypes.map((s) => s.label);
    let changed = false;

    const updated = [...clips];
    for (let i = 0; i < updated.length; i++) {
      const c = updated[i];
      if (c.autoWarnProcessed) continue;
      const endMs = getClipEndTimestamp(c);
      if (endMs === null || now <= endMs) continue;

      const attendedMembers = new Set(c.attendedMemberIds ?? []);
      const attendedUsers = new Set(c.attendedUserIds ?? []);

      const absentMembers = members.filter((member) => {
        if (!doesRankMatchMeetingAudience(member.rank, c.audience, customAdminLabels)) {
          return false;
        }
        if (attendedMembers.has(member.id)) return false;
        if (member.userId && attendedUsers.has(member.userId)) return false;
        return true;
      });

      let warnedCount = 0;
      for (const member of absentMembers) {
        const created = await createSolarWarningPledge({
          memberId: member.id,
          reason: `عدم حضور موعد التصوير (مقاطع الفريق): ${c.title}`,
          durationKey: "7_days",
        });
        if (created) warnedCount++;
      }

      updated[i] = {
        ...c,
        autoWarnProcessed: true,
        warnedCount,
      };
      changed = true;
    }

    if (changed) {
      await saveClips(updated);
    }
    return updated;
  } catch {
    return clips;
  }
}

export async function getSolarTeamClips(): Promise<SolarTeamClip[]> {
  const clips = await readRawClips();
  return processExpiredClipsAutoWarnings(clips);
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
    attendedMemberIds: [],
    attendedUserIds: [],
    autoWarnProcessed: false,
    createdAt: new Date().toISOString(),
  };

  const existing = await readRawClips();
  await saveClips([clip, ...existing]);
  return clip;
}

export async function recordSolarClipAttendance(input: {
  clipId: string;
  memberId?: string;
  userId: string;
}): Promise<boolean> {
  const existing = await readRawClips();
  const idx = existing.findIndex((c) => c.id === input.clipId);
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

  await saveClips(updated);
  return true;
}

export async function deleteSolarTeamClip(id: string): Promise<boolean> {
  const existing = await readRawClips();
  const next = existing.filter((c) => c.id !== id);
  if (next.length === existing.length) return false;
  await saveClips(next);
  return true;
}
