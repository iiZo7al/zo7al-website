import type { SolarMeetingAudience } from "./solar-meetings";

export const SOLAR_TEAM_CLIPS_DEFAULT_URL = "https://discord.gg/J5wsG8AN4j";

export type SolarTeamClip = {
  id: string;
  title: string;
  description: string;
  audience: SolarMeetingAudience;
  discordUrl: string;
  scheduledAt?: string;
  endsAt?: string;
  attendedMemberIds?: string[];
  attendedUserIds?: string[];
  autoWarnProcessed?: boolean;
  warnedCount?: number;
  createdAt: string;
};
