import type { Metadata } from "next";
import type { ReactNode } from "react";
import { getLocale } from "next-intl/server";
import { solarExtraCopy } from "@/lib/data/solar-i18n";

export async function generateMetadata(): Promise<Metadata> {
  const copy = solarExtraCopy(await getLocale());
  return { title: copy.membersTitle, description: copy.membersText };
}

export default function SolarMembersLayout({ children }: { children: ReactNode }) {
  return children;
}
