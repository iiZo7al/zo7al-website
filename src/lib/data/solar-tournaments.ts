import { normalizeArabicRank } from "./solar-meetings";

export type SolarTournament = {
  id: string;
  title: string;
  description: string;
  gameId: string;
  gameLabel: string;
  backgroundUrl: string;
  scheduledAt: string;
  endsAt?: string;
  createdAt: string;
};

export const DEFAULT_TOURNAMENT_BACKGROUNDS: Record<string, string> = {
  fortnite: "/assets/solar/tournaments/fortnite.jpg",
  rocket: "/assets/solar/tournaments/rocket.jpg",
  minecraft: "/assets/solar/tournaments/minecraft.jpg",
  fifa: "/assets/solar/tournaments/fifa.jpg",
  cod: "/assets/solar/tournaments/cod.jpg",
  all: "/assets/solar/tournaments/default.jpg",
};

export function getDefaultTournamentBackground(gameId: string): string {
  const key = (gameId || "").trim().toLowerCase();
  return DEFAULT_TOURNAMENT_BACKGROUNDS[key] ?? DEFAULT_TOURNAMENT_BACKGROUNDS.all;
}

export function getTournamentEndTimestamp(tournament: SolarTournament): number | null {
  if (tournament.endsAt && Number.isFinite(Date.parse(tournament.endsAt))) {
    return Date.parse(tournament.endsAt);
  }
  if (tournament.scheduledAt && Number.isFinite(Date.parse(tournament.scheduledAt))) {
    return Date.parse(tournament.scheduledAt) + 3 * 60 * 60 * 1000;
  }
  return null;
}

export function isTournamentEnded(tournament: SolarTournament, now = Date.now()): boolean {
  const endMs = getTournamentEndTimestamp(tournament);
  return endMs !== null && now > endMs;
}

export function doesRankMatchTournamentGame(
  rank: string,
  gameId: string,
  gameLabel?: string,
): boolean {
  const s = normalizeArabicRank(rank);
  if (!s) return false;

  const id = (gameId || "").trim().toLowerCase();
  if (id === "all") {
    return (
      s.includes("لاعب") ||
      s.includes("فورت") ||
      s.includes("روكيت") ||
      s.includes("ماين") ||
      s.includes("فيفا") ||
      s.includes("fifa") ||
      s.includes("كود") ||
      s.includes("cod")
    );
  }

  switch (id) {
    case "fortnite":
      return s.includes("فورت") || s.includes("fortnite");
    case "rocket":
      return s.includes("روكيت") || s.includes("rocket");
    case "minecraft":
      return s.includes("ماين") || s.includes("minecraft");
    case "fifa":
      return s.includes("فيفا") || s.includes("fifa");
    case "cod":
      return s.includes("كود") || s.includes("cod") || s.includes("call of duty");
    default: {
      const normLabel = gameLabel ? normalizeArabicRank(gameLabel) : "";
      const normId = normalizeArabicRank(id);
      return Boolean((normLabel && s.includes(normLabel)) || (normId && s.includes(normId)));
    }
  }
}
