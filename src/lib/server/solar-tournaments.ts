import "server-only";
import crypto from "node:crypto";
import { siteDatabase } from "@/lib/server/site-db";
import {
  getDefaultTournamentBackground,
  type SolarTournament,
} from "@/lib/data/solar-tournaments";

const CACHE_KEY = "solar_tournaments";

function safeBackgroundUrl(raw: unknown, gameId: string): string {
  if (typeof raw === "string") {
    const trimmed = raw.trim();
    if (trimmed.startsWith("/")) return trimmed.slice(0, 500);
    if (trimmed) {
      try {
        const parsed = new URL(trimmed);
        if (parsed.protocol === "https:" || parsed.protocol === "http:") {
          return parsed.toString().slice(0, 500);
        }
      } catch {
        // fallback to default
      }
    }
  }
  return getDefaultTournamentBackground(gameId);
}

function sanitizeTournament(raw: unknown): SolarTournament | null {
  if (!raw || typeof raw !== "object") return null;
  const r = raw as Record<string, unknown>;
  const id = typeof r.id === "string" && r.id.trim() ? r.id.trim() : "";
  const title = typeof r.title === "string" ? r.title.trim().slice(0, 160) : "";
  const description = typeof r.description === "string" ? r.description.trim().slice(0, 1500) : "";
  const gameId = typeof r.gameId === "string" ? r.gameId.trim().slice(0, 60) : "";
  const gameLabel = typeof r.gameLabel === "string" ? r.gameLabel.trim().slice(0, 80) : gameId;
  const scheduledAt =
    typeof r.scheduledAt === "string" && r.scheduledAt.trim() && Number.isFinite(Date.parse(r.scheduledAt))
      ? new Date(r.scheduledAt).toISOString()
      : "";

  if (!id || !title || !gameId || !scheduledAt) return null;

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
    gameId,
    gameLabel,
    backgroundUrl: safeBackgroundUrl(r.backgroundUrl, gameId),
    scheduledAt,
    ...(endsAt ? { endsAt } : {}),
    createdAt,
  };
}

async function saveTournaments(tournaments: SolarTournament[]): Promise<void> {
  const db = await siteDatabase();
  await db.query(
    `INSERT INTO site_platform_cache (platform, payload, updated_at)
     VALUES ($1, $2, now())
     ON CONFLICT (platform)
     DO UPDATE SET payload = $2, updated_at = now()`,
    [CACHE_KEY, JSON.stringify({ tournaments })],
  );
}

export async function getSolarTournaments(): Promise<SolarTournament[]> {
  try {
    const db = await siteDatabase();
    const res = await db.query(
      "SELECT payload FROM site_platform_cache WHERE platform = $1 LIMIT 1",
      [CACHE_KEY],
    );
    const rawList = res.rows[0]?.payload?.tournaments;
    if (!Array.isArray(rawList)) return [];
    return rawList
      .map(sanitizeTournament)
      .filter((t): t is SolarTournament => t !== null)
      .sort((a, b) => Date.parse(a.scheduledAt) - Date.parse(b.scheduledAt));
  } catch {
    return [];
  }
}

export async function createSolarTournament(input: {
  title: string;
  description?: string;
  gameId: string;
  gameLabel: string;
  backgroundUrl?: string;
  scheduledAt: string;
  endsAt?: string;
}): Promise<SolarTournament | null> {
  const title = input.title.trim().slice(0, 160);
  const gameId = input.gameId.trim().slice(0, 60);
  const gameLabel = (input.gameLabel || gameId).trim().slice(0, 80);
  if (!title || !gameId || !Number.isFinite(Date.parse(input.scheduledAt))) {
    return null;
  }

  const scheduledAt = new Date(input.scheduledAt).toISOString();
  const endsAt =
    input.endsAt && input.endsAt.trim() && Number.isFinite(Date.parse(input.endsAt))
      ? new Date(input.endsAt).toISOString()
      : new Date(Date.parse(scheduledAt) + 3 * 60 * 60 * 1000).toISOString();

  const tournament: SolarTournament = {
    id: `tourn_${crypto.randomUUID()}`,
    title,
    description: (input.description ?? "").trim().slice(0, 1500),
    gameId,
    gameLabel,
    backgroundUrl: safeBackgroundUrl(input.backgroundUrl, gameId),
    scheduledAt,
    endsAt,
    createdAt: new Date().toISOString(),
  };

  const existing = await getSolarTournaments();
  await saveTournaments([tournament, ...existing]);
  return tournament;
}

export async function deleteSolarTournament(id: string): Promise<boolean> {
  const existing = await getSolarTournaments();
  const next = existing.filter((t) => t.id !== id);
  if (next.length === existing.length) return false;
  await saveTournaments(next);
  return true;
}
