import { hasAdminSession } from "@/lib/server/admin-account";
import { privateHeaders, readJSON, sameOrigin } from "@/lib/server/site-security";
import { getSolarSettings, saveSolarSettings } from "@/lib/server/solar-settings";
import type { SolarAdminSubType, SolarRole } from "@/lib/data/solar";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  if (!(await hasAdminSession(request, "solar"))) {
    return Response.json({ error: "UNAUTHORIZED" }, { status: 401, headers: privateHeaders });
  }
  try {
    const settings = await getSolarSettings();
    return Response.json({ ok: true, settings }, { headers: privateHeaders });
  } catch {
    return Response.json({ error: "UNAVAILABLE" }, { status: 503, headers: privateHeaders });
  }
}

export async function POST(request: Request) {
  if (!(await hasAdminSession(request, "solar:settings"))) {
    return Response.json({ error: "UNAUTHORIZED" }, { status: 401, headers: privateHeaders });
  }
  if (!sameOrigin(request)) {
    return Response.json({ error: "INVALID" }, { status: 403, headers: privateHeaders });
  }
  try {
    const body = await readJSON(request, 32000) as {
      isOpen?: boolean;
      announcement?: string;
      closedRoles?: string[];
      closedAdminSubTypes?: string[];
      closedGames?: string[];
      hiddenRoles?: string[];
      hiddenAdminSubTypes?: string[];
      hiddenGames?: string[];
      customRoles?: { id: string; label: string }[];
      customAdminSubTypes?: { id: string; label: string }[];
      customGames?: { id: string; label: string }[];
      labelOverrides?: Record<string, string>;
      roleQuotas?: Record<string, number>;
      requirements?: string;
    };

    if (!body || typeof body !== "object") {
      return Response.json({ error: "INVALID" }, { status: 400, headers: privateHeaders });
    }

    const updated = await saveSolarSettings({
      isOpen: typeof body.isOpen === "boolean" ? body.isOpen : undefined,
      announcement: typeof body.announcement === "string" ? body.announcement : undefined,
      closedRoles: Array.isArray(body.closedRoles) ? body.closedRoles : undefined,
      closedAdminSubTypes: Array.isArray(body.closedAdminSubTypes) ? body.closedAdminSubTypes : undefined,
      closedGames: Array.isArray(body.closedGames) ? body.closedGames : undefined,
      hiddenRoles: Array.isArray(body.hiddenRoles) ? body.hiddenRoles : undefined,
      hiddenAdminSubTypes: Array.isArray(body.hiddenAdminSubTypes) ? body.hiddenAdminSubTypes : undefined,
      hiddenGames: Array.isArray(body.hiddenGames) ? body.hiddenGames : undefined,
      customRoles: Array.isArray(body.customRoles) ? body.customRoles : undefined,
      customAdminSubTypes: Array.isArray(body.customAdminSubTypes) ? body.customAdminSubTypes : undefined,
      customGames: Array.isArray(body.customGames) ? body.customGames : undefined,
      labelOverrides:
        body.labelOverrides && typeof body.labelOverrides === "object" && !Array.isArray(body.labelOverrides)
          ? body.labelOverrides
          : undefined,
      roleQuotas:
        body.roleQuotas && typeof body.roleQuotas === "object" && !Array.isArray(body.roleQuotas)
          ? body.roleQuotas
          : undefined,
      requirements: typeof body.requirements === "string" ? body.requirements : undefined,
    });

    return Response.json({ ok: true, settings: updated }, { headers: privateHeaders });
  } catch {
    return Response.json({ error: "UNAVAILABLE" }, { status: 503, headers: privateHeaders });
  }
}
