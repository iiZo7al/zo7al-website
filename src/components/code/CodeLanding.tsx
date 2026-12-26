"use client";

import Image from "next/image";
import { motion, useMotionValue, useReducedMotion, useSpring, useTransform } from "framer-motion";
import { useState, useSyncExternalStore } from "react";
import { ArrowDown, BellOff, CalendarClock, KeyRound, ListChecks, Lock, MessagesSquare, Monitor, Palette, Puzzle, Scale } from "lucide-react";
import Reveal from "@/components/ui/Reveal";
import { getLauncherContent, type LauncherLocale } from "@/components/launcher/content";
import { AppFrame, DevicesContext, DownloadButton, Faq, GhostLink, GithubMark, Heading, HeroVideo, OtherDevices, PlatformLogo, SectionShell, Tour, noChanges, useDevices } from "@/components/launcher/parts";
import { PLATFORMS, PLATFORM_FILES, detectPlatform, type Platform } from "@/components/launcher/releases";
import { CODE_ASSETS, CODE_REPO, type CodeContent } from "./content";
import { CODE_SECTIONS, type CodeSections } from "./sections";
import { CODE_TAGLINE } from "./tagline";
import type { CodeRelease } from "./releases";
import "@/components/launcher/launcher.css";

const EASE = [0.16, 1, 0.3, 1] as const;
const ICON = "/assets/site/zo7al-code-app.png";

/** Services the app has a ready entry for. Any other OpenAI-compatible one works with its address and key. */
const SIGN_IN = [["openai", "ChatGPT, Codex"], ["claudecode", "Claude Code"], ["google", "Google AI"], ["githubcopilot", "GitHub Copilot"]];
const KEYS = [["anthropic", "Claude"], ["gemini", "Gemini"], ["deepseek", "DeepSeek"], ["openai", "OpenAI"], ["openrouter", "OpenRouter"], ["xai", "xAI"]];
const OWN = [["ollama", "Ollama"]];

/** In the order of content.more.items and content.phone.points. */
const FEATURE_ICONS = [ListChecks, MessagesSquare, Scale, Puzzle, CalendarClock, Palette];
const PHONE_ICONS = [Monitor, Lock, BellOff];

type Words = {
  c: CodeContent;
  s: CodeSections;
  /** Words both pages share, such as the device names and the section labels. */
  shared: ReturnType<typeof getLauncherContent>;
  /** Pictures of the app: Arabic visitors see it in Arabic, everyone else in English. */
  shot: (name: string) => string;
};

function IconCard({ icon: Icon, title, text }: { icon: typeof Lock; title: string; text: string }) {
  return (
    <article className="zl-card card-glow h-full rounded-3xl p-6">
      <span className="zl-icon-badge inline-flex h-11 w-11 items-center justify-center rounded-2xl">
        <Icon className="h-5 w-5" aria-hidden="true" />
      </span>
      <h3 className="mt-5 text-lg font-semibold">{title}</h3>
      <p className="mt-2 text-sm leading-relaxed text-[var(--text-muted)]">{text}</p>
    </article>
  );
}

function Hero({ c, shared, locale, lang }: Words & { locale: LauncherLocale; lang: string }) {
  const { release } = useDevices();
  const reduced = useReducedMotion();
  const mx = useMotionValue(0);
  const my = useMotionValue(0);
  const rotateY = useSpring(useTransform(mx, [-0.5, 0.5], [-7, 7]), { stiffness: 120, damping: 18 });
  const rotateX = useSpring(useTransform(my, [-0.5, 0.5], [6, -6]), { stiffness: 120, damping: 18 });
  const rise = (delay: number) => ({ initial: { opacity: 0, y: 18 }, animate: { opacity: 1, y: 0 }, transition: { duration: 0.75, delay, ease: EASE } });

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
          <motion.div initial={{ opacity: 0, y: 14, scale: 0.9 }} animate={{ opacity: 1, y: 0, scale: 1 }} transition={{ duration: 0.7, ease: EASE }} className="flex items-center gap-4">
            <span className="zl-icon relative inline-flex">
              <Image src={ICON} alt="" width={72} height={72} priority className="h-16 w-16 sm:h-[72px] sm:w-[72px]" />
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
            {release.version && <span className="zl-new-tag rounded-full px-2.5 py-1 text-xs font-bold" dir="ltr">{release.version}</span>}
            <span className={release.version ? "" : "ps-3"}>{shared.devices.release.pill}</span>
            <ArrowDown className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
          </motion.a>
          <motion.h1 {...rise(0.08)} className="text-display mt-7 text-5xl sm:text-6xl md:text-7xl">
            Zo7al <span className="zl-gradient-text">Code</span>
          </motion.h1>
          <motion.p {...rise(0.14)} className="mt-5 text-xl font-semibold sm:text-2xl">{CODE_TAGLINE[locale]}</motion.p>
          <motion.p {...rise(0.2)} className="mt-5 max-w-xl text-lg leading-relaxed text-[var(--text-muted)]">{c.text}</motion.p>
          <motion.div {...rise(0.28)} className="mt-9 flex flex-wrap items-center gap-3">
            <DownloadButton label={shared.devices.chooseDevice} />
            <GhostLink href="#tour">
              {c.look}
              <ArrowDown className="h-4 w-4" aria-hidden="true" />
            </GhostLink>
          </motion.div>
          <OtherDevices />
          <motion.ul initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.8, delay: 0.4 }} className="mt-7 flex flex-wrap items-center gap-x-5 gap-y-2 text-sm text-[var(--text-muted)]">
            {release.version && (
              <li className="inline-flex items-center gap-2">
                <span className="h-1.5 w-1.5 rounded-full" style={{ background: "var(--green, #2be37b)" }} aria-hidden="true" />
                {shared.hero.version} <span dir="ltr" className="font-semibold text-[var(--text)]">{release.version}</span>
              </li>
            )}
            <li>
              <a href={CODE_REPO} target="_blank" rel="noopener noreferrer" data-cursor="button" className="inline-flex items-center gap-1.5 hover:text-[var(--text)]">
                <GithubMark className="h-4 w-4" />
                GitHub
              </a>
            </li>
          </motion.ul>
        </div>

        <motion.div initial={{ opacity: 0, y: 40, scale: 0.96 }} animate={{ opacity: 1, y: 0, scale: 1 }} transition={{ duration: 1, delay: 0.2, ease: EASE }} onMouseMove={onMove} onMouseLeave={onLeave} style={{ perspective: 1400 }}>
          <motion.div style={reduced ? undefined : { rotateX, rotateY, transformStyle: "preserve-3d" }} className="zl-float">
            <HeroVideo src={`${CODE_ASSETS}/ad-${lang}.mp4`} poster={`${CODE_ASSETS}/ad-${lang}-poster.webp`} label={c.video} soundOn={shared.hero.soundOn} soundOff={shared.hero.soundOff} />
          </motion.div>
        </motion.div>
      </div>
    </section>
  );
}

function DevicesSection({ c, s, shared }: Words) {
  const { release, copy, select } = useDevices();
  const groups: { platforms: Platform[]; text: string }[] = [
    { platforms: ["android", "ios"], text: s.devices.phones },
    { platforms: ["linux", "mac"], text: s.devices.computers },
  ];
  return (
    <SectionShell id="new">
      <Heading eyebrow={release.version ? copy.release.eyebrow.replace(/\d+\.\d+\.\d+/, release.version) : shared.features.eyebrow} title={s.devices.title} text={s.devices.text} />
      <div className="mt-14 grid gap-4 lg:grid-cols-2">
        {groups.map((g, i) => (
          <Reveal key={g.platforms[0]} delay={i * 0.07}>
            <article className="zl-card zl-card-accent flex h-full flex-col rounded-3xl p-6 sm:p-10">
              <h3 className="flex flex-wrap items-center gap-x-6 gap-y-4 text-2xl font-semibold sm:text-3xl">
                {g.platforms.map((p) => (
                  <span key={p} className="inline-flex items-center gap-3">
                    <PlatformLogo platform={p} className="h-8 w-8 shrink-0" />
                    {copy.names[p]}
                  </span>
                ))}
              </h3>
              <p className="mt-5 mb-8 text-lg leading-relaxed text-[var(--text-muted)]">{g.text}</p>
              <div className="mt-auto flex flex-wrap gap-3">
                {g.platforms.map((p) => (
                  <a key={p} href="#install" onClick={() => select(p)} data-cursor="button" className="inline-flex items-center gap-2 rounded-full border px-5 py-3 text-sm font-semibold transition-colors hover:bg-white/[0.06]" style={{ borderColor: "var(--border-strong)" }}>
                    {copy.download[p]}
                  </a>
                ))}
              </div>
            </article>
          </Reveal>
        ))}
      </div>
      <p className="mt-6 max-w-3xl text-sm leading-relaxed text-[var(--text-muted)]">{c.install.unsigned}</p>
    </SectionShell>
  );
}

function Services({ title, items }: { title: string; items: string[][] }) {
  return (
    <div className="border-t pt-4" style={{ borderColor: "var(--border-strong)" }}>
      <h4 className="font-semibold">{title}</h4>
      <ul className="mt-3 flex flex-wrap gap-2">
        {items.map(([logo, name]) => {
          const mask = `url(${CODE_ASSETS}/logos/${logo}.svg) center / contain no-repeat`;
          return (
            <li key={logo} className="zl-chip inline-flex items-center gap-2 rounded-full px-4 py-1.5 text-sm font-semibold">
              <span className="h-4 w-4 shrink-0 bg-current" style={{ mask, WebkitMask: mask }} aria-hidden="true" />
              <span dir="ltr">{name}</span>
            </li>
          );
        })}
      </ul>
    </div>
  );
}

function Models({ c, s }: Words) {
  return (
    <SectionShell id="models">
      <Heading eyebrow={s.models} title={c.models.title} text={c.models.text} />
      <Reveal className="mt-14">
        <article className="zl-card zl-card-accent rounded-3xl p-6 sm:p-10">
          <div className="grid gap-10 lg:grid-cols-[1fr_1.5fr]">
            <div>
              <span className="zl-icon-badge inline-flex h-14 w-14 items-center justify-center rounded-2xl">
                <KeyRound className="h-7 w-7" aria-hidden="true" />
              </span>
              <h3 className="mt-6 text-2xl font-semibold sm:text-3xl">Claude Code</h3>
              <p className="mt-4 text-lg leading-relaxed text-[var(--text-muted)]">{c.models.free}</p>
            </div>
            <div className="grid content-center gap-y-6">
              <Services title={c.models.signIn} items={SIGN_IN} />
              <Services title={c.models.keys} items={KEYS} />
              <Services title={c.models.own} items={OWN} />
            </div>
          </div>
        </article>
      </Reveal>
    </SectionShell>
  );
}

function Features({ c, shared }: Words) {
  return (
    <SectionShell id="features">
      <Heading eyebrow={shared.features.eyebrow} title={c.more.title} />
      <div className="mt-14 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {c.more.items.map((f, i) => (
          <Reveal key={f.title} delay={(i % 3) * 0.06}>
            <IconCard icon={FEATURE_ICONS[i]} title={f.title} text={f.text} />
          </Reveal>
        ))}
      </div>
    </SectionShell>
  );
}

/** One request, from the words to the finished page. */
function CodeTour({ c, s, shared, shot }: Words) {
  const steps = [s.tour.start, c.steps.ask, c.steps.changes, c.steps.result];
  const tabs = ["start", "ask", "changes", "menu"].map((name, i) => ({ key: name, label: s.tour.labels[i], ...steps[i], alt: steps[i].title, image: shot(name), width: 2000, height: 1250 }));
  return <Tour eyebrow={shared.showcase.eyebrow} title={c.look} text={c.request} tabs={tabs} />;
}

function Phone({ c, s, shot }: Words) {
  return (
    <SectionShell id="phone">
      <div className="pointer-events-none absolute inset-x-0 top-0 h-[600px] opacity-25" aria-hidden="true" style={{ background: "radial-gradient(50% 60% at 50% 0%, var(--accent), transparent 70%)" }} />
      <div className="relative">
        <Heading eyebrow={s.phone.eyebrow} title={c.phone.title} text={c.phone.text} />
        <div className="mt-14 grid items-center gap-14 lg:grid-cols-2">
          <Reveal className="mx-auto grid w-full max-w-[520px] grid-cols-2 gap-4 sm:gap-6">
            {["ask", "done"].map((n) => (
              <AppFrame key={n} src={shot(`phone-${n}`)} alt={n === "ask" ? c.steps.ask.title : c.phone.title} width={780} height={1688} className={n === "done" ? "mt-10" : ""} />
            ))}
          </Reveal>
          <div>
            <Reveal className="max-w-2xl">
              <h3 className="text-display text-3xl sm:text-4xl">{s.pair.title}</h3>
              <p className="mt-4 text-lg leading-relaxed text-[var(--text-muted)]">{s.pair.text}</p>
            </Reveal>
            <ol className="mt-10 space-y-4">
              {s.pair.steps.map((p, i) => (
                <Reveal key={p} delay={i * 0.08}>
                  <li className="flex items-center gap-4">
                    <span className="zl-step inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-full text-sm font-bold" dir="ltr">{i + 1}</span>
                    <span className="text-lg font-semibold">{p}</span>
                  </li>
                </Reveal>
              ))}
            </ol>
          </div>
        </div>
        <div className="mt-16 grid gap-4 lg:grid-cols-3">
          {c.phone.points.map((text, i) => (
            <Reveal key={text} delay={i * 0.06}>
              <IconCard icon={PHONE_ICONS[i]} title={s.phone.points[i]} text={text} />
            </Reveal>
          ))}
        </div>
      </div>
    </SectionShell>
  );
}

function Install({ c, s, shared }: Words) {
  const { release, copy, selected, select } = useDevices();
  const phone = selected === "android" || selected === "ios";
  const files = PLATFORM_FILES[selected].map((key) => ({ key, url: release.files[key] ?? `${CODE_REPO}/releases/latest` }));
  const { steps, model, price } = s.install;
  const first = selected === "windows" || selected === "ios" ? s.install[selected] : copy.install[selected];
  // a phone is paired with the computer, where the model and the project already are
  const rest = phone ? s.pair.steps.slice(1).map((title, i) => ({ title, text: i ? c.phone.points[0] : s.pair.steps[0] })) : steps;
  const reqs = [
    { label: shared.install.systemLabel, value: c.install.requirement[selected] },
    { label: model[0], value: model[1] },
    { label: price[0], value: price[1] },
    ...(release.version ? [{ label: shared.install.latestLabel, value: release.version }] : []),
  ];
  return (
    <SectionShell id="install">
      <Heading eyebrow={shared.install.eyebrow} title={s.install.title} />
      <Reveal className="mt-12">
        <div role="group" aria-label={copy.chooseDevice} className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
          {PLATFORMS.map((p) => (
            <button key={p} type="button" aria-pressed={p === selected} onClick={() => select(p)} data-cursor="button" className="zl-device flex last:col-span-2 sm:last:col-span-1 min-h-[72px] items-center justify-center gap-3 rounded-2xl px-4 py-4 text-sm font-semibold sm:text-base">
              <PlatformLogo platform={p} className="h-6 w-6 shrink-0" />
              {copy.names[p]}
            </button>
          ))}
        </div>
      </Reveal>
      <div className="mt-5 grid gap-5 lg:grid-cols-[1.5fr_1fr_1fr_1.15fr]">
        {[{ title: shared.install.steps[0].title, text: first }, ...rest].map((step, i) => (
          <Reveal key={i} delay={i * 0.07}>
            <article className="zl-card h-full rounded-3xl p-7">
              <span className="zl-step-number text-display text-5xl" dir="ltr">{String(i + 1).padStart(2, "0")}</span>
              <h3 className="mt-6 text-lg font-semibold">{step.title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-[var(--text-muted)]">{step.text}</p>
              {i === 0 && (
                <ul className="mt-5 space-y-4">
                  {files.map(({ key, url }) => (
                    <li key={key}>
                      <a href={url} data-cursor="button" className="zl-download inline-flex items-center gap-2.5 rounded-full px-6 py-3.5 text-sm font-semibold">
                        <PlatformLogo platform={selected} className="h-[18px] w-[18px] shrink-0" />
                        {copy.files[key] ?? copy.download[selected]}
                      </a>
                      {release.files[key] && (
                        <p className="mt-2 break-all text-xs text-[var(--text-muted)]">
                          <bdi dir="ltr">{decodeURIComponent(url.split("/").pop() ?? "")}</bdi>
                        </p>
                      )}
                    </li>
                  ))}
                </ul>
              )}
            </article>
          </Reveal>
        ))}
        <Reveal delay={0.21}>
          <article className="zl-card zl-card-accent h-full rounded-3xl p-7">
            <h3 className="text-lg font-semibold">{shared.install.reqTitle}</h3>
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
      <p className="mt-6 max-w-3xl text-sm leading-relaxed text-[var(--text-muted)]" aria-live="polite">{c.install.unsigned}</p>
    </SectionShell>
  );
}

function FinalCta({ c, s, shared, shot }: Words) {
  const { release, detected } = useDevices();
  return (
    <SectionShell>
      <Reveal>
        <div className="zl-cta relative overflow-hidden rounded-[32px] px-6 py-16 text-center sm:px-12 sm:py-20">
          <div className="pointer-events-none absolute inset-0" aria-hidden="true">
            <Image src={shot("changes")} alt="" fill sizes="1180px" className="object-cover opacity-25" />
            <div className="absolute inset-0" style={{ background: "radial-gradient(70% 90% at 50% 0%, rgba(255,122,0,.35), transparent 70%), linear-gradient(180deg, rgba(7,8,11,.35), rgba(7,8,11,.92))" }} />
          </div>
          <div className="relative">
            <Image src={ICON} alt="" width={88} height={88} className="zl-icon mx-auto h-20 w-20" />
            <h2 className="text-display mt-8 text-4xl sm:text-5xl md:text-6xl">{s.cta.title}</h2>
            <p className="mx-auto mt-4 max-w-md text-lg text-[var(--text-muted)]">{s.cta.text}</p>
            <div className="mt-9 flex flex-wrap items-center justify-center gap-3">
              <DownloadButton label={shared.devices.chooseDevice} />
              <GhostLink href={CODE_REPO} external>
                <GithubMark className="h-4 w-4" />
                GitHub
              </GhostLink>
            </div>
            <OtherDevices center />
            <p className="mt-6 text-sm text-[var(--text-muted)]">
              {release.version && <>{shared.hero.version} <span dir="ltr">{release.version}</span></>}
              {release.version && detected && " · "}
              {detected && c.install.requirement[detected]}
            </p>
          </div>
        </div>
      </Reveal>
      <p className="mx-auto mt-10 max-w-2xl text-center text-xs leading-relaxed text-[var(--text-muted)]">{c.credit}</p>
    </SectionShell>
  );
}

/** Built from the launcher page's own pieces, so the two pages always look the same. */
export default function CodeLanding({ locale, c, release, platform }: { locale: LauncherLocale; c: CodeContent; release: CodeRelease | null; platform: Platform | null }) {
  const shared = getLauncherContent(locale);
  const lang = locale === "ar" ? "ar" : "en";
  const words: Words = { c, s: CODE_SECTIONS[locale], shared, shot: (name) => `${CODE_ASSETS}/${lang}-${name}.webp` };
  // Asked again in the browser, because only there an iPad can be told from a Mac.
  const detected = useSyncExternalStore(noChanges, () => detectPlatform(navigator.userAgent, navigator.maxTouchPoints), () => platform);
  const [chosen, setChosen] = useState<Platform | null>(null);
  return (
    <DevicesContext.Provider value={{ release: release ?? { version: "", files: {} }, copy: shared.devices, detected, selected: chosen ?? detected ?? "windows", select: setChosen }}>
      <main data-accent="minecraft" className="zl-page">
        <Hero {...words} locale={locale} lang={lang} />
        <DevicesSection {...words} />
        <Models {...words} />
        <Features {...words} />
        <CodeTour {...words} />
        <Phone {...words} />
        <Install {...words} />
        <Faq eyebrow={shared.faq.eyebrow} title={shared.faq.title} questions={c.faq.items} />
        <FinalCta {...words} />
      </main>
    </DevicesContext.Provider>
  );
}
