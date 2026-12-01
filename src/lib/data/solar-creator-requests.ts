import { normalizeArabicRank } from "./solar-meetings";

export const SOLAR_CREATOR_TARGET_ROLES = [
  { id: "writer", labelAr: "كاتب أفكار", labelEn: "Idea Writer" },
  { id: "designer", labelAr: "مصمم", labelEn: "Designer" },
  { id: "editor", labelAr: "ممنتج", labelEn: "Video Editor" },
] as const;

export type SolarCreatorTargetRole = (typeof SOLAR_CREATOR_TARGET_ROLES)[number]["id"];

export type SolarCreatorRequestStatus = "pending" | "accepted" | "completed" | "rejected";

export type SolarCreatorRequest = {
  id: string;
  creatorMemberId: string;
  creatorUserId: string;
  creatorName: string;
  creatorRank: string;
  targetRole: SolarCreatorTargetRole;
  targetMemberId?: string;
  targetMemberName?: string;
  title: string;
  details: string;
  status: SolarCreatorRequestStatus;
  handledByMemberId?: string;
  handledByUserId?: string;
  handledByName?: string;
  responseNote?: string;
  createdAt: string;
  updatedAt: string;
};

export type SolarProductionTargetMember = {
  id: string;
  name: string;
  rank: string;
  role: SolarCreatorTargetRole;
};

export function isSolarContentCreator(rank: string): boolean {
  const s = normalizeArabicRank(rank);
  if (!s) return false;
  if (s.includes("مشرف") || s.includes("اداري")) return false;
  return s.includes("صانع محتوى") || s.includes("صناع محتوى");
}

export function getSolarProductionRole(rank: string): SolarCreatorTargetRole | null {
  const s = normalizeArabicRank(rank);
  if (!s) return null;
  if (s.includes("مشرف") || s.includes("اداري")) return null;
  if (s.includes("كاتب")) return "writer";
  if (s.includes("مصمم") || s.includes("تصميم")) return "designer";
  if (s.includes("ممنتج") || s.includes("مونتاج")) return "editor";
  return null;
}

export function getCreatorTargetRoleLabel(role: SolarCreatorTargetRole, locale: string): string {
  const item = SOLAR_CREATOR_TARGET_ROLES.find((r) => r.id === role);
  if (!item) return role;
  return locale === "ar" ? item.labelAr : item.labelEn;
}
