import "server-only";
import crypto from "node:crypto";
import { siteDatabase } from "@/lib/server/site-db";
import {
  SOLAR_CREATOR_TARGET_ROLES,
  type SolarCreatorRequest,
  type SolarCreatorRequestStatus,
  type SolarCreatorTargetRole,
} from "@/lib/data/solar-creator-requests";

const CACHE_KEY = "solar_creator_requests";
const VALID_TARGET_ROLES = new Set<string>(SOLAR_CREATOR_TARGET_ROLES.map((r) => r.id));
const VALID_STATUSES = new Set<string>(["pending", "accepted", "completed", "rejected"]);

function sanitizeRequest(raw: unknown): SolarCreatorRequest | null {
  if (!raw || typeof raw !== "object") return null;
  const r = raw as Record<string, unknown>;
  const id = typeof r.id === "string" && r.id.trim() ? r.id.trim() : "";
  const creatorMemberId = typeof r.creatorMemberId === "string" ? r.creatorMemberId.trim() : "";
  const creatorUserId = typeof r.creatorUserId === "string" ? r.creatorUserId.trim() : "";
  const creatorName = typeof r.creatorName === "string" ? r.creatorName.trim() : "";
  const creatorRank = typeof r.creatorRank === "string" ? r.creatorRank.trim() : "";
  const targetRole =
    typeof r.targetRole === "string" && VALID_TARGET_ROLES.has(r.targetRole)
      ? (r.targetRole as SolarCreatorTargetRole)
      : null;
  const title = typeof r.title === "string" ? r.title.trim().slice(0, 160) : "";
  const details = typeof r.details === "string" ? r.details.trim().slice(0, 2000) : "";
  const status =
    typeof r.status === "string" && VALID_STATUSES.has(r.status)
      ? (r.status as SolarCreatorRequestStatus)
      : "pending";

  if (!id || !creatorUserId || !creatorName || !targetRole || !title) {
    return null;
  }

  const createdAt =
    typeof r.createdAt === "string" && Number.isFinite(Date.parse(r.createdAt))
      ? new Date(r.createdAt).toISOString()
      : new Date().toISOString();
  const updatedAt =
    typeof r.updatedAt === "string" && Number.isFinite(Date.parse(r.updatedAt))
      ? new Date(r.updatedAt).toISOString()
      : createdAt;

  return {
    id,
    creatorMemberId,
    creatorUserId,
    creatorName,
    creatorRank,
    targetRole,
    ...(typeof r.targetMemberId === "string" && r.targetMemberId.trim()
      ? { targetMemberId: r.targetMemberId.trim() }
      : {}),
    ...(typeof r.targetMemberName === "string" && r.targetMemberName.trim()
      ? { targetMemberName: r.targetMemberName.trim() }
      : {}),
    title,
    details,
    status,
    ...(typeof r.handledByMemberId === "string" && r.handledByMemberId.trim()
      ? { handledByMemberId: r.handledByMemberId.trim() }
      : {}),
    ...(typeof r.handledByUserId === "string" && r.handledByUserId.trim()
      ? { handledByUserId: r.handledByUserId.trim() }
      : {}),
    ...(typeof r.handledByName === "string" && r.handledByName.trim()
      ? { handledByName: r.handledByName.trim() }
      : {}),
    ...(typeof r.responseNote === "string" && r.responseNote.trim()
      ? { responseNote: r.responseNote.trim().slice(0, 1000) }
      : {}),
    createdAt,
    updatedAt,
  };
}

async function saveCreatorRequests(requests: SolarCreatorRequest[]): Promise<void> {
  const db = await siteDatabase();
  await db.query(
    `INSERT INTO site_platform_cache (platform, payload, updated_at)
     VALUES ($1, $2, now())
     ON CONFLICT (platform)
     DO UPDATE SET payload = $2, updated_at = now()`,
    [CACHE_KEY, JSON.stringify({ requests })],
  );
}

export async function getSolarCreatorRequests(): Promise<SolarCreatorRequest[]> {
  try {
    const db = await siteDatabase();
    const res = await db.query(
      "SELECT payload FROM site_platform_cache WHERE platform = $1 LIMIT 1",
      [CACHE_KEY],
    );
    const rawList = res.rows[0]?.payload?.requests;
    if (!Array.isArray(rawList)) return [];
    return rawList
      .map(sanitizeRequest)
      .filter((item): item is SolarCreatorRequest => item !== null)
      .sort((a, b) => Date.parse(b.createdAt) - Date.parse(a.createdAt));
  } catch {
    return [];
  }
}

export async function createSolarCreatorRequest(input: {
  creatorMemberId: string;
  creatorUserId: string;
  creatorName: string;
  creatorRank: string;
  targetRole: SolarCreatorTargetRole;
  targetMemberId?: string;
  targetMemberName?: string;
  title: string;
  details: string;
}): Promise<SolarCreatorRequest | null> {
  if (!VALID_TARGET_ROLES.has(input.targetRole)) return null;
  const title = input.title.trim().slice(0, 160);
  const details = input.details.trim().slice(0, 2000);
  if (!title) return null;

  const now = new Date().toISOString();
  const item: SolarCreatorRequest = {
    id: `creq_${crypto.randomUUID()}`,
    creatorMemberId: input.creatorMemberId,
    creatorUserId: input.creatorUserId,
    creatorName: input.creatorName,
    creatorRank: input.creatorRank,
    targetRole: input.targetRole,
    ...(input.targetMemberId ? { targetMemberId: input.targetMemberId } : {}),
    ...(input.targetMemberName ? { targetMemberName: input.targetMemberName } : {}),
    title,
    details,
    status: "pending",
    createdAt: now,
    updatedAt: now,
  };

  const existing = await getSolarCreatorRequests();
  await saveCreatorRequests([item, ...existing.slice(0, 199)]);
  return item;
}

export async function updateSolarCreatorRequestStatus(input: {
  id: string;
  handlerRole: SolarCreatorTargetRole;
  handlerMemberId: string;
  handlerUserId: string;
  handlerName: string;
  status: "accepted" | "completed" | "rejected";
  responseNote?: string;
}): Promise<SolarCreatorRequest | null> {
  const existing = await getSolarCreatorRequests();
  const idx = existing.findIndex((r) => r.id === input.id);
  if (idx === -1) return null;

  const target = existing[idx];
  if (target.targetRole !== input.handlerRole) return null;
  if (target.targetMemberId && target.targetMemberId !== input.handlerMemberId) {
    return null;
  }

  const updated: SolarCreatorRequest = {
    ...target,
    status: input.status,
    handledByMemberId: input.handlerMemberId,
    handledByUserId: input.handlerUserId,
    handledByName: input.handlerName,
    ...(input.responseNote !== undefined
      ? { responseNote: input.responseNote.trim().slice(0, 1000) }
      : {}),
    updatedAt: new Date().toISOString(),
  };

  const next = [...existing];
  next[idx] = updated;
  await saveCreatorRequests(next);
  return updated;
}

export async function deleteSolarCreatorRequest(input: {
  id: string;
  creatorUserId: string;
}): Promise<boolean> {
  const existing = await getSolarCreatorRequests();
  const target = existing.find((r) => r.id === input.id);
  if (!target || target.creatorUserId !== input.creatorUserId || target.status !== "pending") {
    return false;
  }
  const next = existing.filter((r) => r.id !== input.id);
  await saveCreatorRequests(next);
  return true;
}

export async function adminDeleteSolarCreatorRequest(id: string): Promise<boolean> {
  const existing = await getSolarCreatorRequests();
  const next = existing.filter((r) => r.id !== id);
  if (next.length === existing.length) return false;
  await saveCreatorRequests(next);
  return true;
}
