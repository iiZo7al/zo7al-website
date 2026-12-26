// Central, non-fabricated configuration for the ZO7AL site.
// Every URL here was verified against the creator's real public profiles.
// If a value is unknown, it is left undefined rather than invented —
// see the fallback UI in each section instead of guessing.

export const SITE = {
  name: "Zo7al Projects",
  handle: "@iiZo7al",
  tagline: "Gaming creator. Minecraft builder. Fortnite creator.",
  description:
    "Zo7al is a gaming creator building Minecraft networks, modpacks, Fortnite Creative maps and experimental gaming projects.",
  year: 2026,
} as const;

export const NAV_LINKS = [
  { key: "home", label: "Home", href: "/", icon: "home" },
  { key: "solar", label: "Solar", href: "/solar", icon: "trophy" },
  { key: "launcher", label: "Launcher", href: "/launcher", icon: "box" },
  { key: "code", label: "Code", href: "/code", icon: "box" },
  { key: "minecraft", label: "Minecraft", href: "/minecraft", icon: "cube" },
  { key: "modpacks", label: "Modpacks", href: "/modpacks", icon: "package" },
  { key: "fortnite", label: "Fortnite", href: "/fortnite", icon: "map" },
  { key: "socials", label: "Socials", href: "/socials", icon: "share-2" },
  { key: "support", label: "Support", href: "/support", icon: "headset" },
] as const;

export const STORE_LINK = "https://zo7al.tebex.io/";
export const DISCORD_LINK = "https://discord.gg/nxScVYrSXq";

export const SOCIALS = [
  { id: "github", label: "GitHub", handle: "iiZo7al", url: "https://github.com/iiZo7al", description: "Code and projects from Zo7al.", color: "#FFFFFF" },
  {
    id: "youtube",
    label: "YouTube",
    handle: "@iiZo7al",
    url: "https://www.youtube.com/@iiZo7al",
    description: "Fortnite, Minecraft and more — gaming challenges and laughs with friends.",
    color: "#FF3B30",
  },
  {
    id: "discord",
    label: "Discord",
    handle: "Zo7al Network",
    url: "https://discord.gg/nxScVYrSXq",
    description: "Join the community to chat about games and share your best moments.",
    color: "#8B5CF6",
  },
  {
    id: "tiktok",
    label: "TikTok",
    handle: "@iizo7al",
    url: "https://www.tiktok.com/@iizo7al",
    description: "Quick gaming clips, funny moments and highlights from my videos.",
    color: "#19D9FF",
  },
  {
    id: "instagram",
    label: "Instagram",
    handle: "@iiZo7al",
    url: "https://www.instagram.com/iiZo7al",
    description: "Gaming moments, behind the scenes and updates from my content journey.",
    color: "#FF7A00",
  },
  {
    id: "x",
    label: "X",
    handle: "@iiZo7al",
    url: "https://x.com/iiZo7al",
    description: "New videos, gaming thoughts and conversations with you.",
    color: "#FFFFFF",
  },
  {
    id: "twitch",
    label: "Twitch",
    handle: "iiZo7al",
    url: "https://www.twitch.tv/iiZo7al",
    description: "Find me on Twitch for gaming and community chat.",
    color: "#8B5CF6",
  },
  { id: "snapchat", label: "Snapchat", handle: "iiZo7al", url: "https://www.snapchat.com/add/iiZo7al", description: "Daily moments and behind the scenes.", color: "#FFFC00" },
  { id: "threads", label: "Threads", handle: "@iizo7al", url: "https://www.threads.com/@iizo7al", description: "Quick thoughts and conversations with the community.", color: "#FFFFFF" },
  {
    id: "modrinth",
    label: "Modrinth",
    handle: "iiZo7al",
    url: "https://modrinth.com/user/iiZo7al",
    description: "Modpacks and the network server listing, open source friendly.",
    color: "#19D9FF",
  },
  {
    id: "curseforge",
    label: "CurseForge",
    handle: "iiZo7al",
    url: "https://www.curseforge.com/members/iizo7al/projects",
    description: "Mirror listings for every modpack release.",
    color: "#FF7A00",
  },
  {
    id: "fortnite",
    label: "Fortnite",
    handle: "@zo7al",
    url: "https://www.fortnite.com/@zo7al",
    description: "Every island code, all in one creator page.",
    color: "#8B5CF6",
  },
] as const;

