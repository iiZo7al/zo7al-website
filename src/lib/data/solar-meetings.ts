export const SOLAR_MEETING_AUDIENCES = [
  {
    id: "general",
    labelAr: "العامة (الكل)",
    labelEn: "General (Everyone)",
    discordUrl: "https://discord.gg/JYgEhQ2233",
  },
  {
    id: "higher_admin",
    labelAr: "الإدارة العليا",
    labelEn: "Higher Administration",
    discordUrl: "https://discord.gg/nKjZbsdQnm",
  },
  {
    id: "admin",
    labelAr: "الإدارة",
    labelEn: "Administration",
    discordUrl: "https://discord.gg/5NmCqX65pT",
  },
  {
    id: "creators",
    labelAr: "صناع المحتوى",
    labelEn: "Content Creators",
    discordUrl: "https://discord.gg/MNdGtUJWQu",
  },
  {
    id: "streamers",
    labelAr: "الستريمرز",
    labelEn: "Streamers",
    discordUrl: "https://discord.gg/scubbvVT6U",
  },
  {
    id: "players",
    labelAr: "اللاعبين",
    labelEn: "Players",
    discordUrl: "https://discord.gg/t98WA2Jm8A",
  },
  {
    id: "writers",
    labelAr: "كتاب الأفكار",
    labelEn: "Idea Writers",
    discordUrl: "https://discord.gg/8ZRuhMHKtF",
  },
  {
    id: "designers",
    labelAr: "المصممين",
    labelEn: "Designers",
    discordUrl: "https://discord.gg/HuvYZamNZC",
  },
  {
    id: "editors",
    labelAr: "الممنتجين",
    labelEn: "Editors",
    discordUrl: "https://discord.gg/UMGq4Z9dhS",
  },
] as const;

export type SolarMeetingAudience = (typeof SOLAR_MEETING_AUDIENCES)[number]["id"];

export type SolarRsvpStatus = "attending" | "maybe" | "not_attending";
export type SolarRsvpApprovalStatus = "pending" | "approved" | "rejected";

export type SolarEventRsvp = {
  memberId: string;
  userId: string;
  memberName: string;
  memberRank: string;
  status: SolarRsvpStatus;
  reason?: string;
  approvalStatus?: SolarRsvpApprovalStatus;
  updatedAt: string;
};

export type SolarMeeting = {
  id: string;
  title: string;
  description: string;
  audience: SolarMeetingAudience;
  discordUrl: string;
  scheduledAt?: string;
  endsAt?: string;
  attendedMemberIds?: string[];
  attendedUserIds?: string[];
  warnedUserIds?: string[];
  rsvps?: SolarEventRsvp[];
  autoWarnProcessed?: boolean;
  warnedCount?: number;
  createdAt: string;
};

export function getMeetingEndTimestamp(meeting: SolarMeeting): number | null {
  if (meeting.endsAt && Number.isFinite(Date.parse(meeting.endsAt))) {
    return Date.parse(meeting.endsAt);
  }
  if (meeting.scheduledAt && Number.isFinite(Date.parse(meeting.scheduledAt))) {
    return Date.parse(meeting.scheduledAt) + 60 * 60 * 1000;
  }
  return null;
}

export function isMeetingEnded(meeting: SolarMeeting, now = Date.now()): boolean {
  const endMs = getMeetingEndTimestamp(meeting);
  return endMs !== null && now > endMs;
}

export function getDefaultMeetingDiscordUrl(audience: SolarMeetingAudience): string {
  return (
    SOLAR_MEETING_AUDIENCES.find((a) => a.id === audience)?.discordUrl ??
    SOLAR_MEETING_AUDIENCES[0].discordUrl
  );
}

export function getMeetingAudienceLabel(audience: SolarMeetingAudience, locale: string): string {
  const item = SOLAR_MEETING_AUDIENCES.find((a) => a.id === audience);
  if (!item) return audience;
  return locale === "ar" ? item.labelAr : item.labelEn;
}

export function normalizeArabicRank(rank: string): string {
  return (rank || "")
    .trim()
    .toLowerCase()
    .replace(/[أإآ]/g, "ا")
    .replace(/ة/g, "ه");
}

function isHigherAdminRank(s: string): boolean {
  if (!s) return false;
  // الرئيس (excluding نائب الرئيس and الرئيس التنفيذي) or قائد الكلان
  if ((s.includes("رئيس") && !s.includes("نائب") && !s.includes("تنفيذي")) || s.includes("قائد الكلان")) {
    return true;
  }
  // نائب الرئيس
  if (s.includes("نائب الرئيس") || s.includes("نائب")) {
    return true;
  }
  // الرئيس التنفيذي / مشرف تنفيذي
  if (s.includes("تنفيذي")) {
    return true;
  }
  // مشرف الأقسام
  if (s.includes("مشرف الاقسام") || s.includes("مشرف اقسام")) {
    return true;
  }
  return false;
}

function isAdminRank(s: string, customAdminLabels: string[] = []): boolean {
  if (!s || isHigherAdminRank(s)) return false;

  if (
    s.includes("الاداره العامه") ||
    s.includes("اداره عامه") ||
    s.includes("مراقب الاداره") ||
    s.includes("مراقب اداره") ||
    s.includes("مشرف") ||
    s.includes("اداري")
  ) {
    return true;
  }

  for (const label of customAdminLabels) {
    const norm = normalizeArabicRank(label);
    if (norm && s.includes(norm)) {
      return true;
    }
  }

  return false;
}

export function doesRankMatchMeetingAudience(
  rank: string,
  audience: SolarMeetingAudience,
  customAdminLabels: string[] = [],
): boolean {
  if (audience === "general") return true;

  const s = normalizeArabicRank(rank);
  if (!s) return false;

  if (audience === "higher_admin") {
    return isHigherAdminRank(s);
  }

  if (audience === "admin") {
    return isAdminRank(s, customAdminLabels);
  }

  // Non-admin department audiences must not match admin/higher_admin ranks
  if (isHigherAdminRank(s) || isAdminRank(s, customAdminLabels)) {
    return false;
  }

  switch (audience) {
    case "creators":
      return s.includes("صانع محتوى") || s.includes("صناع محتوى");
    case "streamers":
      return s.includes("ستريمر");
    case "players":
      return (
        s.includes("لاعب") ||
        s.includes("فورت") ||
        s.includes("ماين") ||
        s.includes("روكيت") ||
        s.includes("فيفا") ||
        s.includes("fifa") ||
        s.includes("كود") ||
        s.includes("cod")
      );
    case "writers":
      return s.includes("كاتب");
    case "designers":
      return s.includes("مصمم") || s.includes("تصميم");
    case "editors":
      return s.includes("ممنتج") || s.includes("مونتاج");
    default:
      return false;
  }
}
