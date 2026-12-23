import { getAdminPermissions } from "@/lib/server/admin-account";
import { hasDashboardPermission } from "@/lib/data/dashboard-permissions";
import { platformIds, type DashboardInsights } from "@/lib/data/dashboard";
import {  privateHeaders } from "@/lib/server/site-security";
import { dashboardInsights } from "@/lib/server/dashboard-insights";
import {clearPlatformCache} from '@/lib/server/dashboard-platforms';
import {sameOrigin} from '@/lib/server/site-security';
import {limitAttempt} from '@/lib/server/site-content';
export const runtime = "nodejs";
export const dynamic = "force-dynamic";
/** Null unless the admin holds the overview or at least one platform page. */
async function insightPermissions(request: Request) {
  const permissions = (await getAdminPermissions(request))?.permissions;
  return permissions && (["overview", ...platformIds] as const).some(key => hasDashboardPermission(permissions, key)) ? permissions : null;
}
/** Site-wide totals belong to the overview; platform pages get only their own platform. */
function visibleInsights(insights: DashboardInsights, permissions: readonly string[]): DashboardInsights {
  if (hasDashboardPermission(permissions, "overview")) return insights;
  return {
    ...insights,
    summary: { requests: 0, pending: 0, applications: 0, support: 0, registrations: 0, orders: 0, content: 0, published: 0, drafts: 0 },
    activity: [],
    platforms: insights.platforms.filter(platform => hasDashboardPermission(permissions, platform.id)),
  };
}
export async function GET(request: Request) {
  const permissions = await insightPermissions(request);
  if (!permissions) return Response.json({ error: "UNAUTHORIZED" },{ status: 401, headers: privateHeaders });
  try { return Response.json(visibleInsights(await dashboardInsights(), permissions),{ headers: privateHeaders }); }
  catch { return Response.json({ error: "UNAVAILABLE" },{ status: 503, headers: privateHeaders }); }
}
export async function POST(request:Request){const permissions=await insightPermissions(request);if(!permissions)return Response.json({error:'UNAUTHORIZED'},{status:401,headers:privateHeaders});if(!sameOrigin(request))return Response.json({error:'INVALID'},{status:403,headers:privateHeaders});try{if(!await limitAttempt('admin:fortnite-refresh',10,60))return Response.json({error:'RATE_LIMIT'},{status:429,headers:privateHeaders});clearPlatformCache('fortnite');return Response.json(visibleInsights(await dashboardInsights(), permissions),{headers:privateHeaders});}catch{return Response.json({error:'UNAVAILABLE'},{status:503,headers:privateHeaders});}}
