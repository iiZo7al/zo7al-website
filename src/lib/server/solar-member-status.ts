import { siteDatabase } from "./site-db";
import { getSolarMembers } from "./solar-members";
import { getSolarWarningPledges } from "./solar-warnings";
import { getSolarMeetings } from "./solar-meetings";
import { getSolarTeamClips } from "./solar-clips";
import { getSolarCreatorRequests } from "./solar-creator-requests";
import { getSolarSettings } from "./solar-settings";
import { getSolarTournaments } from "./solar-tournaments";
import {
  doesRankMatchMeetingAudience,
  isMeetingEnded,
  type SolarEventRsvp,
  type SolarMeeting,
} from "@/lib/data/solar-meetings";
import type { SolarTeamClip } from "@/lib/data/solar-clips";
import {
  doesRankMatchTournamentGame,
  isTournamentEnded,
  type SolarTournament,
} from "@/lib/data/solar-tournaments";
import {
  getSolarProductionRole,
  isSolarContentCreator,
  type SolarCreatorRequest,
  type SolarCreatorTargetRole,
  type SolarProductionTargetMember,
} from "@/lib/data/solar-creator-requests";
import type { SolarWarningPledge } from "@/lib/data/solar-warnings";

export type SolarApplicationStatus = "accepted" | "temporary" | "pending" | "rejected" | null;

export interface SolarLeaveRequestSummary {
  id: string;
  status: string;
  note: string;
  createdAt: string;
  leaveDuration: string;
  leaveDurationCustom?: string;
  reason: string;
}

export interface SolarLeavePrefill {
  name?: string;
  age?: string;
  discord?: string;
  phone?: string;
}

export interface SolarCreatorRequestsState {
  canSend: boolean;
  productionRole: SolarCreatorTargetRole | null;
  sentRequests: SolarCreatorRequest[];
  incomingRequests: SolarCreatorRequest[];
  targetMembers: SolarProductionTargetMember[];
}

export interface SolarMemberMeetingItem extends SolarMeeting {
  hasAttended: boolean;
  myRsvp: SolarEventRsvp | null;
}

export interface SolarMemberClipItem extends SolarTeamClip {
  myRsvp: SolarEventRsvp | null;
}

export interface SolarUserStatus {
  applicationStatus: SolarApplicationStatus;
  isMember: boolean;
  memberInfo: {
    name: string;
    rank: string;
    handle?: string;
    strikes?: number;
  } | null;
  prefill: SolarLeavePrefill | null;
  leaveRequests: SolarLeaveRequestSummary[];
  warningPledges: SolarWarningPledge[];
  meetings: SolarMemberMeetingItem[];
  clips: SolarMemberClipItem[];
  tournaments: SolarTournament[];
  creatorRequests: SolarCreatorRequestsState;
}

export async function getUserSolarStatus(userId: string): Promise<SolarUserStatus> {
  // Run getSolarMeetings first so any expired meetings trigger auto-warnings,
  // then getSolarWarningPledges so any expired unsigned warnings convert to strikes before reading members.
  const allMeetings = await getSolarMeetings();
  const allPledges = await getSolarWarningPledges();
  const [db, members, allClips, allTournaments, allCreatorRequests, settings] = await Promise.all([
    siteDatabase(),
    getSolarMembers(),
    getSolarTeamClips(),
    getSolarTournaments(),
    getSolarCreatorRequests(),
    getSolarSettings(),
  ]);
  const memberRecord = members.find((m) => m.userId === userId) ?? null;

  const [appRes, leaveRes] = await Promise.all([
    db.query(
      `SELECT status, payload FROM site_requests
       WHERE user_id = $1 AND kind = 'application' AND payload->>'platform' = 'solar'
       ORDER BY created_at DESC LIMIT 1`,
      [userId],
    ),
    db.query(
      `SELECT id, status, public_note AS note, created_at AS "createdAt", payload
       FROM site_requests
       WHERE user_id = $1 AND kind = 'application' AND payload->>'platform' = 'solar-leave'
       ORDER BY created_at DESC LIMIT 20`,
      [userId],
    ),
  ]);

  const rawStatus = appRes.rows[0]?.status;
  const appPayload =
    appRes.rows[0]?.payload && typeof appRes.rows[0].payload === "object"
      ? (appRes.rows[0].payload as Record<string, unknown>)
      : {};
  let applicationStatus: SolarApplicationStatus =
    rawStatus === "accepted" ||
    rawStatus === "temporary" ||
    rawStatus === "pending" ||
    rawStatus === "rejected"
      ? rawStatus
      : null;

  if (memberRecord && applicationStatus !== "accepted" && applicationStatus !== "temporary") {
    applicationStatus = "accepted";
  }

  const isMember =
    applicationStatus === "accepted" ||
    applicationStatus === "temporary" ||
    Boolean(memberRecord);

  const prefillName =
    typeof appPayload.name === "string" && appPayload.name.trim()
      ? appPayload.name.trim()
      : memberRecord?.name;
  const prefillAge =
    typeof appPayload.age === "string" && appPayload.age.trim()
      ? appPayload.age.trim()
      : undefined;
  const prefillDiscord =
    typeof appPayload.discord === "string" && appPayload.discord.trim()
      ? appPayload.discord.trim()
      : undefined;
  const prefillPhone =
    typeof appPayload.whatsapp === "string" && appPayload.whatsapp.trim()
      ? appPayload.whatsapp.trim()
      : undefined;

  const prefill: SolarLeavePrefill | null =
    prefillName || prefillAge || prefillDiscord || prefillPhone
      ? {
          ...(prefillName ? { name: prefillName } : {}),
          ...(prefillAge ? { age: prefillAge } : {}),
          ...(prefillDiscord ? { discord: prefillDiscord } : {}),
          ...(prefillPhone ? { phone: prefillPhone } : {}),
        }
      : null;

  const leaveRequests: SolarLeaveRequestSummary[] = leaveRes.rows.map((row) => {
    const p =
      row.payload && typeof row.payload === "object"
        ? (row.payload as Record<string, unknown>)
        : {};
    return {
      id: String(row.id),
      status: String(row.status ?? "pending"),
      note: typeof row.note === "string" ? row.note : "",
      createdAt: String(row.createdAt ?? ""),
      leaveDuration: typeof p.leaveDuration === "string" ? p.leaveDuration : "",
      leaveDurationCustom:
        typeof p.leaveDurationCustom === "string" ? p.leaveDurationCustom : undefined,
      reason: typeof p.reason === "string" ? p.reason : "",
    };
  });

  const now = Date.now();
  const warningPledges = allPledges.filter(
    (p) =>
      Date.parse(p.expiresAt) > now &&
      ((p.memberUserId && p.memberUserId === userId) ||
        (memberRecord && p.memberId === memberRecord.id)),
  );

  const memberRank =
    memberRecord?.rank ??
    (typeof appPayload.rank === "string" ? appPayload.rank : "");
  const customAdminLabels = settings.customAdminSubTypes.map((s) => s.label);
  const meetings: SolarMemberMeetingItem[] = isMember
    ? allMeetings
        .filter(
          (m) =>
            !isMeetingEnded(m, now) &&
            doesRankMatchMeetingAudience(memberRank, m.audience, customAdminLabels),
        )
        .map((m) => {
          const attendedUsers = m.attendedUserIds ?? [];
          const attendedMembers = m.attendedMemberIds ?? [];
          const hasAttended =
            attendedUsers.includes(userId) ||
            (memberRecord ? attendedMembers.includes(memberRecord.id) : false);
          const myRsvp = (m.rsvps ?? []).find((r) => r.userId === userId) ?? null;
          return {
            id: m.id,
            title: m.title,
            description: m.description,
            audience: m.audience,
            discordUrl: m.discordUrl,
            ...(m.scheduledAt ? { scheduledAt: m.scheduledAt } : {}),
            ...(m.endsAt ? { endsAt: m.endsAt } : {}),
            autoWarnProcessed: m.autoWarnProcessed,
            createdAt: m.createdAt,
            hasAttended,
            myRsvp,
          };
        })
    : [];

  const clips: SolarMemberClipItem[] = isMember
    ? allClips
        .filter((c) =>
          doesRankMatchMeetingAudience(memberRank, c.audience, customAdminLabels),
        )
        .map((c) => {
          const myRsvp = (c.rsvps ?? []).find((r) => r.userId === userId) ?? null;
          return {
            id: c.id,
            title: c.title,
            description: c.description,
            audience: c.audience,
            discordUrl: c.discordUrl,
            ...(c.scheduledAt ? { scheduledAt: c.scheduledAt } : {}),
            ...(c.endsAt ? { endsAt: c.endsAt } : {}),
            createdAt: c.createdAt,
            myRsvp,
          };
        })
    : [];

  const tournaments: SolarTournament[] = isMember
    ? allTournaments.filter(
        (t) =>
          !isTournamentEnded(t, now) &&
          doesRankMatchTournamentGame(memberRank, t.gameId, t.gameLabel),
      )
    : [];

  const canSend = memberRecord ? isSolarContentCreator(memberRecord.rank) : false;
  const productionRole = memberRecord ? getSolarProductionRole(memberRecord.rank) : null;
  const sentRequests = canSend
    ? allCreatorRequests.filter((r) => r.creatorUserId === userId)
    : [];
  const incomingRequests =
    productionRole && memberRecord
      ? allCreatorRequests.filter(
          (r) =>
            r.targetRole === productionRole &&
            (!r.targetMemberId ||
              r.targetMemberId === memberRecord.id ||
              r.handledByMemberId === memberRecord.id),
        )
      : [];
  const targetMembers: SolarProductionTargetMember[] = canSend
    ? members
        .map((m) => {
          const role = getSolarProductionRole(m.rank);
          if (!role) return null;
          return {
            id: m.id,
            name: m.name,
            rank: m.rank,
            role,
          };
        })
        .filter((m): m is SolarProductionTargetMember => m !== null)
    : [];

  return {
    applicationStatus,
    isMember,
    memberInfo: memberRecord
      ? {
          name: memberRecord.name,
          rank: memberRecord.rank,
          ...(memberRecord.handle ? { handle: memberRecord.handle } : {}),
          ...(memberRecord.strikes ? { strikes: memberRecord.strikes } : {}),
        }
      : null,
    prefill,
    leaveRequests,
    warningPledges,
    meetings,
    clips,
    tournaments,
    creatorRequests: {
      canSend,
      productionRole,
      sentRequests,
      incomingRequests,
      targetMembers,
    },
  };
}

export async function isAcceptedSolarMember(userId: string): Promise<boolean> {
  const [db, members] = await Promise.all([siteDatabase(), getSolarMembers()]);
  if (members.some((m) => m.userId === userId)) return true;
  const res = await db.query(
    `SELECT 1 FROM site_requests
     WHERE user_id = $1 AND kind = 'application' AND status IN ('accepted', 'temporary') AND payload->>'platform' = 'solar'
     LIMIT 1`,
    [userId],
  );
  return res.rows.length > 0;
}
