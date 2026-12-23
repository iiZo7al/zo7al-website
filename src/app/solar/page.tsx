import type { Metadata } from "next";
import { getLocale } from "next-intl/server";
import SolarClient from "@/components/solar/SolarClient";
import { solarCopy } from "@/lib/data/solar-copy";

export async function generateMetadata(): Promise<Metadata> {
  const locale = await getLocale();
  return {
    title: locale === "ar" ? "كلان سولار Solar System Team" : "Solar System Team",
    description: solarCopy(locale).heroText,
  };
}

export default function SolarPage() {
  return (
    <main>
      <SolarClient />
    </main>
  );
}
