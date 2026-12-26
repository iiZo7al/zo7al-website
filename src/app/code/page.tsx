import type { Metadata } from "next";
import { headers } from "next/headers";
import { getLocale } from "next-intl/server";
import CodeLanding from "@/components/code/CodeLanding";
import { CODE_ASSETS, CODE_CONTENT } from "@/components/code/content";
import { CODE_RELEASES_API, pickCodeRelease, type CodeRelease } from "@/components/code/releases";
import { toLauncherLocale } from "@/components/launcher/content";
import { detectPlatform } from "@/components/launcher/releases";

/** Newest release from GitHub, cached for an hour. Null if GitHub can't be reached. */
async function getLatestRelease(): Promise<CodeRelease | null> {
  try {
    const res = await fetch(CODE_RELEASES_API, { headers: { Accept: "application/vnd.github+json" }, next: { revalidate: 3600 } });
    return res.ok ? pickCodeRelease(await res.json()) : null;
  } catch {
    return null;
  }
}

export async function generateMetadata(): Promise<Metadata> {
  const locale = toLauncherLocale(await getLocale());
  const { description } = CODE_CONTENT[locale];
  const image = `${CODE_ASSETS}/ad-${locale === "ar" ? "ar" : "en"}-poster.webp`;
  return { title: "Zo7al Code", description, openGraph: { title: "Zo7al Code", description, images: [{ url: image, width: 1280, height: 720 }] } };
}

export default async function CodePage() {
  const [locale, release, requestHeaders] = await Promise.all([getLocale().then(toLauncherLocale), getLatestRelease(), headers()]);
  return <CodeLanding locale={locale} c={CODE_CONTENT[locale]} release={release} platform={detectPlatform(requestHeaders.get("user-agent") ?? "")} />;
}
