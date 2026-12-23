/**
 * Zo7al Launcher page copy (Arabic + English).
 * Every claim here comes from the launcher's README and release notes (1.5.0) or from
 * real screenshots of the launcher and Zo7al Client. Keep it that way:
 * no invented numbers (downloads, users, ratings).
 * Locales other than "ar" fall back to English.
 */

export const LAUNCHER_VERSION = "1.5.0";
/** Fallback when the latest installer can't be looked up: the releases page. */
export const DOWNLOAD_URL = "https://github.com/iiZo7al/zo7al-launcher/releases/latest";
/** GitHub API for the newest release; the page picks its Windows installer (.exe). */
export const RELEASES_API = "https://api.github.com/repos/iiZo7al/zo7al-launcher/releases/latest";
export const REPO_URL = "https://github.com/iiZo7al/zo7al-launcher";
export const ASSET_BASE = "/assets/launcher";

export type LauncherLocale = "ar" | "en" | "de" | "es" | "fr" | "ja" | "ko" | "pt" | "tr" | "zh";

/** The newest installer, as read from GitHub. */
export type LatestInstaller = { url: string; version: string };

/** Direct link to the 1.5.0 installer (checked Dec 23, 2026). Used when GitHub can't be asked for a newer one. */
export const FALLBACK_INSTALLER: LatestInstaller = {
  url: "https://github.com/iiZo7al/zo7al-launcher/releases/download/v1.5.0/Zo7al-Launcher-Setup-1.5.0.exe",
  version: LAUNCHER_VERSION,
};

type ReleaseJson = { tag_name?: string; assets?: { name?: string; browser_download_url?: string }[] };

/** Picks the Windows setup .exe from a GitHub release (prefers "*-setup.exe"). */
export function pickInstaller(release: ReleaseJson): LatestInstaller | null {
  const assets = (release.assets ?? []).filter((a) => a.name && a.browser_download_url && /\.exe$/i.test(a.name));
  const asset = assets.find((a) => /setup\.exe$/i.test(a.name!)) ?? assets[0];
  if (!asset?.browser_download_url?.startsWith("https://github.com/")) return null;
  return { url: asset.browser_download_url, version: (release.tag_name ?? LAUNCHER_VERSION).replace(/^v/i, "") };
}

export type ShowcaseKey =
  | "home"
  | "discover"
  | "library"
  | "versions"
  | "skins"
  | "editor"
  | "stats"
  | "settings";

export type FeatureIcon =
  | "languages"
  | "zap"
  | "package"
  | "import"
  | "home"
  | "shirt"
  | "users"
  | "activity";

export type ClientCardKey = "hud" | "replay" | "voice" | "friends" | "world" | "title";

export type Copy = {
  meta: { title: string; description: string };
  hero: {
    eyebrow: string;
    title: string;
    tagline: string;
    text: string;
    download: string;
    tour: string;
    version: string;
    requirement: string;
    imageAlt: string;
    videoLabel: string;
    soundOn: string;
    soundOff: string;
  };
  highlights: string[];
  features: { eyebrow: string; title: string; text: string; items: { icon: FeatureIcon; title: string; text: string }[] };
  showcase: {
    eyebrow: string;
    title: string;
    text: string;
    tabs: Record<ShowcaseKey, { label: string; title: string; text: string; alt: string }>;
  };
  client: {
    eyebrow: string;
    title: string;
    text: string;
    modsTitle: string;
    modsText: string;
    categories: string[];
    modsAlt: string;
    cards: Record<ClientCardKey, { title: string; text: string; alt: string }>;
  };
  handoff: { eyebrow: string; title: string; text: string; points: string[]; alt: string };
  install: {
    eyebrow: string;
    title: string;
    steps: { title: string; text: string; download?: boolean }[];
    reqTitle: string;
    reqs: { label: string; value: string }[];
    latestLabel: string;
  };
  faq: { eyebrow: string; title: string; items: { q: string; a: string }[] };
  cta: { title: string; text: string; download: string; github: string };
  disclaimer: string;
};

const ar: Copy = {
  meta: {
    title: "Zo7al Launcher",
    description:
      "لانشر ماينكرافت Java وBedrock بواجهة عربية كاملة، تثبيت بضغطة لـ Fabric وQuilt وForge وNeoForge، مودات وحزم من Modrinth وCurseForge، ومعه Zo7al Client.",
  },
  hero: {
    eyebrow: "لانشر ماينكرافت Java وBedrock",
    title: "Zo7al Launcher",
    tagline: "لانشر ماينكرافت عربي من أول يوم",
    text: "العب Java وBedrock من لانشر واحد: واجهة عربية كاملة من اليمين لليسار، تثبيت بضغطة للودرات والجافا، مودات وحزم بصفحاتها الكاملة، وZo7al Client جاهز داخل اللعبة.",
    download: "حمّل اللانشر",
    tour: "جولة في اللانشر",
    version: "الإصدار",
    requirement: "Windows 10 أو أحدث",
    imageAlt: "الصفحة الرئيسية في Zo7al Launcher وفيها شخصية اللاعب على المكتب",
    videoLabel: "إعلان Zo7al Launcher و Zo7al Client",
    soundOn: "شغّل الصوت",
    soundOff: "اكتم الصوت",
  },
  highlights: ["واجهة عربية كاملة", "Java و Bedrock", "Fabric · Quilt · Forge · NeoForge", "Modrinth و CurseForge", "تثبيت الجافا تلقائي", "أكثر من 80 مود في Zo7al Client"],
  features: {
    eyebrow: "المميزات",
    title: "كل ماينكرافت في مكان واحد",
    text: "صُمم Zo7al Launcher عشان تبدأ تلعب بسرعة، وتلقى كل اللي تحتاجه بدون برامج ثانية.",
    items: [
      { icon: "languages", title: "عربي من اليمين لليسار", text: "واجهة عربية كاملة مصممة للعربي من البداية، ومعها الإنجليزي." },
      { icon: "zap", title: "تثبيت بضغطة", text: "Fabric وQuilt وForge وNeoForge بضغطة وحدة، والجافا يتثبت لك تلقائياً." },
      { icon: "package", title: "مودات وحزم", text: "تصفح المودات والحزم والشيدرات من Modrinth وCurseForge مع صفحاتها الكاملة." },
      { icon: "import", title: "استيراد من اللانشرات الثانية", text: "يلقى نسخك في Modrinth App وPrism وCurseForge وATLauncher وغيرها، وينقلها بمودها وعوالمها." },
      { icon: "home", title: "رئيسية ثلاثية الأبعاد", text: "شخصيتك بسكنك على المكتب، والسما برا النافذة تمشي مع ساعتك." },
      { icon: "shirt", title: "سكنات ورداءات", text: "شخصية ثلاثية الأبعاد تلفها وتتحرك، مكتبة سكنات، بحث عن أي لاعب، والرداءات." },
      { icon: "users", title: "العب مع صديقك", text: "رمز دعوة وتدخلون نفس العالم، بدون فتح منافذ." },
      { icon: "activity", title: "Discord وسجل اللعب", text: "حالة Discord، إحصائيات لعبك، وتحديثات تلقائية للانشر." },
    ],
  },
  showcase: {
    eyebrow: "جولة",
    title: "شوف اللانشر من الداخل",
    text: "صور حقيقية من Zo7al Launcher.",
    tabs: {
      home: { label: "الرئيسية", title: "بيتك داخل اللانشر", text: "الوقت، ساعات لعبك، آخر نسخة لعبتها، وزر التشغيل. كله في صفحة وحدة.", alt: "الصفحة الرئيسية في Zo7al Launcher" },
      discover: { label: "اكتشف", title: "مودات وحزم وشيدرات", text: "ابحث وفلتر حسب الإصدار واللودر، وافتح صفحة كل مود أو حزمة بالكامل قبل التثبيت.", alt: "صفحة اكتشف وفيها حزمة iiZo7al PvP" },
      library: { label: "المكتبة", title: "نسخك كلها مرتبة", text: "أنشئ نسخة جديدة باللودر اللي تبيه، رتبها في مجموعات، واستورد من اللانشرات الثانية.", alt: "صفحة المكتبة ونافذة نسخة جديدة" },
      versions: { label: "الإصدارات", title: "اختر الإصدار وابدأ", text: "اختر الإصدار واللودر والحزمة، وZo7al Client مدمج بدون أي إضافة.", alt: "صفحة الإصدارات في Zo7al Launcher" },
      skins: { label: "السكنات", title: "سكنك بشكل 3D", text: "غيّر سكنك ورداءك، احفظ سكناتك، وابحث عن سكن أي لاعب.", alt: "صفحة السكنات وشخصية ثلاثية الأبعاد" },
      editor: { label: "محرر الصور", title: "عدّل لقطاتك داخل اللانشر", text: "نصوص وملصقات وفلاتر وقص وإطارات ورسم، وتنسخ الصورة جاهزة.", alt: "محرر الصور في Zo7al Launcher" },
      stats: { label: "الإحصائيات", title: "إحصائيات لعبك", text: "ساعات اللعب، عدد الجلسات، أطول جلسة، أكثر نسخ وسيرفرات لعبتها، وآخر 12 شهر.", alt: "نافذة إحصائيات اللعب" },
      settings: { label: "الإعدادات", title: "خلّه على ذوقك", text: "العربي أو الإنجليزي، الوضع الداكن أو الفاتح أو OLED، لون التمييز، ولون الإطار.", alt: "صفحة الإعدادات في Zo7al Launcher" },
    },
  },
  client: {
    eyebrow: "Zo7al Client",
    title: "ماينكرافت بمستوى ثاني",
    text: "كلاينت ينزل مع اللانشر، فيه أكثر من 80 مود جاهز داخل اللعبة، وشاشة بداية جديدة، وأدوات ما تلقاها مع بعض في مكان ثاني.",
    modsTitle: "كل المودات من قائمة وحدة",
    modsText: "شغّل اللي تبيه وطفّ الباقي، وكل مود له إعداداته.",
    categories: ["HUD", "PvP", "Visual", "Utility", "Server"],
    modsAlt: "قائمة مودات Zo7al Client داخل اللعبة",
    cards: {
      hud: { title: "HUD مرتب", text: "FPS والأزرار والإحداثيات واللوحات، كلها في مكانها.", alt: "HUD في Zo7al Client داخل اللعبة" },
      replay: { title: "ريبلاي بخط زمني", text: "سجّل لعبك، تحكم بالكاميرا والوقت، وصدّره فيديو بالجودة اللي تبيها.", alt: "محرر الريبلاي بخط زمني" },
      voice: { title: "فويس شات", text: "اضغط وتكلم أو مفتوح، مع قروبات وتحكم بالصوت.", alt: "إعدادات الفويس شات" },
      friends: { title: "أصدقاء ورسايل", text: "قائمة أصدقاء ومحادثات وطلبات ودعوات من داخل اللعبة.", alt: "قائمة الأصدقاء داخل اللعبة" },
      world: { title: "افتح عالمك لربعك", text: "ادعُ أصدقاءك لعالمك واختر طور اللعب.", alt: "نافذة فتح العالم للأصدقاء" },
      title: { title: "شاشة بداية جديدة", text: "دخول سريع للسيرفرات وأخبار اللانشر من أول شاشة.", alt: "شاشة البداية في Zo7al Client" },
    },
  },
  handoff: {
    eyebrow: "لانشر + كلاينت",
    title: "اضغط تشغيل، والكلاينت جاهز",
    text: "اللانشر يجهّز Zo7al Client للإصدار اللي تختاره، وما تحتاج تضيف شي.",
    points: ["اختر الإصدار", "اختر اللودر والحزمة", "اضغط تشغيل"],
    alt: "صفحة الإصدارات وفيها رسالة Zo7al Client مدمج",
  },
  install: {
    eyebrow: "التثبيت",
    title: "ثلاث خطوات وتلعب",
    steps: [
      { title: "حمّل وثبّت", text: "اضغط تحميل، وبعد ما ينزل الملف شغّله وثبّت اللانشر.", download: true },
      { title: "سجّل دخولك", text: "بحساب Microsoft اللي عليه ماينكرافت، أو العب بوضع Offline." },
      { title: "اختر واضغط تشغيل", text: "اختر الإصدار، والجافا واللودر يتثبتون لك تلقائياً." },
    ],
    reqTitle: "المتطلبات",
    reqs: [
      { label: "النظام", value: "Windows 10 أو أحدث" },
      { label: "اللعبة", value: "Minecraft Java أو Bedrock" },
      { label: "الجافا", value: "يتثبت تلقائياً" },
    ],
    latestLabel: "آخر إصدار",
  },
  faq: {
    eyebrow: "أسئلة شائعة",
    title: "عندك سؤال؟",
    items: [
      { q: "هل أحتاج أثبت الجافا؟", a: "لا، اللانشر يثبت نسخة الجافا المناسبة لكل إصدار تلقائياً." },
      { q: "أي لودرات يدعم؟", a: "Fabric وQuilt وForge وNeoForge، وتثبيت كل واحد بضغطة." },
      { q: "أقدر أنقل نسخي من لانشر ثاني؟", a: "إيه، يدوّر بنفسه في Modrinth App وPrism وCurseForge وATLauncher وغيرها، وينسخ نسخك بمودها وعوالمها." },
      { q: "كيف ألعب مع صديقي؟", a: "برمز دعوة من اللانشر، وتدخلون نفس العالم بدون فتح منافذ." },
      { q: "هل يشتغل على Mac أو Linux؟", a: "حالياً يشتغل على Windows 10 أو أحدث فقط." },
      { q: "هل هو منتج رسمي من ماينكرافت؟", a: "لا، Zo7al Launcher مشروع مستقل وما له علاقة بـ Mojang أو Microsoft." },
    ],
  },
  cta: {
    title: "جاهز تلعب؟",
    text: "حمّل Zo7al Launcher وابدأ في دقايق.",
    download: "حمّل اللانشر",
    github: "الكود على GitHub",
  },
  disclaimer: "ليس منتجاً رسمياً من Minecraft. غير معتمد من Mojang أو Microsoft وغير مرتبط بهما.",
};

const en: Copy = {
  meta: {
    title: "Zo7al Launcher",
    description:
      "A Minecraft Java and Bedrock launcher with a full Arabic interface, one-click Fabric, Quilt, Forge and NeoForge, Modrinth and CurseForge mods, and Zo7al Client built in.",
  },
  hero: {
    eyebrow: "Minecraft Java & Bedrock launcher",
    title: "Zo7al Launcher",
    tagline: "The Minecraft launcher made for Arabic players",
    text: "Play Java and Bedrock from one launcher. A full right-to-left Arabic interface, and English too. One-click loaders and Java, mods and modpacks with their full pages, and Zo7al Client ready in game.",
    download: "Download the launcher",
    tour: "Take the tour",
    version: "Version",
    requirement: "Windows 10 or newer",
    imageAlt: "Zo7al Launcher home screen with the player's character at a desk",
    videoLabel: "Zo7al Launcher and Zo7al Client trailer",
    soundOn: "Turn sound on",
    soundOff: "Mute",
  },
  highlights: ["Full Arabic interface", "Java & Bedrock", "Fabric · Quilt · Forge · NeoForge", "Modrinth & CurseForge", "Java installed for you", "80+ mods in Zo7al Client"],
  features: {
    eyebrow: "Features",
    title: "All of Minecraft in one place",
    text: "Zo7al Launcher is built to get you playing fast, with everything you need and no extra apps.",
    items: [
      { icon: "languages", title: "Arabic, right to left", text: "A full Arabic interface designed for it from day one, with English too." },
      { icon: "zap", title: "One-click installs", text: "Fabric, Quilt, Forge and NeoForge in one click, with Java installed for you." },
      { icon: "package", title: "Mods and modpacks", text: "Browse mods, modpacks and shaders from Modrinth and CurseForge, with their full pages." },
      { icon: "import", title: "Import from other launchers", text: "Finds your instances in Modrinth App, Prism, CurseForge, ATLauncher and more, and copies their mods and worlds." },
      { icon: "home", title: "A 3D home scene", text: "Your character in your own skin at a desk, and the sky outside follows your clock." },
      { icon: "shirt", title: "Skins and capes", text: "A 3D character you can turn, a skin library, player lookup and capes." },
      { icon: "users", title: "Play with a friend", text: "Share an invite code and join the same world, no port forwarding." },
      { icon: "activity", title: "Discord and play history", text: "Discord status, your play stats and automatic launcher updates." },
    ],
  },
  showcase: {
    eyebrow: "Tour",
    title: "Inside the launcher",
    text: "Real screenshots from Zo7al Launcher.",
    tabs: {
      home: { label: "Home", title: "A home that lives with you", text: "The time, your hours played, your last instance and the Play button, all on one screen.", alt: "Zo7al Launcher home screen" },
      discover: { label: "Discover", title: "Mods, modpacks and shaders", text: "Search, filter by version and loader, and open each project's full page before you install.", alt: "Discover page showing the iiZo7al PvP modpack" },
      library: { label: "Library", title: "Every instance, organised", text: "Create an instance with the loader you want, sort them into groups and import from other launchers.", alt: "Library page with the new instance dialog" },
      versions: { label: "Versions", title: "Pick a version and go", text: "Choose the version, loader and modpack. Zo7al Client is built in, nothing to add.", alt: "Zo7al Launcher versions page" },
      skins: { label: "Skins", title: "Your skin in 3D", text: "Change your skin and cape, keep your skins and look up any player's skin.", alt: "Skins page with a 3D character" },
      editor: { label: "Image editor", title: "Edit your screenshots in the launcher", text: "Text, stickers, filters, crop, frames and drawing, then copy the finished image.", alt: "Zo7al Launcher image editor" },
      stats: { label: "Stats", title: "Your play stats", text: "Hours played, sessions, longest session, most played instances and servers, and the last 12 months.", alt: "Play stats window" },
      settings: { label: "Settings", title: "Make it yours", text: "Arabic or English, dark, light or OLED theme, accent colour and frame colour.", alt: "Zo7al Launcher settings" },
    },
  },
  client: {
    eyebrow: "Zo7al Client",
    title: "Minecraft on another level",
    text: "A client that comes with the launcher: 80+ mods built right in, a new title screen and tools you won't find together anywhere else.",
    modsTitle: "Every mod in one menu",
    modsText: "Switch on what you want, leave the rest off, and tune each mod's settings.",
    categories: ["HUD", "PvP", "Visual", "Utility", "Server"],
    modsAlt: "Zo7al Client mod menu in game",
    cards: {
      hud: { title: "A clean HUD", text: "FPS, keystrokes, coordinates and boards, each in its place.", alt: "Zo7al Client HUD in game" },
      replay: { title: "Replays with a timeline", text: "Record your game, control the camera and time, and export a video at the quality you want.", alt: "Replay editor with a timeline" },
      voice: { title: "Voice chat", text: "Push to talk or open mic, with groups and volume control.", alt: "Voice chat settings" },
      friends: { title: "Friends and messages", text: "Friends, chats, requests and invites without leaving the game.", alt: "Friends list in game" },
      world: { title: "Open your world to friends", text: "Invite friends into your world and pick the game mode.", alt: "Open to friends window" },
      title: { title: "A new title screen", text: "Quick join for servers and launcher news from the first screen.", alt: "Zo7al Client title screen" },
    },
  },
  handoff: {
    eyebrow: "Launcher + client",
    title: "Hit Play, and the client is ready",
    text: "The launcher sets up Zo7al Client for the version you pick. There's nothing to add.",
    points: ["Pick a version", "Pick a loader and modpack", "Hit Play"],
    alt: "Versions page showing that Zo7al Client is built in",
  },
  install: {
    eyebrow: "Install",
    title: "Three steps and you're in",
    steps: [
      { title: "Download and install", text: "Hit Download, then run the file once it's done to install the launcher.", download: true },
      { title: "Sign in", text: "With the Microsoft account that owns Minecraft, or play in offline mode." },
      { title: "Pick and play", text: "Choose a version. Java and the loader are installed for you." },
    ],
    reqTitle: "Requirements",
    reqs: [
      { label: "System", value: "Windows 10 or newer" },
      { label: "Game", value: "Minecraft Java or Bedrock" },
      { label: "Java", value: "Installed for you" },
    ],
    latestLabel: "Latest release",
  },
  faq: {
    eyebrow: "FAQ",
    title: "Questions?",
    items: [
      { q: "Do I need to install Java?", a: "No. The launcher installs the right Java for each version for you." },
      { q: "Which loaders does it support?", a: "Fabric, Quilt, Forge and NeoForge, each in one click." },
      { q: "Can I bring my instances from another launcher?", a: "Yes. It searches Modrinth App, Prism, CurseForge, ATLauncher and more, and copies your instances with their mods and worlds." },
      { q: "How do I play with a friend?", a: "Share an invite code from the launcher and join the same world, without opening ports." },
      { q: "Does it run on Mac or Linux?", a: "Right now it runs on Windows 10 or newer only." },
      { q: "Is this an official Minecraft product?", a: "No. Zo7al Launcher is an independent project, not associated with Mojang or Microsoft." },
    ],
  },
  cta: {
    title: "Ready to play?",
    text: "Download Zo7al Launcher and start in minutes.",
    download: "Download the launcher",
    github: "Source on GitHub",
  },
  disclaimer: "Not an official Minecraft product. Not approved by or associated with Mojang or Microsoft.",
};

import { EXTRA_LAUNCHER_CONTENT } from "./content-locales";
import { WHATS_NEW, type WhatsNew } from "./whats-new";

const CONTENT: Record<LauncherLocale, Copy> = { ar, en, ...EXTRA_LAUNCHER_CONTENT };

export function toLauncherLocale(locale: string): LauncherLocale {
  return locale in CONTENT ? (locale as LauncherLocale) : "en";
}

/** Page copy with the current release's section, and its questions first in the FAQ. */
export function getLauncherContent(locale: string): Copy & { whatsNew: WhatsNew } {
  const key = toLauncherLocale(locale);
  const copy = CONTENT[key], whatsNew = WHATS_NEW[key];
  return { ...copy, whatsNew, faq: { ...copy.faq, items: [...whatsNew.faq, ...copy.faq.items] } };
}

export const SHOWCASE_ORDER: ShowcaseKey[] = ["home", "discover", "library", "versions", "skins", "editor", "stats", "settings"];

export const SHOWCASE_IMAGES: Record<ShowcaseKey, string> = {
  home: "home-client.webp",
  discover: "discover.webp",
  library: "new-instance.webp",
  versions: "versions.webp",
  skins: "skins.webp",
  editor: "editor.webp",
  stats: "stats.webp",
  settings: "settings.webp",
};

const EN_HERO_VIDEO = { src: "ad-both-en.mp4", poster: "ad-both-en-poster.webp" };

export const HERO_VIDEO: Record<LauncherLocale, { src: string; poster: string }> = {
  ar: { src: "ad-both-ar.mp4", poster: "ad-both-ar-poster.webp" },
  en: EN_HERO_VIDEO,
  de: EN_HERO_VIDEO,
  es: EN_HERO_VIDEO,
  fr: EN_HERO_VIDEO,
  ja: EN_HERO_VIDEO,
  ko: EN_HERO_VIDEO,
  pt: EN_HERO_VIDEO,
  tr: EN_HERO_VIDEO,
  zh: EN_HERO_VIDEO,
};

export const CLIENT_IMAGES: Record<ClientCardKey, string> = {
  hud: "client-hud.webp",
  replay: "client-replay.webp",
  voice: "client-voice.webp",
  friends: "client-friends.webp",
  world: "client-myworld.webp",
  title: "client-title.webp",
};
