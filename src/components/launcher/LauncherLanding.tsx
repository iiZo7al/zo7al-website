"use client";

import Image from "next/image";
import { motion, useMotionValue, useReducedMotion, useSpring, useTransform } from "framer-motion";
import { createContext, useContext, useEffect, useRef, useState, useSyncExternalStore, type ReactNode } from "react";
import { useTranslations } from "next-intl";
import { siAndroid, siApple, siLinux } from "simple-icons";
import {
  Activity,
  ArrowDown,
  Blocks,
  Boxes,
  FolderInput,
  Gauge,
  History,
  Cog,
  Coffee,
  Download,
  House,
  Import,
  Languages,
  MessageCircle,
  Package,
  Palette,
  Puzzle,
  Shirt,
  Sparkles,
  UserPlus,
  Users,
  Volume2,
  VolumeX,
  Zap,
} from "lucide-react";
import Reveal from "@/components/ui/Reveal";
import MagneticButton from "@/components/cursor/MagneticButton";
import FaqAccordion from "@/components/faq/FaqAccordion";
import {
  ASSET_BASE,
  CLIENT_IMAGES,
  HERO_VIDEO,
  REPO_URL,
  SHOWCASE_IMAGES,
  SHOWCASE_ORDER,
  getLauncherContent,
  type ClientCardKey,
  type FeatureIcon,
  type LauncherLocale,
  type ShowcaseKey,
} from "./content";
import { LATEST_NOTES_VERSION, type ReleaseIcon } from "./platforms";
import { FALLBACK_RELEASE, PLATFORMS, PLATFORM_FILES, detectPlatform, type LauncherRelease, type Platform } from "./releases";
import type { WhatsNewIcon } from "./whats-new";
import "./launcher.css";

const EASE = [0.16, 1, 0.3, 1] as const;
const asset = (name: string) => `${ASSET_BASE}/${name}`;

const FEATURE_ICONS: Record<FeatureIcon, typeof Zap> = {
  languages: Languages,
  zap: Zap,
  package: Package,
  import: Import,
  home: House,
  shirt: Shirt,
  users: Users,
  activity: Activity,
};

const WHATS_NEW_ICONS: Record<WhatsNewIcon, typeof Zap> = {
  addons: Puzzle,
  rust: Cog,
  modpacks: Boxes,
  import: Import,
  discord: MessageCircle,
  look: Palette,
};

const RELEASE_ICONS: Record<ReleaseIcon, typeof Zap> = {
  store: Sparkles,
  friends: UserPlus,
  versions: History,
  move: FolderInput,
  memory: Coffee,
  optifine: Gauge,
};

const CLIENT_ORDER: ClientCardKey[] = ["hud", "replay", "voice", "friends", "world", "title"];

function GithubMark({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" className={className} fill="currentColor">
      <path d="M12 .5C5.65.5.5 5.65.5 12a11.5 11.5 0 0 0 7.86 10.92c.58.1.79-.25.79-.56v-2.17c-3.2.7-3.87-1.36-3.87-1.36-.52-1.33-1.28-1.68-1.28-1.68-1.05-.71.08-.7.08-.7 1.16.08 1.77 1.19 1.77 1.19 1.03 1.77 2.7 1.26 3.36.96.1-.75.4-1.26.73-1.55-2.55-.29-5.24-1.28-5.24-5.68 0-1.26.45-2.28 1.19-3.09-.12-.29-.52-1.46.11-3.05 0 0 .97-.31 3.17 1.18a11 11 0 0 1 5.77 0c2.2-1.49 3.17-1.18 3.17-1.18.63 1.59.23 2.76.11 3.05.74.81 1.19 1.83 1.19 3.09 0 4.41-2.7 5.38-5.26 5.67.41.36.78 1.06.78 2.14v3.17c0 .31.21.67.8.56A11.5 11.5 0 0 0 23.5 12C23.5 5.65 18.35.5 12 .5Z" />
    </svg>
  );
}

const WINDOWS_LOGO = "M0 0h11.4v11.4H0zM12.6 0H24v11.4H12.6zM0 12.6h11.4V24H0zM12.6 12.6H24V24H12.6z";

const PLATFORM_LOGOS: Record<Platform, string> = {
  windows: WINDOWS_LOGO,
  android: siAndroid.path,
  ios: siApple.path,
  mac: siApple.path,
  linux: siLinux.path,
};

function PlatformLogo({ platform, className }: { platform: Platform; className?: string }) {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" className={className} fill="currentColor">
      <path d={PLATFORM_LOGOS[platform]} />
    </svg>
  );
}

type Devices = {
  release: LauncherRelease;
  copy: ReturnType<typeof getLauncherContent>["devices"];
  /** The visitor's own device. Null when the launcher has no file for it. */
  detected: Platform | null;
  /** The device shown in the install section. */
  selected: Platform;
  select: (platform: Platform) => void;
};

const DevicesContext = createContext<Devices | null>(null);

function useDevices() {
  const devices = useContext(DevicesContext);
  if (!devices) throw new Error("useDevices needs DevicesContext");
  return devices;
}

const noChanges = () => () => undefined;

/** Download for the visitor's device, with its logo. Unknown devices are sent to the list of all files. */
function DownloadButton({ label }: { label: string }) {
  const { release, copy, detected } = useDevices();
  const url = detected && release.files[PLATFORM_FILES[detected][0]];
  return (
    <MagneticButton>
      <a
        href={url || "#install"}
        data-cursor="button"
        className="zl-download inline-flex items-center gap-2.5 rounded-full px-8 py-4 text-base font-semibold"
      >
        {detected ? <PlatformLogo platform={detected} className="h-5 w-5 shrink-0" /> : <Download className="h-[18px] w-[18px]" strokeWidth={2.4} aria-hidden="true" />}
        {detected ? copy.download[detected] : label}
      </a>
    </MagneticButton>
  );
}

/** What the main button does not cover: the device's second file (Intel Mac, deb), and every other device. */
function OtherDevices({ center }: { center?: boolean }) {
  const { release, copy, detected, select } = useDevices();
  const second = detected && PLATFORM_FILES[detected][1];
  const secondUrl = second && release.files[second];
  return (
    <div className={`mt-5 flex flex-wrap items-center gap-x-5 gap-y-3 text-sm text-[var(--text-muted)] ${center ? "justify-center" : ""}`}>
      {detected && second && secondUrl && (
        <span className="inline-flex flex-wrap items-center gap-2">
          {copy.files[PLATFORM_FILES[detected][0]]}
          <span aria-hidden="true">·</span>
          <a href={secondUrl} data-cursor="button" className="font-semibold text-[var(--text)] underline underline-offset-4">
            {copy.files[second]}
          </a>
        </span>
      )}
      <span className="inline-flex items-center gap-1">
        <span className="me-2">{copy.otherDevices}</span>
        {PLATFORMS.filter((p) => p !== detected).map((p) => (
          <a
            key={p}
            href="#install"
            onClick={() => select(p)}
            data-cursor="button"
            aria-label={copy.download[p]}
            title={copy.names[p]}
            className="zl-device-link inline-flex h-11 min-w-11 items-center justify-center gap-1 rounded-full px-3"
          >
            <PlatformLogo platform={p} className="h-[18px] w-[18px]" />
            {p === "ios" && <span className="text-xs font-semibold" dir="ltr">iOS</span>}
            {p === "mac" && <span className="text-xs font-semibold" dir="ltr">Mac</span>}
          </a>
        ))}
      </span>
    </div>
  );
}

function GhostLink({ href, children, external }: { href: string; children: ReactNode; external?: boolean }) {
  return (
    <a
      href={href}
      {...(external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
      data-cursor="button"
      className="inline-flex items-center gap-2 rounded-full border px-6 py-3.5 text-sm font-semibold transition-colors hover:bg-white/[0.06]"
      style={{ borderColor: "var(--border-strong)" }}
    >
      {children}
    </a>
  );
}

/** Dark window frame around a screenshot, with a soft accent glow behind it. */
function AppFrame({
  src,
  alt,
  width,
  height,
  priority,
  glow = "var(--accent)",
  className = "",
}: {
  src: string;
  alt: string;
  width: number;
  height: number;
  priority?: boolean;
  glow?: string;
  className?: string;
}) {
  return (
    <div className={`relative ${className}`}>
      <div
        className="pointer-events-none absolute -inset-6 rounded-[40px] opacity-40 blur-3xl"
        style={{ background: `radial-gradient(60% 60% at 50% 50%, ${glow}, transparent 70%)` }}
        aria-hidden="true"
      />
      <div className="zl-frame relative overflow-hidden rounded-[18px] sm:rounded-[22px]">
        <Image src={src} alt={alt} width={width} height={height} priority={priority} sizes="(max-width: 1024px) 100vw, 720px" className="block h-auto w-full" />
      </div>
    </div>
  );
}

/** The launcher + client trailer: plays muted on a loop, with a button to turn sound on. */
function HeroVideo({ locale, c }: { locale: LauncherLocale; c: ReturnType<typeof getLauncherContent> }) {
  const ref = useRef<HTMLVideoElement>(null);
  const [muted, setMuted] = useState(true);
  const video = HERO_VIDEO[locale];
  const toggle = () => {
    const v = ref.current;
    if (!v) return;
    const next = !muted;
    v.muted = next;
    setMuted(next);
    if (!next) v.play().catch(() => undefined);
  };
  return (
    <div className="relative">
      <div
        className="pointer-events-none absolute -inset-6 rounded-[40px] opacity-40 blur-3xl"
        style={{ background: "radial-gradient(60% 60% at 50% 50%, var(--accent), transparent 70%)" }}
        aria-hidden="true"
      />
      <div className="zl-frame relative overflow-hidden rounded-[18px] sm:rounded-[22px]">
        <video
          key={video.src}
          ref={ref}
          className="block aspect-video h-auto w-full bg-black"
          src={asset(video.src)}
          poster={asset(video.poster)}
          autoPlay
          muted
          loop
          playsInline
          preload="metadata"
          aria-label={c.hero.videoLabel}
          width={1280}
          height={720}
        />
        <button
          type="button"
          onClick={toggle}
          data-cursor="button"
          aria-label={muted ? c.hero.soundOn : c.hero.soundOff}
          aria-pressed={!muted}
          title={muted ? c.hero.soundOn : c.hero.soundOff}
          className="zl-mute absolute bottom-2 left-2 inline-flex h-10 w-10 items-center justify-center sm:bottom-3 sm:left-3"
        >
          {muted ? <VolumeX className="h-5 w-5" aria-hidden="true" /> : <Volume2 className="h-5 w-5" aria-hidden="true" />}
        </button>
      </div>
    </div>
  );
}

function SectionShell({ id, children, bordered = true }: { id?: string; children: ReactNode; bordered?: boolean }) {
  return (
    <section
      id={id}
      className={`relative scroll-mt-24 py-24 sm:py-32 ${bordered ? "border-t" : ""}`}
      style={bordered ? { borderColor: "var(--border)" } : undefined}
    >
      <div className="mx-auto max-w-[1180px] px-6">{children}</div>
    </section>
  );
}

function Heading({ eyebrow, title, text, center }: { eyebrow: string; title: string; text?: string; center?: boolean }) {
  return (
    <Reveal className={center ? "mx-auto max-w-2xl text-center" : "max-w-2xl"}>
      <p className="text-label mb-4" style={{ color: "var(--accent)" }}>
        {eyebrow}
      </p>
      <h2 className="text-display text-4xl sm:text-5xl md:text-6xl">{title}</h2>
      {text && <p className="mt-5 text-lg leading-relaxed text-[var(--text-muted)]">{text}</p>}
    </Reveal>
  );
}

/* ------------------------------------------------------------------ */

function Hero({ c, locale, version }: { c: ReturnType<typeof getLauncherContent>; locale: LauncherLocale; version: string }) {
  const reduced = useReducedMotion();
  const { detected } = useDevices();
  const mx = useMotionValue(0);
  const my = useMotionValue(0);
  const rotateY = useSpring(useTransform(mx, [-0.5, 0.5], [-7, 7]), { stiffness: 120, damping: 18 });
  const rotateX = useSpring(useTransform(my, [-0.5, 0.5], [6, -6]), { stiffness: 120, damping: 18 });

  const onMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (reduced) return;
    const r = e.currentTarget.getBoundingClientRect();
    mx.set((e.clientX - r.left) / r.width - 0.5);
    my.set((e.clientY - r.top) / r.height - 0.5);
  };
  const onLeave = () => {
    mx.set(0);
    my.set(0);
  };

  return (
    <section className="relative overflow-hidden pt-[calc(var(--nav-height,84px)+56px)] pb-20 sm:pb-28">
      <div className="pointer-events-none absolute inset-0" aria-hidden="true">
        <div className="zl-stars absolute inset-0" />
        <div className="absolute left-1/2 top-[-120px] h-[560px] w-[980px] -translate-x-1/2 rounded-full opacity-30 blur-[110px]" style={{ background: "var(--glow, rgba(255,122,0,.35))" }} />
        <div className="absolute bottom-[-160px] right-[-120px] h-[420px] w-[420px] rounded-full opacity-15 blur-[100px]" style={{ background: "var(--accent)" }} />
        <div className="zl-orbit absolute left-1/2 top-[38%] h-[880px] w-[880px] -translate-x-1/2 -translate-y-1/2 rounded-full" />
      </div>

      <div className="relative mx-auto grid max-w-[1180px] items-center gap-14 px-6 lg:grid-cols-[1fr_1.15fr]">
        <div>
          <motion.div
            initial={{ opacity: 0, y: 14, scale: 0.9 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            transition={{ duration: 0.7, ease: EASE }}
            className="flex items-center gap-4"
          >
            <span className="zl-icon relative inline-flex">
              <Image src={asset("zo7al-launcher-icon.png")} alt="" width={72} height={72} priority className="h-16 w-16 sm:h-[72px] sm:w-[72px]" />
            </span>
          </motion.div>

          <motion.a
            href="#new"
            data-cursor="button"
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.04, ease: EASE }}
            className="zl-chip mt-6 inline-flex items-center gap-2.5 rounded-full py-1.5 pe-4 ps-1.5 text-sm font-semibold"
          >
            <span className="zl-new-tag rounded-full px-2.5 py-1 text-xs font-bold" dir="ltr">{LATEST_NOTES_VERSION}</span>
            {c.devices.release.pill}
            <ArrowDown className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
          </motion.a>

          <motion.h1
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.75, delay: 0.08, ease: EASE }}
            className="text-display mt-7 text-5xl sm:text-6xl md:text-7xl"
          >
            Zo7al <span className="zl-gradient-text">Launcher</span>
          </motion.h1>

          <motion.p
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.75, delay: 0.14, ease: EASE }}
            className="mt-5 text-xl font-semibold sm:text-2xl"
          >
            {c.hero.tagline}
          </motion.p>

          <motion.p
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.75, delay: 0.2, ease: EASE }}
            className="mt-5 max-w-xl text-lg leading-relaxed text-[var(--text-muted)]"
          >
            {c.hero.text}
          </motion.p>

          <motion.div
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.75, delay: 0.28, ease: EASE }}
            className="mt-9 flex flex-wrap items-center gap-3"
          >
            <DownloadButton label={c.hero.download} />
            <GhostLink href="#tour">
              {c.hero.tour}
              <ArrowDown className="h-4 w-4" aria-hidden="true" />
            </GhostLink>
          </motion.div>
          <OtherDevices />

          <motion.ul
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.8, delay: 0.4 }}
            className="mt-7 flex flex-wrap items-center gap-x-5 gap-y-2 text-sm text-[var(--text-muted)]"
          >
            <li className="inline-flex items-center gap-2">
              <span className="h-1.5 w-1.5 rounded-full" style={{ background: "var(--green, #2be37b)" }} aria-hidden="true" />
              {c.hero.version} <span dir="ltr" className="font-semibold text-[var(--text)]">{version}</span>
            </li>
            {detected && <li>{c.devices.requirement[detected]}</li>}
            <li>
              <a href={REPO_URL} target="_blank" rel="noopener noreferrer" data-cursor="button" className="inline-flex items-center gap-1.5 hover:text-[var(--text)]">
                <GithubMark className="h-4 w-4" />
                GitHub
              </a>
            </li>
          </motion.ul>
        </div>

        <motion.div
          initial={{ opacity: 0, y: 40, scale: 0.96 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          transition={{ duration: 1, delay: 0.2, ease: EASE }}
          onMouseMove={onMove}
          onMouseLeave={onLeave}
          style={{ perspective: 1400 }}
        >
          <motion.div style={reduced ? undefined : { rotateX, rotateY, transformStyle: "preserve-3d" }} className="zl-float">
            <HeroVideo locale={locale} c={c} />
          </motion.div>
        </motion.div>
      </div>

    </section>
  );
}

/** What 2.0.0 added: the new devices, then what came with 1.6.0 to 1.6.3. */
function ReleaseSection({ c }: { c: ReturnType<typeof getLauncherContent> }) {
  const { select } = useDevices();
  const n = c.devices.release;
  const groups: { platforms: Platform[]; text: string }[] = [
    { platforms: ["android", "ios"], text: n.phones },
    { platforms: ["linux", "mac"], text: n.computers },
  ];
  return (
    <SectionShell id="new">
      <Heading eyebrow={n.eyebrow} title={n.title} text={n.text} />
      <div className="mt-14 grid gap-4 lg:grid-cols-2">
        {groups.map((g, i) => (
          <Reveal key={g.platforms[0]} delay={i * 0.07}>
            <article className="zl-card zl-card-accent flex h-full flex-col rounded-3xl p-6 sm:p-10">
              <h3 className="flex flex-wrap items-center gap-x-6 gap-y-4 text-2xl font-semibold sm:text-3xl">
                {g.platforms.map((p) => (
                  <span key={p} className="inline-flex items-center gap-3">
                    <PlatformLogo platform={p} className="h-8 w-8 shrink-0" />
                    {c.devices.names[p]}
                  </span>
                ))}
              </h3>
              <p className="mt-5 mb-8 text-lg leading-relaxed text-[var(--text-muted)]">{g.text}</p>
              <div className="mt-auto flex flex-wrap gap-3">
                {g.platforms.map((p) => (
                  <a
                    key={p}
                    href="#install"
                    onClick={() => select(p)}
                    data-cursor="button"
                    className="inline-flex items-center gap-2 rounded-full border px-5 py-3 text-sm font-semibold transition-colors hover:bg-white/[0.06]"
                    style={{ borderColor: "var(--border-strong)" }}
                  >
                    {c.devices.download[p]}
                  </a>
                ))}
              </div>
            </article>
          </Reveal>
        ))}
      </div>
      <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {n.cards.map((card, i) => {
          const Icon = RELEASE_ICONS[card.icon];
          return (
            <Reveal key={card.icon} delay={(i % 3) * 0.06}>
              <article className="zl-card card-glow h-full rounded-3xl p-6">
                <span className="zl-icon-badge inline-flex h-11 w-11 items-center justify-center rounded-2xl">
                  <Icon className="h-5 w-5" aria-hidden="true" />
                </span>
                <h3 className="mt-5 text-lg font-semibold">{card.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-[var(--text-muted)]">{card.text}</p>
              </article>
            </Reveal>
          );
        })}
      </div>
      <p className="mt-6 max-w-3xl text-sm leading-relaxed text-[var(--text-muted)]">{n.note}</p>
    </SectionShell>
  );
}

/** Bedrock support and what came with it. */
function BedrockSection({ c }: { c: ReturnType<typeof getLauncherContent> }) {
  const n = c.whatsNew;
  return (
    <SectionShell id="bedrock">
      <Heading eyebrow="Minecraft Bedrock" title={n.title} text={n.text} />
      <Reveal className="mt-14">
        <article className="zl-card zl-card-accent rounded-3xl p-6 sm:p-10">
          <div className="grid gap-10 lg:grid-cols-[1fr_1.5fr]">
            <div>
              <span className="zl-icon-badge inline-flex h-14 w-14 items-center justify-center rounded-2xl">
                <Blocks className="h-7 w-7" aria-hidden="true" />
              </span>
              <h3 className="mt-6 text-2xl font-semibold sm:text-3xl">{n.bedrock.title}</h3>
              <p className="mt-4 text-lg leading-relaxed text-[var(--text-muted)]">{n.bedrock.text}</p>
            </div>
            <dl className="grid content-center gap-x-8 gap-y-6 sm:grid-cols-2">
              {n.bedrock.groups.map((g) => (
                <div key={g.title} className="border-t pt-4" style={{ borderColor: "var(--border-strong)" }}>
                  <dt className="font-semibold">{g.title}</dt>
                  <dd className="mt-1.5 text-sm leading-relaxed text-[var(--text-muted)]">{g.text}</dd>
                </div>
              ))}
            </dl>
          </div>
        </article>
      </Reveal>
      <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {n.cards.map((card, i) => {
          const Icon = WHATS_NEW_ICONS[card.icon];
          return (
            <Reveal key={card.icon} delay={(i % 3) * 0.06}>
              <article className="zl-card card-glow h-full rounded-3xl p-6">
                <span className="zl-icon-badge inline-flex h-11 w-11 items-center justify-center rounded-2xl">
                  <Icon className="h-5 w-5" aria-hidden="true" />
                </span>
                <h3 className="mt-5 text-lg font-semibold">{card.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-[var(--text-muted)]">{card.text}</p>
              </article>
            </Reveal>
          );
        })}
      </div>
      <p className="mt-6 max-w-3xl text-sm leading-relaxed text-[var(--text-muted)]">
        {c.devices.bedrockWindowsOnly} {n.note}
      </p>
    </SectionShell>
  );
}

function Features({ c }: { c: ReturnType<typeof getLauncherContent> }) {
  return (
    <SectionShell id="features">
      <Heading eyebrow={c.features.eyebrow} title={c.features.title} text={c.features.text} />
      <div className="mt-14 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {c.features.items.map((f, i) => {
          const Icon = FEATURE_ICONS[f.icon];
          return (
            <Reveal key={f.title} delay={(i % 4) * 0.06}>
              <article className="zl-card card-glow h-full rounded-3xl p-6">
                <span className="zl-icon-badge inline-flex h-11 w-11 items-center justify-center rounded-2xl">
                  <Icon className="h-5 w-5" aria-hidden="true" />
                </span>
                <h3 className="mt-5 text-lg font-semibold">{f.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-[var(--text-muted)]">{f.text}</p>
              </article>
            </Reveal>
          );
        })}
      </div>
    </SectionShell>
  );
}

/**
 * Tour of the launcher. The image and the text swap separately, each in place:
 * every screenshot and every caption is stacked in one grid cell (.zl-swap), and only
 * the active one is visible. The boxes keep the size of their largest item, so nothing
 * slides and the page below never moves when the slide changes (that was the shake on phones).
 */
function Showcase({ c }: { c: ReturnType<typeof getLauncherContent> }) {
  const [active, setActive] = useState<ShowcaseKey>("home");
  const [auto, setAuto] = useState(true);
  const reduced = useReducedMotion();

  useEffect(() => {
    if (!auto || reduced) return;
    const id = window.setInterval(() => {
      setActive((cur) => SHOWCASE_ORDER[(SHOWCASE_ORDER.indexOf(cur) + 1) % SHOWCASE_ORDER.length]);
    }, 5500);
    return () => window.clearInterval(id);
  }, [auto, reduced]);

  return (
    <SectionShell id="tour">
      <Heading eyebrow={c.showcase.eyebrow} title={c.showcase.title} text={c.showcase.text} />

      <Reveal className="mt-12">
        <div role="tablist" aria-label={c.showcase.title} className="zl-tabs -mx-6 flex gap-2 overflow-x-auto px-6 pb-2">
          {SHOWCASE_ORDER.map((key) => {
            const selected = key === active;
            return (
              <button
                key={key}
                role="tab"
                type="button"
                aria-selected={selected}
                aria-controls="zl-tour-panel"
                data-cursor="button"
                onClick={() => {
                  setActive(key);
                  setAuto(false);
                }}
                className={`relative shrink-0 rounded-full px-5 py-2.5 text-sm font-semibold transition-colors ${
                  selected ? "text-[#07080B]" : "text-[var(--text-muted)] hover:text-[var(--text)]"
                }`}
              >
                {selected && (
                  <motion.span layoutId="zl-tab-pill" className="absolute inset-0 rounded-full" style={{ background: "var(--accent)" }} transition={{ type: "spring", stiffness: 380, damping: 32 }} />
                )}
                <span className="relative">{c.showcase.tabs[key].label}</span>
              </button>
            );
          })}
        </div>
      </Reveal>

      <div id="zl-tour-panel" role="tabpanel" className="mt-8 grid items-center gap-10 lg:grid-cols-[1.6fr_1fr]">
        {/* Image: swaps in place on its own. */}
        <div className="relative">
          <div
            className="pointer-events-none absolute -inset-6 rounded-[40px] opacity-40 blur-3xl"
            style={{ background: "radial-gradient(60% 60% at 50% 50%, var(--accent), transparent 70%)" }}
            aria-hidden="true"
          />
          <div className="zl-frame relative overflow-hidden rounded-[18px] sm:rounded-[22px]">
            <div className="zl-swap">
              {SHOWCASE_ORDER.map((key) => {
                const on = key === active;
                return (
                  <Image
                    key={key}
                    src={asset(SHOWCASE_IMAGES[key])}
                    alt={on ? c.showcase.tabs[key].alt : ""}
                    aria-hidden={on ? undefined : true}
                    data-on={on ? "true" : "false"}
                    width={1282}
                    height={802}
                    sizes="(max-width: 1024px) 100vw, 720px"
                    className="block h-auto w-full"
                  />
                );
              })}
            </div>
          </div>
        </div>

        {/* Text: swaps in place on its own, in a box as tall as the longest caption. */}
        <div>
          <p className="text-label" style={{ color: "var(--accent)" }}>
            <span dir="ltr">
              {String(SHOWCASE_ORDER.indexOf(active) + 1).padStart(2, "0")} / {String(SHOWCASE_ORDER.length).padStart(2, "0")}
            </span>
          </p>
          <div className="zl-swap mt-4">
            {SHOWCASE_ORDER.map((key) => {
              const on = key === active;
              return (
                <div key={key} aria-hidden={on ? undefined : true} data-on={on ? "true" : "false"}>
                  <h3 className="text-display text-3xl sm:text-4xl">{c.showcase.tabs[key].title}</h3>
                  <p className="mt-4 text-lg leading-relaxed text-[var(--text-muted)]">{c.showcase.tabs[key].text}</p>
                </div>
              );
            })}
          </div>
          <div className="mt-8 flex gap-1.5" aria-hidden="true">
            {SHOWCASE_ORDER.map((key) => (
              <span key={key} className="h-1 flex-1 overflow-hidden rounded-full bg-white/10">
                <span className="block h-full rounded-full transition-all duration-500" style={{ width: key === active ? "100%" : "0%", background: "var(--accent)" }} />
              </span>
            ))}
          </div>
        </div>
      </div>
    </SectionShell>
  );
}

function Client({ c }: { c: ReturnType<typeof getLauncherContent> }) {
  return (
    <SectionShell id="client">
      <div className="pointer-events-none absolute inset-x-0 top-0 h-[600px] opacity-25" aria-hidden="true" style={{ background: "radial-gradient(50% 60% at 50% 0%, var(--accent), transparent 70%)" }} />
      <div className="relative">
        <Reveal className="flex items-center gap-3">
          <Image src={asset("z-mark.png")} alt="" width={40} height={40} className="h-8 w-8" />
          <p className="text-label" style={{ color: "var(--accent)" }}>
            {c.client.eyebrow}
          </p>
        </Reveal>
        <Reveal className="max-w-2xl">
          <h2 className="text-display mt-4 text-4xl sm:text-5xl md:text-6xl">{c.client.title}</h2>
          <p className="mt-5 text-lg leading-relaxed text-[var(--text-muted)]">{c.client.text}</p>
        </Reveal>

        <div className="mt-14 grid items-center gap-10 lg:grid-cols-[1.5fr_1fr]">
          <Reveal>
            <div className="relative">
              <div className="pointer-events-none absolute -inset-6 rounded-[40px] opacity-40 blur-3xl" style={{ background: "radial-gradient(60% 60% at 50% 50%, var(--accent), transparent 70%)" }} aria-hidden="true" />
              <div className="zl-frame relative overflow-hidden rounded-[22px]">
                <video
                  className="block h-auto w-full"
                  poster={asset("client-mods-poster.webp")}
                  autoPlay
                  muted
                  loop
                  playsInline
                  preload="metadata"
                  aria-label={c.client.modsAlt}
                  width={856}
                  height={512}
                >
                  <source src={asset("client-mods.webm")} type="video/webm" />
                  <source src={asset("client-mods.mp4")} type="video/mp4" />
                </video>
              </div>
            </div>
          </Reveal>
          <Reveal delay={0.08}>
            <p className="zl-big-number text-display text-7xl sm:text-8xl">
              <bdi dir="ltr">80+</bdi>
            </p>
            <h3 className="mt-3 text-2xl font-semibold sm:text-3xl">{c.client.modsTitle}</h3>
            <p className="mt-3 text-lg leading-relaxed text-[var(--text-muted)]">{c.client.modsText}</p>
            <ul className="mt-6 flex flex-wrap gap-2" dir="ltr">
              {c.client.categories.map((cat) => (
                <li key={cat} className="zl-chip rounded-full px-4 py-1.5 text-sm font-semibold">
                  {cat}
                </li>
              ))}
            </ul>
          </Reveal>
        </div>

        <div className="mt-16 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {CLIENT_ORDER.map((key, i) => {
            const card = c.client.cards[key];
            return (
              <Reveal key={key} delay={(i % 3) * 0.07}>
                <article className="zl-card card-glow group h-full overflow-hidden rounded-3xl">
                  <div className="relative aspect-[16/9] overflow-hidden">
                    <Image
                      src={asset(CLIENT_IMAGES[key])}
                      alt={card.alt}
                      fill
                      sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 380px"
                      className="object-cover transition-transform duration-700 ease-[cubic-bezier(.16,1,.3,1)] group-hover:scale-[1.04]"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-[var(--surface)] via-transparent to-transparent" aria-hidden="true" />
                  </div>
                  <div className="p-6 pt-4">
                    <h3 className="text-lg font-semibold">{card.title}</h3>
                    <p className="mt-2 text-sm leading-relaxed text-[var(--text-muted)]">{card.text}</p>
                  </div>
                </article>
              </Reveal>
            );
          })}
        </div>
      </div>
    </SectionShell>
  );
}

function Handoff({ c }: { c: ReturnType<typeof getLauncherContent> }) {
  return (
    <SectionShell id="handoff">
      <div className="grid items-center gap-14 lg:grid-cols-2">
        <div>
          <Heading eyebrow={c.handoff.eyebrow} title={c.handoff.title} text={c.handoff.text} />
          <ol className="mt-10 space-y-4">
            {c.handoff.points.map((p, i) => (
              <Reveal key={p} delay={i * 0.08}>
                <li className="flex items-center gap-4">
                  <span className="zl-step inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-full text-sm font-bold" dir="ltr">
                    {i + 1}
                  </span>
                  <span className="text-lg font-semibold">{p}</span>
                </li>
              </Reveal>
            ))}
          </ol>
        </div>
        <Reveal delay={0.1}>
          <AppFrame src={asset("versions.webp")} alt={c.handoff.alt} width={1282} height={802} glow="var(--accent)" />
        </Reveal>
      </div>
    </SectionShell>
  );
}

function Install({ c }: { c: ReturnType<typeof getLauncherContent> }) {
  const { release, copy, selected, select } = useDevices();
  const files = PLATFORM_FILES[selected].flatMap((key) => {
    const url = release.files[key];
    return url ? [{ key, url }] : [];
  });
  const [game, ...otherReqs] = c.install.reqs;
  const reqs = [
    { label: c.install.systemLabel, value: copy.requirement[selected] },
    selected === "mac" || selected === "linux" ? { ...game, value: "Minecraft Java" } : game,
    ...otherReqs,
    { label: c.install.latestLabel, value: release.version },
  ];
  return (
    <SectionShell id="install">
      <Heading eyebrow={c.install.eyebrow} title={c.install.title} />
      <Reveal className="mt-12">
        <div role="group" aria-label={copy.chooseDevice} className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
          {PLATFORMS.map((p) => (
            <button
              key={p}
              type="button"
              aria-pressed={p === selected}
              onClick={() => select(p)}
              data-cursor="button"
              className="zl-device flex last:col-span-2 sm:last:col-span-1 min-h-[72px] items-center justify-center gap-3 rounded-2xl px-4 py-4 text-sm font-semibold sm:text-base"
            >
              <PlatformLogo platform={p} className="h-6 w-6 shrink-0" />
              {copy.names[p]}
            </button>
          ))}
        </div>
      </Reveal>
      <div className="mt-5 grid gap-5 lg:grid-cols-[1.5fr_1fr_1fr_1.15fr]">
        {c.install.steps.map((s, i) => (
          <Reveal key={s.title} delay={i * 0.07}>
            <article className="zl-card h-full rounded-3xl p-7">
              <span className="zl-step-number text-display text-5xl" dir="ltr">
                {String(i + 1).padStart(2, "0")}
              </span>
              <h3 className="mt-6 text-lg font-semibold">{s.title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-[var(--text-muted)]">
                {s.download && selected !== "windows" ? copy.install[selected] : s.text}
              </p>
              {s.download && (
                <ul className="mt-5 space-y-4">
                  {files.map(({ key, url }) => (
                    <li key={key}>
                      <a href={url} data-cursor="button" className="zl-download inline-flex items-center gap-2.5 rounded-full px-6 py-3.5 text-sm font-semibold">
                        <PlatformLogo platform={selected} className="h-[18px] w-[18px] shrink-0" />
                        {copy.files[key] ?? copy.download[selected]}
                      </a>
                      <p className="mt-2 break-all text-xs text-[var(--text-muted)]">
                        <bdi dir="ltr">{decodeURIComponent(url.split("/").pop() ?? "")}</bdi>
                      </p>
                    </li>
                  ))}
                </ul>
              )}
            </article>
          </Reveal>
        ))}
        <Reveal delay={0.21}>
          <article className="zl-card zl-card-accent h-full rounded-3xl p-7">
            <h3 className="text-lg font-semibold">{c.install.reqTitle}</h3>
            <dl className="mt-5 space-y-4">
              {reqs.map((r) => (
                <div key={r.label} className="flex items-baseline justify-between gap-4 border-b pb-3 last:border-0 last:pb-0" style={{ borderColor: "var(--border)" }}>
                  <dt className="text-sm text-[var(--text-muted)]">{r.label}</dt>
                  <dd className="text-end text-sm font-semibold">{r.value}</dd>
                </div>
              ))}
            </dl>
          </article>
        </Reveal>
      </div>
      <p className="mt-6 max-w-3xl text-sm leading-relaxed text-[var(--text-muted)]" aria-live="polite">{copy.limits[selected]}</p>
    </SectionShell>
  );
}

function Faq({ c }: { c: ReturnType<typeof getLauncherContent> }) {
  const faqT = useTranslations("faq");
  const commonT = useTranslations("common");
  const items = c.faq.items.map((item) => ({
    q: item.q,
    a: item.a,
    category: "general",
  }));

  return (
    <SectionShell id="faq">
      <Heading eyebrow={c.faq.eyebrow} title={c.faq.title} />
      <div className="mt-14">
        <FaqAccordion
          items={items}
          categories={{ general: c.faq.title }}
          searchPlaceholder={faqT("searchPlaceholder")}
          noResults={faqT("noResults")}
          allLabel={commonT("all")}
          initiallyOpen={false}
          initialVisibleCount={4}
          showMoreLabel={commonT("viewMore")}
        />
      </div>
    </SectionShell>
  );
}

function FinalCta({ c, version }: { c: ReturnType<typeof getLauncherContent>; version: string }) {
  const { detected } = useDevices();
  return (
    <SectionShell>
      <Reveal>
        <div className="zl-cta relative overflow-hidden rounded-[32px] px-6 py-16 text-center sm:px-12 sm:py-20">
          <div className="pointer-events-none absolute inset-0" aria-hidden="true">
            <Image src={asset("room-night.webp")} alt="" fill sizes="1180px" className="object-cover opacity-25" />
            <div className="absolute inset-0" style={{ background: "radial-gradient(70% 90% at 50% 0%, rgba(255,122,0,.35), transparent 70%), linear-gradient(180deg, rgba(7,8,11,.35), rgba(7,8,11,.92))" }} />
          </div>
          <div className="relative">
            <Image src={asset("zo7al-launcher-icon.png")} alt="" width={88} height={88} className="zl-icon mx-auto h-20 w-20" />
            <h2 className="text-display mt-8 text-4xl sm:text-5xl md:text-6xl">{c.cta.title}</h2>
            <p className="mx-auto mt-4 max-w-md text-lg text-[var(--text-muted)]">{c.cta.text}</p>
            <div className="mt-9 flex flex-wrap items-center justify-center gap-3">
              <DownloadButton label={c.cta.download} />
              <GhostLink href={REPO_URL} external>
                <GithubMark className="h-4 w-4" />
                {c.cta.github}
              </GhostLink>
            </div>
            <OtherDevices center />
            <p className="mt-6 text-sm text-[var(--text-muted)]">
              {c.hero.version} <span dir="ltr">{version}</span>
              {detected && <> · {c.devices.requirement[detected]}</>}
            </p>
          </div>
        </div>
      </Reveal>
      <p className="mx-auto mt-10 max-w-2xl text-center text-xs leading-relaxed text-[var(--text-muted)]">{c.disclaimer}</p>
    </SectionShell>
  );
}

export default function LauncherLanding({
  locale,
  release = null,
  platform,
}: {
  locale: LauncherLocale;
  /** Newest release from GitHub, looked up on the server. Null uses the built-in links. */
  release?: LauncherRelease | null;
  /** The visitor's device, as the server read it from the browser's name. */
  platform: Platform | null;
}) {
  const c = getLauncherContent(locale);
  const current = release ?? FALLBACK_RELEASE;
  // Asked again in the browser, because only there an iPad can be told from a Mac.
  const detected = useSyncExternalStore(
    noChanges,
    () => detectPlatform(navigator.userAgent, navigator.maxTouchPoints),
    () => platform,
  );
  const [chosen, setChosen] = useState<Platform | null>(null);
  return (
    <DevicesContext.Provider value={{ release: current, copy: c.devices, detected, selected: chosen ?? detected ?? "windows", select: setChosen }}>
      <main data-accent="minecraft" className="zl-page">
        <Hero c={c} locale={locale} version={current.version} />
        <ReleaseSection c={c} />
        <BedrockSection c={c} />
        <Features c={c} />
        <Showcase c={c} />
        <Client c={c} />
        <Handoff c={c} />
        <Install c={c} />
        <Faq c={c} />
        <FinalCta c={c} version={current.version} />
      </main>
    </DevicesContext.Provider>
  );
}
