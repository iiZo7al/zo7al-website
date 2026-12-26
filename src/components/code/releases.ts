/**
 * Which file of a Zo7al Code release each device downloads. The devices, and how the visitor's
 * one is told, are the launcher's.
 */
import type { FileKey, LauncherRelease } from "../launcher/releases";

export type CodeRelease = LauncherRelease;
export const CODE_RELEASES_API = "https://api.github.com/repos/iiZo7al/zo7al-code/releases/latest";

const PATTERNS: Record<FileKey, RegExp> = {
  windows: /setup.*\.exe$/i,
  android: /\.apk$/i,
  ios: /\.ipa$/i,
  macArm: /mac-apple-silicon.*\.zip$/i,
  macIntel: /mac-intel.*\.zip$/i,
  appImage: /\.appimage$/i,
  deb: /\.deb$/i,
};

type ReleaseJson = { tag_name?: string; assets?: { name?: string; browser_download_url?: string }[] };

/** Files of a GitHub release. Null when it has none, and the page then sends people to the releases on GitHub. */
export function pickCodeRelease(release: ReleaseJson): CodeRelease | null {
  const files: CodeRelease["files"] = {};
  for (const [key, pattern] of Object.entries(PATTERNS) as [FileKey, RegExp][]) {
    const url = release.assets?.find((a) => pattern.test(a.name ?? ""))?.browser_download_url;
    if (url?.startsWith("https://github.com/")) files[key] = url;
  }
  if (!release.tag_name || Object.keys(files).length === 0) return null;
  return { version: release.tag_name.replace(/^v/i, ""), files };
}
