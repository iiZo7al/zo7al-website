import "server-only";
import crypto from "node:crypto";
import { siteDatabase } from "@/lib/server/site-db";
import {
  SOLAR_MEETING_AUDIENCES,
  getDefaultMeetingDiscordUrl,
  type SolarMeeting,
  type SolarMeetingAudience,
} from "@/lib/data/solar-meetings";

const CACHE_KEY = "solar_meetings";
const VALID_AUDIENCES = new Set<string>(SOLAR_MEETING_AUDIENCES.map((a) => a.id));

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

export async function getSolarMeetings(): Promise<SolarMeeting[]> {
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

export async function createSolarMeeting(input: {
  title: string;
  description?: string;
  audience: SolarMeetingAudience;
  discordUrl?: string;
  scheduledAt?: string;
}): Promise<SolarMeeting | null> {
  if (!VALID_AUDIENCES.has(input.audience)) return null;
  const title = input.title.trim().slice(0, 160);
  if (!title) return null;

  const description = (input.description ?? "").trim().slice(0, 1500);
  const scheduledAt =
    input.scheduledAt && input.scheduledAt.trim() && Number.isFinite(Date.parse(input.scheduledAt))
      ? new Date(input.scheduledAt).toISOString()
      : undefined;

  const meeting: SolarMeeting = {
    id: `meet_${crypto.randomUUID()}`,
    title,
    description,
    audience: input.audience,
    discordUrl: safeDiscordUrl(input.discordUrl, input.audience),
    ...(scheduledAt ? { scheduledAt } : {}),
    createdAt: new Date().toISOString(),
  };

  const existing = await getSolarMeetings();
  await saveMeetings([meeting, ...existing]);
  return meeting;
}

export async function deleteSolarMeeting(id: string): Promise<boolean> {
  const existing = await getSolarMeetings();
  const next = existing.filter((m) => m.id !== id);
  if (next.length === existing.length) return false;
  await saveMeetings(next);
  return true;
}
