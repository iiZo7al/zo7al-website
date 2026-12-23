import { randomUUID, createHash } from "node:crypto";
import { getAdminPermissions } from "@/lib/server/admin-account";
import { hasDashboardPermission, requestPermissions } from "@/lib/data/dashboard-permissions";
import {  privateHeaders, readJSON, sameOrigin } from "@/lib/server/site-security";
import { siteDatabase } from "@/lib/server/site-db";
import { saveContent, retryOrderNotification, retryApplicationNotification, limitAttempt } from "@/lib/server/site-content";
import { validReview } from "@/lib/data/hub-validation";
export const runtime = "nodejs";
export const dynamic = "force-dynamic";
const uuidPattern = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const contentKinds = ["news","event","rule"] as const;
const isContentKind = (kind: unknown): kind is typeof contentKinds[number] => contentKinds.includes(kind as typeof contentKinds[number]);
type Permissions = readonly string[];
const canUseRequest = (permissions: Permissions, row: { kind: string; payload?: unknown }) => requestPermissions(row.kind, row.payload).some(permission => hasDashboardPermission(permissions, permission));

/** Whether this admin may run the action, looking up the stored row so its real section decides. */
async function mayWrite(permissions: Permissions, body: {action?:string;value?:unknown;id?:unknown}) {
  if (hasDashboardPermission(permissions, "all")) return true;
  const value = body?.value && typeof body.value === "object" ? body.value as Record<string, unknown> : {};
  const rowId = body?.action === "content" || body?.action === "review" ? value.id : body?.id;
  const validId = typeof rowId === "string" && uuidPattern.test(rowId);
  if (body?.action === "content" || body?.action === "delete") {
    if (body.action === "content" && !(isContentKind(value.kind) && hasDashboardPermission(permissions, value.kind))) return false;
    if (!validId) return body.action === "content" && rowId == null;
    const row = (await (await siteDatabase()).query("SELECT kind FROM site_content WHERE id=$1",[rowId])).rows[0];
    return row ? isContentKind(row.kind) && hasDashboardPermission(permissions, row.kind) : body.action === "content";
  }
  if (body?.action === "retryDiscord") return hasDashboardPermission(permissions, "orders");
  if (body?.action === "importSolar") return hasDashboardPermission(permissions, "solar:excel");
  if (body?.action === "review" || body?.action === "retryApplication" || body?.action === "deleteRequest") {
    if (!validId) return false;
    const row = (await (await siteDatabase()).query("SELECT kind,payload FROM site_requests WHERE id=$1",[rowId])).rows[0];
    return !!row && canUseRequest(permissions, row);
  }
  return false;
}
export async function GET(request: Request) {
  const auth = await getAdminPermissions(request);
  if (!auth) return Response.json({error:"UNAUTHORIZED"},{status:401,headers:privateHeaders});
  try {
    const db = await siteDatabase();
    const [content,requests,orders] = await Promise.all([
      db.query(`SELECT c.poll_id AS "pollId",CASE WHEN p.id IS NOT NULL THEN json_build_object('question',p.title,'options',p.payload->'options','endsAt',p.payload->'endsAt') ELSE NULL END AS poll,c.id,c.kind,c.topic,c.locale,c.title,c.body,c.published,c.created_at AS "createdAt",c.starts_at AS "startsAt",c.registration_url AS "registrationUrl",CASE WHEN i.id IS NOT NULL THEN json_build_object('id',i.id,'width',i.width,'height',i.height) ELSE NULL END AS image FROM site_content c LEFT JOIN community_entries p ON p.id=c.poll_id LEFT JOIN site_content_images i ON i.id=c.image_id ORDER BY c.created_at DESC LIMIT 100`),
      db.query('SELECT id,kind,payload,status,public_note AS "note",created_at AS "createdAt",discord_receipt AS "discordReceipt" FROM site_requests ORDER BY created_at DESC LIMIT 250'),
      db.query('SELECT id,username,items,discord_receipt AS "discordReceipt",created_at AS "createdAt" FROM site_orders ORDER BY created_at DESC LIMIT 100')
    ]);
    // Each admin receives only the sections they were given.
    const { permissions } = auth;
    return Response.json({
      content: content.rows.filter(row => isContentKind(row.kind) && hasDashboardPermission(permissions, row.kind)),
      requests: requests.rows.filter(row => canUseRequest(permissions, row)),
      orders: hasDashboardPermission(permissions, "orders") ? orders.rows : [],
    },{headers:privateHeaders});
  } catch { return Response.json({error:"UNAVAILABLE"},{status:503,headers:privateHeaders}); }
}
export async function POST(request: Request) {
  const auth = await getAdminPermissions(request);
  if (!auth) return Response.json({error:"UNAUTHORIZED"},{status:401,headers:privateHeaders});
  if (!sameOrigin(request)) return Response.json({error:"INVALID"},{status:403,headers:privateHeaders});
  try {
    const body = await readJSON(request,131072) as {action?:string;value?:unknown;id?:unknown};
    if (!await mayWrite(auth.permissions, body)) return Response.json({error:"FORBIDDEN"},{status:403,headers:privateHeaders});
    if (body?.action === "content") { const id = await saveContent(body.value); return Response.json({ok:true,id},{headers:privateHeaders}); }
    if (body?.action === "retryDiscord" && typeof body.id === "string" && /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(body.id)) { await retryOrderNotification(body.id); return Response.json({ok:true},{headers:privateHeaders}); }
    if (body?.action === "retryApplication" && typeof body.id === "string" && /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(body.id)) {
      if (!await limitAttempt("admin-application-notification", 10, 60)) return Response.json({error:"RATE_LIMIT"},{status:429,headers:privateHeaders});
      await retryApplicationNotification(body.id); return Response.json({ok:true},{headers:privateHeaders});
    }
    if (body?.action === "review") {
      const review = validReview(body.value); if (!review) throw new Error("INVALID");
      const db = await siteDatabase();
      const result = await db.query("UPDATE site_requests SET status=$3,public_note=$4,updated_at=now() WHERE id=$1 AND kind=$2 RETURNING id",[review.id,review.kind,review.status,review.note]);
      if (!result.rowCount) return Response.json({error:"INVALID"},{status:404,headers:privateHeaders});
      const raw = body.value as Record<string, unknown>;
      const validRoles = ["admin", "creator", "streamer", "player", "writer", "editor", "designer"];
      const validSubTypes = ["president", "vice_president", "exec_supervisor", "dept_supervisor", "general_admin", "admin_monitor", "creators_supervisor", "creators_admin", "designers_supervisor", "players_supervisor", "players_admin", "editors_supervisor", "streamers_supervisor"];
      const validGames = ["fortnite", "rocket", "minecraft", "fifa", "cod"];
      const isSlug = (v: unknown): v is string => typeof v === "string" && /^[a-z0-9_-]{2,40}$/.test(v);
      if (review.kind === "application" && isSlug(raw.role) && (validRoles.includes(raw.role) || isSlug(raw.role))) {
        const patch: Record<string, string> = { role: raw.role };
        if (raw.role === "admin" && isSlug(raw.adminSubType) && (validSubTypes.includes(raw.adminSubType) || isSlug(raw.adminSubType))) {
          patch.adminSubType = raw.adminSubType;
        }
        const canHaveGame = raw.role === "player" || (raw.role === "admin" && (patch.adminSubType === "players_supervisor" || patch.adminSubType === "players_admin"));
        if (canHaveGame && isSlug(raw.game) && (validGames.includes(raw.game) || isSlug(raw.game))) {
          patch.game = raw.game;
        }
        await db.query(
          "UPDATE site_requests SET payload = (payload - 'adminSubType' - 'game') || $2::jsonb, updated_at = now() WHERE id = $1 AND kind = 'application' AND payload->>'platform' = 'solar'",
          [review.id, JSON.stringify(patch)],
        );
      }
      if (review.status === "accepted") {
        try {
          const {
            syncAcceptedSolarApplicant,
            rejectTemporarySolarApplicantsIfRankFull,
          } = await import("@/lib/server/solar-members");
          await syncAcceptedSolarApplicant(review.id);
          await rejectTemporarySolarApplicantsIfRankFull(review.id);
        } catch {}
      } else if (review.status === "temporary") {
        try {
          const { syncAcceptedSolarApplicant } = await import("@/lib/server/solar-members");
          await syncAcceptedSolarApplicant(review.id);
        } catch {}
      } else {
        try {
          const { removeSolarApplicantMember } = await import("@/lib/server/solar-members");
          await removeSolarApplicantMember(review.id);
        } catch {}
      }
      return Response.json({ok:true},{headers:privateHeaders});
    }
    if (body?.action === "delete" && typeof body.id === "string" && /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(body.id)) {
      await (await siteDatabase()).query("WITH removed AS (DELETE FROM site_content WHERE id=$1 RETURNING poll_id) UPDATE community_entries SET published=false,updated_at=now() WHERE id IN (SELECT poll_id FROM removed)",[body.id]);
      return Response.json({ok:true},{headers:privateHeaders});
    }
    if (body?.action === "deleteRequest" && typeof body.id === "string" && /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(body.id)) {
      try {
        const { removeSolarApplicantMember } = await import("@/lib/server/solar-members");
        await removeSolarApplicantMember(body.id);
      } catch {}
      await (await siteDatabase()).query("DELETE FROM site_requests WHERE id=$1",[body.id]);
      return Response.json({ok:true},{headers:privateHeaders});
    }
    if (body?.action === "importSolar") {
      const items = Array.isArray(body.value) ? body.value : [];
      if (!items.length || items.length > 200) throw new Error("INVALID");
      const db = await siteDatabase();
      let inserted = 0;
      for (const raw of items) {
        if (!raw || typeof raw !== "object") continue;
        const r = raw as Record<string, unknown>;
        const name = typeof r.name === "string" ? r.name.trim().slice(0, 80) : "";
        if (!name) continue;
        const statusRaw = typeof r.status === "string" ? r.status.trim().toLowerCase() : "accepted";
        const status = ["pending", "accepted", "temporary", "rejected"].includes(statusRaw) ? statusRaw : "accepted";
        const note = typeof r.note === "string" ? r.note.trim().slice(0, 2000) : "";
        const role = typeof r.role === "string" && ["admin", "creator", "streamer", "writer", "editor", "designer", "player"].includes(r.role) ? r.role : "creator";
        const payload = {
          platform: "solar",
          name,
          nickname: typeof r.nickname === "string" ? r.nickname.trim().slice(0, 80) : name,
          age: typeof r.age === "string" || typeof r.age === "number" ? String(r.age).trim().slice(0, 10) : undefined,
          country: typeof r.country === "string" ? r.country.trim().slice(0, 80) : undefined,
          discord: typeof r.discord === "string" ? r.discord.trim().slice(0, 50) : "",
          whatsapp: typeof r.whatsapp === "string" ? r.whatsapp.trim().slice(0, 30) : "",
          role,
          adminSubType: typeof r.adminSubType === "string" && r.adminSubType.trim() ? r.adminSubType.trim() : undefined,
          game: typeof r.game === "string" && r.game.trim() ? r.game.trim() : undefined,
          channelUrl: typeof r.url === "string" && r.url.trim() ? r.url.trim().slice(0, 500) : undefined,
          experienceDuration: typeof r.experienceDuration === "string" ? r.experienceDuration.trim().slice(0, 200) : undefined,
          contractDuration: typeof r.contractDuration === "string" ? r.contractDuration.trim().slice(0, 100) : "3_months",
          whyJoin: typeof r.whyJoin === "string" ? r.whyJoin.trim().slice(0, 2000) : "مستورد عبر جدول Excel / CSV",
          bio: typeof r.whyJoin === "string" ? r.whyJoin.trim().slice(0, 2000) : "مستورد عبر جدول Excel / CSV",
          subject: `عضو / طلب كلان Solar — ${name}`,
          importedAt: new Date().toISOString(),
        };
        const id = randomUUID();
        const tokenHash = createHash("sha256").update(randomUUID()).digest("hex");
        await db.query(
          "INSERT INTO site_requests (id, kind, token_hash, payload, status, public_note) VALUES ($1, 'application', $2, $3, $4, $5)",
          [id, tokenHash, JSON.stringify(payload), status, note]
        );
        inserted++;
      }
      return Response.json({ ok: true, inserted }, { headers: privateHeaders });
    }
    throw new Error("INVALID");
  } catch(error) { return Response.json({error:error instanceof Error && ['INVALID','POLL_LOCKED'].includes(error.message)?error.message:'UNAVAILABLE'},{status:error instanceof Error && ['INVALID','POLL_LOCKED'].includes(error.message)?400:503,headers:privateHeaders}); }
}
