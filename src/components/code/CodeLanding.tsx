"use client";

import Image from "next/image";
import { useRef, useState, useSyncExternalStore } from "react";
import { siAndroid, siApple, siLinux } from "simple-icons";
import { ChevronDown, Volume2, VolumeX } from "lucide-react";
import { getLauncherContent, type LauncherLocale } from "@/components/launcher/content";
import { PLATFORMS, PLATFORM_FILES, detectPlatform, type Platform } from "@/components/launcher/releases";
import { CODE_ASSETS, CODE_REPO, type CodeContent } from "./content";
import { CODE_TAGLINE } from "./tagline";
import type { CodeRelease } from "./releases";
import "./code.css";

const LOGOS: Record<Platform, string> = {
  windows: "M0 0h11.4v11.4H0zM12.6 0H24v11.4H12.6zM0 12.6h11.4V24H0zM12.6 12.6H24V24H12.6z",
  android: siAndroid.path,
  ios: siApple.path,
  mac: siApple.path,
  linux: siLinux.path,
};

/** Services the app has a ready entry for. Any other OpenAI-compatible one works with its address and key. */
const SIGN_IN = [["openai", "ChatGPT, Codex"], ["claudecode", "Claude Code"], ["google", "Google AI"], ["githubcopilot", "GitHub Copilot"]];
const KEYS = [["anthropic", "Claude"], ["gemini", "Gemini"], ["deepseek", "DeepSeek"], ["openai", "OpenAI"], ["openrouter", "OpenRouter"], ["xai", "xAI"]];
const OWN = [["ollama", "Ollama"]];

const noChanges = () => () => undefined;

function Logo({ platform }: { platform: Platform }) {
  return <svg viewBox="0 0 24 24" aria-hidden="true" fill="currentColor"><path d={LOGOS[platform]} /></svg>;
}

/** A picture of the real app. Arabic visitors see the app in Arabic, everyone else in English. */
function Shot({ name, alt, lang, priority }: { name: string; alt: string; lang: string; priority?: boolean }) {
  return <Image src={`${CODE_ASSETS}/${lang}-${name}.webp`} alt={alt} width={2000} height={1250} priority={priority} sizes="(max-width: 1240px) 100vw, 1180px" className="zc-shot" />;
}

function Trailer({ lang, c, sound }: { lang: string; c: CodeContent; sound: { on: string; off: string } }) {
  const ref = useRef<HTMLVideoElement>(null);
  const [muted, setMuted] = useState(true);
  const toggle = () => {
    const v = ref.current;
    if (!v) return;
    v.muted = !muted;
    // turning the sound on starts it over, so nobody hears it from the middle
    if (muted) { v.currentTime = 0; v.play().catch(() => undefined); }
    setMuted(!muted);
  };
  return (
    <div className="zc-window">
      <video ref={ref} src={`${CODE_ASSETS}/ad-${lang}.mp4`} poster={`${CODE_ASSETS}/ad-${lang}-poster.webp`} width={1920} height={1080} autoPlay muted loop playsInline preload="metadata" aria-label={c.video} />
      <button type="button" onClick={toggle} aria-label={muted ? sound.on : sound.off} title={muted ? sound.on : sound.off} data-cursor="button" className="zc-sound">
        {muted ? <VolumeX size={20} aria-hidden="true" /> : <Volume2 size={20} aria-hidden="true" />}
      </button>
    </div>
  );
}

function Services({ title, items }: { title: string; items: string[][] }) {
  return (
    <div className="zc-services">
      <h3>{title}</h3>
      <ul>
        {items.map(([logo, name]) => (
          <li key={logo}><span className="zc-logo" style={{ maskImage: `url(${CODE_ASSETS}/logos/${logo}.svg)`, WebkitMaskImage: `url(${CODE_ASSETS}/logos/${logo}.svg)` }} aria-hidden="true" /><span dir="ltr">{name}</span></li>
        ))}
      </ul>
    </div>
  );
}

export default function CodeLanding({ locale, c, release, platform }: { locale: LauncherLocale; c: CodeContent; release: CodeRelease | null; platform: Platform | null }) {
  const { devices, hero } = getLauncherContent(locale);
  const lang = locale === "ar" ? "ar" : "en";
  // an iPad says it is a Mac; only the browser itself can tell
  const mine = useSyncExternalStore(noChanges, () => detectPlatform(navigator.userAgent, navigator.maxTouchPoints), () => platform);
  const releases = `${CODE_REPO}/releases/latest`;
  const link = (p: Platform) => release?.files[PLATFORM_FILES[p][0]] ?? releases;

  return (
    <main className="zc" data-accent="home">
      <header className="zc-wrap zc-hero">
        <div>
          <p className="zc-name"><Image src="/assets/site/zo7al-code-icon.png" width={44} height={44} alt="" priority /><span dir="ltr">Zo7al Code</span></p>
          <h1>{CODE_TAGLINE[locale]}</h1>
        </div>
        <div className="zc-start">
          <p>{c.text}</p>
          <div className="zc-actions">
            <a href={mine ? link(mine) : "#install"} className="zc-button" data-cursor="button">{mine && <Logo platform={mine} />}{mine ? devices.download[mine] : devices.chooseDevice}</a>
            {mine && <a href="#install" className="zc-link" data-cursor="link">{devices.otherDevices}</a>}
          </div>
        </div>
      </header>

      <div className="zc-wrap"><Trailer lang={lang} c={c} sound={{ on: hero.soundOn, off: hero.soundOff }} /></div>

      {/* one request, from the words to the finished page */}
      <section className="zc-wrap zc-request" aria-labelledby="zc-look">
        <h2 id="zc-look">{c.look}</h2>
        <p className="zc-bubble" dir="auto">{c.request}</p>
        <ol>
          {(["ask", "changes", "result"] as const).map((k) => (
            <li key={k}>
              <div className="zc-words"><h3>{c.steps[k].title}</h3><p>{c.steps[k].text}</p></div>
              <div className="zc-window" data-shot={k}><Shot name={k === "result" ? "menu" : k} alt={c.steps[k].title} lang={lang} /></div>
            </li>
          ))}
        </ol>
      </section>

      <section className="zc-band" aria-labelledby="zc-phone">
        <div className="zc-wrap zc-phone">
          <div className="zc-words">
            <h2 id="zc-phone">{c.phone.title}</h2>
            <p>{c.phone.text}</p>
            <ul>{c.phone.points.map((p) => <li key={p}>{p}</li>)}</ul>
          </div>
          <div className="zc-phones">
            {["ask", "done"].map((n) => <Image key={n} src={`${CODE_ASSETS}/${lang}-phone-${n}.webp`} alt={n === "ask" ? c.steps.ask.title : c.phone.title} width={780} height={1688} sizes="(max-width: 640px) 45vw, 300px" />)}
          </div>
        </div>
      </section>

      <section className="zc-wrap zc-models" aria-labelledby="zc-models">
        <div className="zc-words"><h2 id="zc-models">{c.models.title}</h2><p>{c.models.text}</p><p>{c.models.free}</p></div>
        <div>
          <Services title={c.models.signIn} items={SIGN_IN} />
          <Services title={c.models.keys} items={KEYS} />
          <Services title={c.models.own} items={OWN} />
        </div>
      </section>

      <section className="zc-wrap zc-more" aria-labelledby="zc-more">
        <h2 id="zc-more">{c.more.title}</h2>
        <dl>{c.more.items.map((i) => <div key={i.title}><dt>{i.title}</dt><dd>{i.text}</dd></div>)}</dl>
      </section>

      <section id="install" className="zc-band" aria-labelledby="zc-install">
        <div className="zc-wrap zc-install">
          <h2 id="zc-install">{c.install.title}{release && <span dir="ltr">{release.version}</span>}</h2>
          <ul>
            {PLATFORMS.map((p) => (
              <li key={p} data-mine={p === mine || undefined}>
                <Logo platform={p} />
                <div><h3>{devices.names[p]}</h3><p>{c.install.requirement[p]}</p></div>
                <div className="zc-files">
                  {PLATFORM_FILES[p].map((f) => <a key={f} href={release?.files[f] ?? releases} className="zc-file" data-cursor="button">{devices.files[f] ?? devices.download[p]}</a>)}
                </div>
              </li>
            ))}
          </ul>
          <p className="zc-note">{c.install.unsigned}</p>
        </div>
      </section>

      <section id="faq" className="zc-wrap zc-faq" aria-labelledby="zc-faq">
        <h2 id="zc-faq">{c.faq.title}</h2>
        <div>{c.faq.items.map((i) => <details key={i.q}><summary data-cursor="button">{i.q}<ChevronDown size={20} aria-hidden="true" /></summary><p>{i.a}</p></details>)}</div>
      </section>

      <p className="zc-wrap zc-credit">{c.credit} <a href={CODE_REPO} target="_blank" rel="noopener noreferrer" data-cursor="link" dir="ltr">GitHub</a></p>
    </main>
  );
}
