"use client";

import Image from "next/image";
import { motion, useMotionValue, useReducedMotion, useSpring, useTransform } from "framer-motion";
import { useState, useSyncExternalStore } from "react";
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
  Zap,
} from "lucide-react";
import Reveal from "@/components/ui/Reveal";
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
} from "./content";
import { LATEST_NOTES_VERSION, type ReleaseIcon } from "./platforms";
import { FALLBACK_RELEASE, PLATFORMS, PLATFORM_FILES, detectPlatform, type LauncherRelease, type Platform } from "./releases";
import { AppFrame, DevicesContext, DownloadButton, Faq, GhostLink, GithubMark, Heading, HeroVideo, OtherDevices, PlatformLogo, SectionShell, Tour, noChanges, useDevices } from "./parts";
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

/* ------------------------------------------------------------------ */

function Hero({ c, locale, version }: { c: ReturnType<typeof getLauncherContent>; locale: LauncherLocale; version: string }) {
  const video = HERO_VIDEO[locale];
  const reduced = useReducedMotion();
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
            <HeroVideo src={asset(video.src)} poster={asset(video.poster)} label={c.hero.videoLabel} soundOn={c.hero.soundOn} soundOff={c.hero.soundOff} />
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
        <Tour eyebrow={c.showcase.eyebrow} title={c.showcase.title} text={c.showcase.text} tabs={SHOWCASE_ORDER.map((key) => ({ key, ...c.showcase.tabs[key], image: asset(SHOWCASE_IMAGES[key]), width: 1282, height: 802 }))} />
        <Client c={c} />
        <Handoff c={c} />
        <Install c={c} />
        <Faq eyebrow={c.faq.eyebrow} title={c.faq.title} questions={c.faq.items} />
        <FinalCta c={c} version={current.version} />
      </main>
    </DevicesContext.Provider>
  );
}
