/**
 * Which file of a launcher release each device downloads, and which device the visitor is on.
 * File names come from the v2.0.0 release:
 * https://github.com/iiZo7al/zo7al-launcher/releases/tag/v2.0.0
 */

export type Platform = "windows" | "android" | "ios" | "mac" | "linux";
export type FileKey = "windows" | "android" | "ios" | "macArm" | "macIntel" | "appImage" | "deb";
export type LauncherRelease = { version: string; files: Partial<Record<FileKey, string>> };

export const PLATFORMS: Platform[] = ["windows", "android", "ios", "mac", "linux"];

/** Files of each device. The first one is what its Download button gives. */
export const PLATFORM_FILES: Record<Platform, FileKey[]> = {
  windows: ["windows"],
  android: ["android"],
  ios: ["ios"],
  mac: ["macArm", "macIntel"],
  linux: ["appImage", "deb"],
};

const FILE_PATTERNS: Record<FileKey, RegExp> = {
  windows: /\.exe$/i,
  android: /\.apk$/i,
  ios: /\.ipa$/i,
  macArm: /mac-apple-silicon.*\.zip$/i,
  macIntel: /mac-intel.*\.zip$/i,
  appImage: /\.appimage$/i,
  deb: /\.deb$/i,
};

const base = "https://github.com/iiZo7al/zo7al-launcher/releases/download/v2.0.0/Zo7al-Launcher-";

/** Direct links to 2.0.0. Used when GitHub can't be asked for a newer release. */
export const FALLBACK_RELEASE: LauncherRelease = {
  version: "2.0.0",
  files: {
    windows: `${base}Setup-2.0.0.exe`,
    android: `${base}Android-2.0.0.apk`,
    ios: `${base}iOS-2.0.0.ipa`,
    macArm: `${base}Mac-Apple-Silicon-2.0.0.zip`,
    macIntel: `${base}Mac-Intel-2.0.0.zip`,
    appImage: `${base}Linux-2.0.0.AppImage`,
    deb: `${base}Linux-2.0.0.deb`,
  },
};

type ReleaseJson = { tag_name?: string; assets?: { name?: string; browser_download_url?: string }[] };

/**
 * Reads the files of a GitHub release. Null when it has none of them, or when it is older than
 * the built-in links: GitHub's answer is cached, and releases before 2.0.0 had Windows only.
 * A device the release has no file for keeps its built-in link.
 */
export function pickRelease(release: ReleaseJson): LauncherRelease | null {
  const files: LauncherRelease["files"] = {};
  for (const [key, pattern] of Object.entries(FILE_PATTERNS) as [FileKey, RegExp][]) {
    const url = release.assets?.find((a) => pattern.test(a.name ?? ""))?.browser_download_url;
    if (url?.startsWith("https://github.com/")) files[key] = url;
  }
  if (!release.tag_name || Object.keys(files).length === 0) return null;
  const version = release.tag_name.replace(/^v/i, "");
  if (isOlder(version, FALLBACK_RELEASE.version)) return null;
  return { version, files: { ...FALLBACK_RELEASE.files, ...files } };
}

function isOlder(version: string, than: string): boolean {
  return version.localeCompare(than, "en", { numeric: true }) < 0;
}

/**
 * The visitor's device, or null when the launcher has no file for it.
 * An iPad's browser says it is a Mac; only its touch screen tells them apart.
 */
export function detectPlatform(userAgent: string, touchPoints = 0): Platform | null {
  if (/windows phone|cros/i.test(userAgent)) return null;
  if (/android/i.test(userAgent)) return "android";
  if (/iphone|ipad|ipod/i.test(userAgent)) return "ios";
  if (/windows/i.test(userAgent)) return "windows";
  if (/macintosh|mac os x/i.test(userAgent)) return touchPoints > 1 ? "ios" : "mac";
  if (/linux/i.test(userAgent)) return "linux";
  return null;
}
