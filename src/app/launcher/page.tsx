import type { Metadata } from "next";
import { getLocale } from "next-intl/server";
import LauncherLanding from "@/components/launcher/LauncherLanding";
import {
  ASSET_BASE,
  RELEASES_API,
  getLauncherContent,
  pickInstaller,
  toLauncherLocale,
  type LatestInstaller,
} from "@/components/launcher/content";

/** Newest Windows installer from GitHub, cached for an hour. Null if GitHub can't be reached. */
async function getLatestInstaller(): Promise<LatestInstaller | null> {
  try {
    const res = await fetch(RELEASES_API, {
      headers: { Accept: "application/vnd.github+json" },
      next: { revalidate: 3600 },
    });
    return res.ok ? pickInstaller(await res.json()) : null;
  } catch {
    return null;
  }
}

export async function generateMetadata(): Promise<Metadata> {
  const c = getLauncherContent(await getLocale());
  return {
    title: c.meta.title,
    description: c.meta.description,
    openGraph: {
      title: c.meta.title,
      description: c.meta.description,
      images: [{ url: `${ASSET_BASE}/ad-both-en-poster.webp`, width: 1280, height: 720 }],
    },
  };
}

export default async function LauncherPage() {
  const [locale, installer] = await Promise.all([getLocale().then(toLauncherLocale), getLatestInstaller()]);
  return <LauncherLanding locale={locale} installer={installer} />;
}
