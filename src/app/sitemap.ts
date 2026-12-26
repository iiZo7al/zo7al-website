import type { MetadataRoute } from "next";

/** Public pages only. Account pages, the dashboard and redirects stay out. */
const PAGES = ["", "/launcher", "/code", "/minecraft", "/modpacks", "/fortnite", "/solar", "/store", "/events", "/socials", "/support"];

export default function sitemap(): MetadataRoute.Sitemap {
  return PAGES.map(path => ({ url: "https://zo7al.is-a.dev" + (path || "/"), priority: path ? 0.8 : 1 }));
}
