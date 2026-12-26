"use client";

/** Pieces the pages of our apps are built from: Zo7al Launcher and Zo7al Code. Their styles are in launcher.css. */

import Image from "next/image";
import { motion, useReducedMotion } from "framer-motion";
import { createContext, useContext, useEffect, useRef, useState, type ReactNode } from "react";
import { useTranslations } from "next-intl";
import { siAndroid, siApple, siLinux } from "simple-icons";
import { Download, Volume2, VolumeX } from "lucide-react";
import Reveal from "@/components/ui/Reveal";
import MagneticButton from "@/components/cursor/MagneticButton";
import FaqAccordion from "@/components/faq/FaqAccordion";
import type { PlatformCopy } from "./platforms";
import { PLATFORMS, PLATFORM_FILES, type LauncherRelease, type Platform } from "./releases";

export function GithubMark({ className }: { className?: string }) {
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

export function PlatformLogo({ platform, className }: { platform: Platform; className?: string }) {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" className={className} fill="currentColor">
      <path d={PLATFORM_LOGOS[platform]} />
    </svg>
  );
}

type Devices = {
  release: LauncherRelease;
  copy: PlatformCopy;
  /** The visitor's own device. Null when the app has no file for it. */
  detected: Platform | null;
  /** The device shown in the install section. */
  selected: Platform;
  select: (platform: Platform) => void;
};

export const DevicesContext = createContext<Devices | null>(null);

export function useDevices() {
  const devices = useContext(DevicesContext);
  if (!devices) throw new Error("useDevices needs DevicesContext");
  return devices;
}

export const noChanges = () => () => undefined;

/** Download for the visitor's device, with its logo. Unknown devices are sent to the list of all files. */
export function DownloadButton({ label }: { label: string }) {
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
export function OtherDevices({ center }: { center?: boolean }) {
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

export function GhostLink({ href, children, external }: { href: string; children: ReactNode; external?: boolean }) {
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
export function AppFrame({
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

/** A trailer that plays muted on a loop, with a button to turn sound on. */
export function HeroVideo({ src, poster, label, soundOn, soundOff }: { src: string; poster: string; label: string; soundOn: string; soundOff: string }) {
  const ref = useRef<HTMLVideoElement>(null);
  const [muted, setMuted] = useState(true);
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
          key={src}
          ref={ref}
          className="block aspect-video h-auto w-full bg-black"
          src={src}
          poster={poster}
          autoPlay
          muted
          loop
          playsInline
          preload="metadata"
          aria-label={label}
          width={1280}
          height={720}
        />
        <button
          type="button"
          onClick={toggle}
          data-cursor="button"
          aria-label={muted ? soundOn : soundOff}
          aria-pressed={!muted}
          title={muted ? soundOn : soundOff}
          className="zl-mute absolute bottom-2 left-2 inline-flex h-10 w-10 items-center justify-center sm:bottom-3 sm:left-3"
        >
          {muted ? <VolumeX className="h-5 w-5" aria-hidden="true" /> : <Volume2 className="h-5 w-5" aria-hidden="true" />}
        </button>
      </div>
    </div>
  );
}

export function SectionShell({ id, children, bordered = true }: { id?: string; children: ReactNode; bordered?: boolean }) {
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

export function Heading({ eyebrow, title, text, center }: { eyebrow: string; title: string; text?: string; center?: boolean }) {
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

/**
 * Tour of an app. The image and the text swap separately, each in place:
 * every screenshot and every caption is stacked in one grid cell (.zl-swap), and only
 * the active one is visible. The boxes keep the size of their largest item, so nothing
 * slides and the page below never moves when the slide changes (that was the shake on phones).
 */
export type TourTab = { key: string; label: string; title: string; text: string; alt: string; image: string; width: number; height: number };

export function Tour({ eyebrow, title, text, tabs }: { eyebrow: string; title: string; text: string; tabs: TourTab[] }) {
  const [current, setCurrent] = useState(0);
  const count = tabs.length;
  const [auto, setAuto] = useState(true);
  const reduced = useReducedMotion();

  useEffect(() => {
    if (!auto || reduced) return;
    const id = window.setInterval(() => {
      setCurrent((cur) => (cur + 1) % count);
    }, 5500);
    return () => window.clearInterval(id);
  }, [auto, reduced, count]);

  return (
    <SectionShell id="tour">
      <Heading eyebrow={eyebrow} title={title} text={text} />

      <Reveal className="mt-12">
        <div role="tablist" aria-label={title} className="zl-tabs -mx-6 flex gap-2 overflow-x-auto px-6 pb-2">
          {tabs.map((tab, i) => {
            const selected = i === current;
            return (
              <button
                key={tab.key}
                role="tab"
                type="button"
                aria-selected={selected}
                aria-controls="zl-tour-panel"
                data-cursor="button"
                onClick={() => {
                  setCurrent(i);
                  setAuto(false);
                }}
                className={`relative shrink-0 rounded-full px-5 py-2.5 text-sm font-semibold transition-colors ${
                  selected ? "text-[#07080B]" : "text-[var(--text-muted)] hover:text-[var(--text)]"
                }`}
              >
                {selected && (
                  <motion.span layoutId="zl-tab-pill" className="absolute inset-0 rounded-full" style={{ background: "var(--accent)" }} transition={{ type: "spring", stiffness: 380, damping: 32 }} />
                )}
                <span className="relative">{tab.label}</span>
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
              {tabs.map((tab, i) => {
                const on = i === current;
                return (
                  <Image
                    key={tab.key}
                    src={tab.image}
                    alt={on ? tab.alt : ""}
                    aria-hidden={on ? undefined : true}
                    data-on={on ? "true" : "false"}
                    width={tab.width}
                    height={tab.height}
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
              {String(current + 1).padStart(2, "0")} / {String(count).padStart(2, "0")}
            </span>
          </p>
          <div className="zl-swap mt-4">
            {tabs.map((tab, i) => {
              const on = i === current;
              return (
                <div key={tab.key} aria-hidden={on ? undefined : true} data-on={on ? "true" : "false"}>
                  <h3 className="text-display text-3xl sm:text-4xl">{tab.title}</h3>
                  <p className="mt-4 text-lg leading-relaxed text-[var(--text-muted)]">{tab.text}</p>
                </div>
              );
            })}
          </div>
          <div className="mt-8 flex gap-1.5" aria-hidden="true">
            {tabs.map((tab, i) => (
              <span key={tab.key} className="h-1 flex-1 overflow-hidden rounded-full bg-white/10">
                <span className="block h-full rounded-full transition-all duration-500" style={{ width: i === current ? "100%" : "0%", background: "var(--accent)" }} />
              </span>
            ))}
          </div>
        </div>
      </div>
    </SectionShell>
  );
}

export function Faq({ eyebrow, title, questions }: { eyebrow: string; title: string; questions: { q: string; a: string }[] }) {
  const faqT = useTranslations("faq");
  const commonT = useTranslations("common");
  const items = questions.map((item) => ({
    q: item.q,
    a: item.a,
    category: "general",
  }));

  return (
    <SectionShell id="faq">
      <Heading eyebrow={eyebrow} title={title} />
      <div className="mt-14">
        <FaqAccordion
          items={items}
          categories={{ general: title }}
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

