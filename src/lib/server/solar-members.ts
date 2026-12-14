import "server-only";
import crypto from "node:crypto";
import { siteDatabase } from "@/lib/server/site-db";
import {
  formatSolarMemberRank,
  getSolarRankOrder,
  normalizeSolarMemberSocials,
  safeMemberUrl,
  SOLAR_MEMBER_SOCIAL_PLATFORMS,
  type SolarMember,
  type SolarMemberSocialPlatform,
} from "@/lib/data/solar-members";

const CACHE_KEY = "solar_clan_members";

const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

const ROLE_TO_RANK: Record<string, string> = {
  creator: "صانع محتوى",
  streamer: "ستريمر",
  designer: "مصمم",
  editor: "ممنتج",
  player: "لاعب",
  admin: "إداري",
  writer: "كاتب أفكار",
};

const SUBTYPE_TO_RANK: Record<string, string> = {
  president: "قائد الكلان",
  vice_president: "نائب الرئيس",
  exec_supervisor: "مشرف تنفيذي",
  dept_supervisor: "مشرف أقسام",
  general_admin: "إدارة عامة",
  admin_monitor: "مراقب إدارة",
  creators_supervisor: "مشرف صناع محتوى",
  creators_admin: "إداري صناع محتوى",
  designers_supervisor: "مشرف مصممين",
  players_supervisor: "مشرف لاعبين",
  players_admin: "إداري لاعبين",
  editors_supervisor: "مشرف ممنتجين",
  streamers_supervisor: "مشرف ستريمرز",
};

const VALID_SOCIAL_PLATFORMS = new Set<string>(
  SOLAR_MEMBER_SOCIAL_PLATFORMS.map((p) => p.id),
);

function sanitizeHandle(value: unknown): string | undefined {
  if (typeof value !== "string") return undefined;
  const trimmed = value.trim().replace(/^@/, "");
  return /^[a-zA-Z0-9_.-]{2,40}$/.test(trimmed) ? trimmed : undefined;
}

function sanitizeMember(raw: unknown, fallbackOrder: number): SolarMember | null {
  if (!raw || typeof raw !== "object") return null;
  const r = raw as Record<string, unknown>;
  const name = typeof r.name === "string" ? r.name.trim().slice(0, 80) : "";
  const rank = typeof r.rank === "string" ? r.rank.trim().slice(0, 80) : "";
  if (!name || !rank) return null;
  const id =
    typeof r.id === "string" && /^[a-zA-Z0-9_-]{4,64}$/.test(r.id)
      ? r.id
      : crypto.randomUUID();
  const userId =
    typeof r.userId === "string" && UUID_RE.test(r.userId)
      ? r.userId
      : undefined;
  const handle = sanitizeHandle(r.handle);
  const avatar = safeMemberUrl(r.avatar) ?? "";
  const bio = typeof r.bio === "string" ? r.bio.trim().slice(0, 600) : "";
  const order =
    typeof r.order === "number" && Number.isFinite(r.order)
      ? r.order
      : fallbackOrder;
  const strikes =
    typeof r.strikes === "number" && Number.isFinite(r.strikes) && r.strikes >= 0
      ? Math.floor(r.strikes)
      : 0;
  const updatedAt =
    typeof r.updatedAt === "string" && Number.isFinite(Date.parse(r.updatedAt))
      ? new Date(r.updatedAt).toISOString()
      : new Date().toISOString();

  return {
    id,
    ...(userId ? { userId } : {}),
    ...(handle ? { handle } : {}),
    name,
    rank,
    avatar,
    bio,
    socials: normalizeSolarMemberSocials(r.socials),
    ...(strikes > 0 ? { strikes } : {}),
    order,
    updatedAt,
  };
}

async function readStoredMembers(): Promise<SolarMember[]> {
  const db = await siteDatabase();
  const res = await db.query(
    "SELECT payload FROM site_platform_cache WHERE platform = $1 LIMIT 1",
    [CACHE_KEY],
  );
  const list = res.rows[0]?.payload?.members;
  if (!Array.isArray(list)) return [];
  return list
    .map((item, idx) => sanitizeMember(item, idx))
    .filter((m): m is SolarMember => m !== null)
    .sort((a, b) => getSolarRankOrder(a.rank) - getSolarRankOrder(b.rank) || a.order - b.order);
}

export async function getSolarMembers(): Promise<SolarMember[]> {
  try {
    const members = await readStoredMembers();
    const userIds = Array.from(
      new Set(members.map((m) => m.userId).filter((id): id is string => Boolean(id))),
    );
    if (userIds.length === 0) return members;

    const db = await siteDatabase();
    const accRes = await db.query(
      "SELECT id, username, avatar FROM site_accounts WHERE id = ANY($1::uuid[])",
      [userIds],
    );
    const byId = new Map<string, { username: string | null; avatar: string | null }>();
    for (const row of accRes.rows) {
      byId.set(String(row.id), {
        username: typeof row.username === "string" ? row.username : null,
        avatar: typeof row.avatar === "string" ? row.avatar : null,
      });
    }

    return members.map((member) => {
      if (!member.userId) return member;
      const acc = byId.get(member.userId);
      if (!acc) return member;
      const liveHandle = sanitizeHandle(acc.username) ?? member.handle;
      const liveAvatar = safeMemberUrl(acc.avatar) ?? member.avatar;
      return {
        ...member,
        ...(liveHandle ? { handle: liveHandle } : {}),
        avatar: liveAvatar,
      };
    });
  } catch {
    return [];
  }
}

export async function saveSolarMembers(members: SolarMember[]): Promise<SolarMember[]> {
  const sorted = [...members].sort(
    (a, b) => getSolarRankOrder(a.rank) - getSolarRankOrder(b.rank) || a.order - b.order,
  );
  const normalized = sorted.map((m, idx) => ({ ...m, order: idx }));
  const db = await siteDatabase();
  await db.query(
    `INSERT INTO site_platform_cache (platform, payload, updated_at)
     VALUES ($1, $2::jsonb, now())
     ON CONFLICT (platform)
     DO UPDATE SET payload = $2::jsonb, updated_at = now()`,
    [CACHE_KEY, JSON.stringify({ members: normalized })],
  );
  return normalized;
}

export async function upsertSolarMember(input: {
  id?: unknown;
  userId?: unknown;
  handle?: unknown;
  name?: unknown;
  rank?: unknown;
  avatar?: unknown;
  bio?: unknown;
  socials?: unknown;
}): Promise<SolarMember[]> {
  const current = await readStoredMembers();
  const existingIdx =
    typeof input.id === "string"
      ? current.findIndex((m) => m.id === input.id)
      : -1;
  const existing = existingIdx >= 0 ? current[existingIdx] : null;

  const candidate = sanitizeMember(
    {
      ...input,
      id: existing ? existing.id : crypto.randomUUID(),
      userId: input.userId ?? existing?.userId,
      handle: input.handle ?? existing?.handle,
      strikes: existing?.strikes ?? 0,
      order: existing ? existing.order : current.length,
      updatedAt: new Date().toISOString(),
    },
    current.length,
  );

  if (!candidate) {
    throw new Error("INVALID");
  }

  const next = [...current];
  if (existingIdx >= 0) {
    next[existingIdx] = candidate;
  } else {
    next.push(candidate);
  }
  return saveSolarMembers(next);
}

export async function deleteSolarMember(id: string): Promise<SolarMember[]> {
  const current = await readStoredMembers();
  const next = current.filter((m) => m.id !== id);
  return saveSolarMembers(next);
}

/**
 * Adds a formal strike ("تحذير") to a Solar clan member.
 * If the member reaches 2 strikes, they are automatically removed from the clan.
 */
export async function addSolarMemberStrike(
  memberId: string,
): Promise<{ strikes: number; kicked: boolean } | null> {
  const current = await readStoredMembers();
  const idx = current.findIndex((m) => m.id === memberId);
  if (idx === -1) return null;

  const target = current[idx];
  const nextStrikes = (target.strikes ?? 0) + 1;
  const kicked = nextStrikes >= 2;

  if (kicked) {
    const next = current.filter((m) => m.id !== memberId);
    await saveSolarMembers(next);
    if (target.userId && UUID_RE.test(target.userId)) {
      try {
        const db = await siteDatabase();
        await db.query(
          `UPDATE site_requests
           SET status = 'rejected',
               public_note = $2,
               updated_at = now()
           WHERE user_id = $1
             AND kind = 'application'
             AND payload->>'platform' = 'solar'
             AND status IN ('accepted', 'temporary')`,
          [target.userId, "تم الطرد من الكلان تلقائياً بسبب الوصول إلى تحذيرين (2/2)."],
        );
      } catch {
        // ignore DB application update failure; member is already removed from roster
      }
    }
    return { strikes: nextStrikes, kicked: true };
  }

  const next = [...current];
  next[idx] = {
    ...target,
    strikes: nextStrikes,
    updatedAt: new Date().toISOString(),
  };
  await saveSolarMembers(next);
  return { strikes: nextStrikes, kicked: false };
}

export async function moveSolarMember(
  id: string,
  direction: "up" | "down",
): Promise<SolarMember[]> {
  const current = await readStoredMembers();
  const idx = current.findIndex((m) => m.id === id);
  if (idx < 0) return current;
  const targetIdx = direction === "up" ? idx - 1 : idx + 1;
  if (targetIdx < 0 || targetIdx >= current.length) return current;
  const next = [...current];
  [next[idx], next[targetIdx]] = [next[targetIdx], next[idx]];
  return saveSolarMembers(next);
}

export async function syncAcceptedSolarApplicant(requestId: string): Promise<void> {
  if (!UUID_RE.test(requestId)) return;
  const db = await siteDatabase();
  const reqRes = await db.query(
    "SELECT id, user_id, payload FROM site_requests WHERE id = $1 AND kind = 'application' LIMIT 1",
    [requestId],
  );
  const row = reqRes.rows[0];
  if (!row) return;
  const payload =
    row.payload && typeof row.payload === "object"
      ? (row.payload as Record<string, unknown>)
      : null;
  if (!payload || payload.platform !== "solar") return;

  const userId =
    typeof row.user_id === "string" && UUID_RE.test(row.user_id)
      ? row.user_id
      : undefined;

  let accountName = "";
  let accountHandle: string | undefined;
  let accountAvatar = "";
  let accountBio = "";
  const accountSocials: { platform: SolarMemberSocialPlatform; label: string; url: string }[] = [];

  if (userId) {
    const accRes = await db.query(
      "SELECT name, username, avatar, bio, socials FROM site_accounts WHERE id = $1 LIMIT 1",
      [userId],
    );
    const acc = accRes.rows[0];
    if (acc) {
      accountName = typeof acc.name === "string" ? acc.name.trim() : "";
      accountHandle = sanitizeHandle(acc.username);
      accountAvatar = safeMemberUrl(acc.avatar) ?? "";
      accountBio = typeof acc.bio === "string" ? acc.bio.trim().slice(0, 600) : "";
      if (acc.socials && typeof acc.socials === "object") {
        for (const [k, v] of Object.entries(acc.socials as Record<string, unknown>)) {
          const url = safeMemberUrl(v);
          if (!url) continue;
          const plat = VALID_SOCIAL_PLATFORMS.has(k)
            ? (k as SolarMemberSocialPlatform)
            : "website";
          accountSocials.push({ platform: plat, label: "", url });
        }
      }
    }
  }

  const roleKey = typeof payload.role === "string" ? payload.role : "";
  const subKey = typeof payload.adminSubType === "string" ? payload.adminSubType : "";
  const gameKey = typeof payload.game === "string" ? payload.game : "";
  const rank =
    formatSolarMemberRank(roleKey, subKey, gameKey) ||
    (roleKey === "admin" && subKey && SUBTYPE_TO_RANK[subKey]) ||
    ROLE_TO_RANK[roleKey] ||
    "عضو";

  const payloadName =
    (typeof payload.nickname === "string" && payload.nickname.trim()) ||
    (typeof payload.name === "string" && payload.name.trim()) ||
    "";
  const displayName = (accountName || payloadName || "عضو Solar").slice(0, 80);

  const channelUrl = safeMemberUrl(payload.channelUrl);
  if (channelUrl && !accountSocials.some((s) => s.url === channelUrl)) {
    accountSocials.push({ platform: "website", label: "", url: channelUrl });
  }

  const bio =
    accountBio ||
    (typeof payload.whyJoin === "string" ? payload.whyJoin.trim().slice(0, 600) : "");

  const current = await readStoredMembers();
  const existingIdx = current.findIndex(
    (m) => (userId && m.userId === userId) || m.id === requestId,
  );

  if (existingIdx >= 0) {
    const existing = current[existingIdx];
    const next = [...current];
    next[existingIdx] = {
      ...existing,
      ...(userId ? { userId } : {}),
      ...(accountHandle ? { handle: accountHandle } : {}),
      rank,
      avatar: accountAvatar || existing.avatar,
      updatedAt: new Date().toISOString(),
    };
    await saveSolarMembers(next);
    return;
  }

  const added: SolarMember = {
    id: requestId,
    ...(userId ? { userId } : {}),
    ...(accountHandle ? { handle: accountHandle } : {}),
    name: displayName,
    rank,
    avatar: accountAvatar,
    bio,
    socials: accountSocials.slice(0, 12),
    order: current.length,
    updatedAt: new Date().toISOString(),
  };

  await saveSolarMembers([...current, added]);
}

export async function removeSolarApplicantMember(requestId: string): Promise<void> {
  if (!UUID_RE.test(requestId)) return;
  const db = await siteDatabase();
  const reqRes = await db.query(
    "SELECT id, user_id, payload FROM site_requests WHERE id = $1 AND kind = 'application' LIMIT 1",
    [requestId],
  );
  const row = reqRes.rows[0];
  const payload =
    row?.payload && typeof row.payload === "object"
      ? (row.payload as Record<string, unknown>)
      : null;
  if (payload && payload.platform !== "solar") return;

  const reqUserId =
    typeof row?.user_id === "string" && UUID_RE.test(row.user_id)
      ? row.user_id
      : undefined;

  const current = await readStoredMembers();
  const next = current.filter(
    (m) => m.id !== requestId && !(reqUserId && m.userId === reqUserId),
  );
  if (next.length !== current.length) {
    await saveSolarMembers(next);
  }
}

export async function rejectTemporarySolarApplicantsIfRankFull(
  acceptedRequestId: string,
): Promise<void> {
  if (!UUID_RE.test(acceptedRequestId)) return;
  const db = await siteDatabase();
  const reqRes = await db.query(
    "SELECT id, payload FROM site_requests WHERE id = $1 AND kind = 'application' LIMIT 1",
    [acceptedRequestId],
  );
  const row = reqRes.rows[0];
  if (!row) return;
  const payload =
    row.payload && typeof row.payload === "object"
      ? (row.payload as Record<string, unknown>)
      : null;
  if (!payload || payload.platform !== "solar") return;

  const { getSolarSettings } = await import("@/lib/server/solar-settings");
  const { buildSolarPlanRows, matchesPlanRow } = await import("@/lib/data/solar-plan");

  const settings = await getSolarSettings();
  const planRows = buildSolarPlanRows({
    customGames: settings.customGames,
    customAdminSubTypes: settings.customAdminSubTypes,
    customRoles: settings.customRoles,
    hiddenRoles: settings.hiddenRoles,
    hiddenAdminSubTypes: settings.hiddenAdminSubTypes,
    hiddenGames: settings.hiddenGames,
    labelOverrides: settings.labelOverrides,
  });

  const matchingDef = planRows.find((def) => matchesPlanRow(payload, def)) ?? null;
  if (!matchingDef) return;

  const requiredQuota =
    typeof settings.roleQuotas?.[matchingDef.key] === "number"
      ? settings.roleQuotas[matchingDef.key]
      : matchingDef.defaultCount;

  const allRes = await db.query(
    `SELECT id, status, payload
     FROM site_requests
     WHERE kind = 'application'
       AND payload->>'platform' = 'solar'
       AND status IN ('accepted', 'temporary')
     ORDER BY created_at ASC`,
  );

  let acceptedCount = 0;
  const temporaryIds: string[] = [];

  for (const r of allRes.rows) {
    const p =
      r.payload && typeof r.payload === "object"
        ? (r.payload as Record<string, unknown>)
        : null;
    if (!p || !matchesPlanRow(p, matchingDef)) continue;
    if (r.status === "accepted") {
      acceptedCount++;
    } else if (r.status === "temporary") {
      temporaryIds.push(String(r.id));
    }
  }

  if (temporaryIds.length === 0) return;

  const totalOccupied = acceptedCount + temporaryIds.length;
  if (acceptedCount < requiredQuota && totalOccupied <= requiredQuota) {
    return;
  }

  const toRejectCount =
    acceptedCount >= requiredQuota
      ? temporaryIds.length
      : Math.min(temporaryIds.length, totalOccupied - requiredQuota);

  const rejectNote =
    "تم رفض العضوية المؤقتة بسبب اكتمال العدد وقبول عضو جديد في نفس الرتبة.";

  for (const tempId of temporaryIds.slice(0, toRejectCount)) {
    await db.query(
      "UPDATE site_requests SET status = 'rejected', public_note = $2, updated_at = now() WHERE id = $1 AND status = 'temporary'",
      [tempId, rejectNote],
    );
    await removeSolarApplicantMember(tempId);
  }
}
