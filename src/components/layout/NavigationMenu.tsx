"use client";

import Image from "next/image";
import Link from "next/link";
import { useLocale, useTranslations } from "next-intl";
import { ArrowUpRight, Award, Download, Gamepad2, History, KeyRound, ListChecks, MonitorPlay, Smartphone, Users } from "lucide-react";
import BrandIcon from "@/components/ui/BrandIcon";
import SolidIcon from "@/components/ui/SolidIcon";
import CommerceIcon from "@/components/ui/CommerceIcon";
import { SOCIALS } from "@/lib/data/site";
import { solarCopy } from "@/lib/data/solar-copy";
import { getLauncherContent, toLauncherLocale } from "@/components/launcher/content";
import { CODE_TAGLINE } from "@/components/code/tagline";
import { CODE_MENU } from "@/components/code/menu";

export type MenuKey = "solar" | "launcher" | "code" | "minecraft" | "fortnite" | "socials" | "support";
export const MENU_ICONS = { solar: "trophy", launcher: "box", code: "box", minecraft: "cube", fortnite: "map", socials: "share", support: "headset" } as const;
export function hasSubmenu(key: string): key is MenuKey {
  return key === "solar" || key === "launcher" || key === "code" || key === "minecraft" || key === "fortnite" || key === "socials" || key === "support";
}

const CODE_ICONS = { look: MonitorPlay, models: KeyRound, phone: Smartphone, features: ListChecks, install: Download };
function isCodeIcon(icon: string | null): icon is keyof typeof CODE_ICONS {
  return icon !== null && icon in CODE_ICONS;
}
function CodeIcon({ name }: { name: keyof typeof CODE_ICONS }) {
  const Icon = CODE_ICONS[name];
  return <Icon size={22} aria-hidden="true"/>;
}

export default function NavigationMenu({
  menu, id, pathname, onNavigate, compact = false,
}: {
  menu: MenuKey;
  id: string;
  pathname: string;
  onNavigate: () => void;
  compact?: boolean;
}) {
  const locale = useLocale();
  const sc = solarCopy(locale);
  const lc = getLauncherContent(locale);
  const cm = CODE_MENU[toLauncherLocale(locale)];
  const nav = useTranslations("nav");
  const hub = useTranslations("hub");
  const minecraft = useTranslations("minecraft");
  const modpacks = useTranslations("modpacks");
  const socials = useTranslations("socials");
  const fortnite = useTranslations("fortnite");
  const intro = menu === "solar" ? sc.heroText : menu === "launcher" ? lc.hero.text : menu === "code" ? cm.intro : menu === "fortnite" ? fortnite("text") : menu === "minecraft" ? minecraft("text") : menu === "socials" ? socials("text") : hub("supportIntro");
  const links: {href:string;label:string;description:string;icon:"trophy"|"users"|"award"|"cube"|"box"|"map"|"headset"|"store"|"launcher-icon"|"client-icon"|"code-icon"|keyof typeof CODE_ICONS|null;external?:boolean}[] = menu === "solar" ? [
    { href: "/solar", label: sc.heroTitle, description: sc.applyBtn, icon: "trophy" },
    { href: "/solar#divisions", label: sc.divisionsTitle, description: sc.divisionsEyebrow, icon: "users" },
    { href: "/solar#sponsor", label: sc.sponsorTitle, description: sc.sponsorName, icon: "award" },
    { href: "/solar#clan-map", label: sc.mapBtn, description: sc.mapTitle, icon: "map" },
  ] : menu === "launcher" ? [
    { href: "/launcher", label: "Zo7al Launcher", description: lc.hero.tagline, icon: "launcher-icon" },
    { href: "/launcher#client", label: "Zo7al Client", description: lc.client.title, icon: "client-icon" },
  ] : menu === "code" ? [
    { href: "/code", label: "Zo7al Code", description: CODE_TAGLINE[toLauncherLocale(locale)], icon: "code-icon" },
    { href: "/code#tour", label: cm.look[0], description: cm.look[1], icon: "look" },
    { href: "/code#models", label: cm.models[0], description: cm.models[1], icon: "models" },
    { href: "/code#phone", label: cm.phone[0], description: cm.phone[1], icon: "phone" },
    { href: "/code#features", label: cm.features[0], description: cm.features[1], icon: "features" },
    { href: "/code#install", label: cm.install[0], description: cm.install[1], icon: "install" },
  ] : menu === "fortnite" ? [
    {href:'/fortnite',label:fortnite('mapsNav'),description:fortnite('text'),icon:'map'},
    {href:'https://www.fortnite.com/item-shop',label:fortnite('codeNav',{code:'Zo7al'}),description:fortnite('itemShopCode'),icon:'store',external:true},
  ] : menu === "minecraft" ? [
    { href: "/minecraft", label: minecraft("title"), description: minecraft("connectText"), icon: "cube" as const },
    { href: "/modpacks", label: nav("modpacks"), description: modpacks("text"), icon: "box" as const },
  ] : [
    { href: "/support", label: hub("support"), description: hub("supportIntro"), icon: "headset" as const },
    { href: "/requests", label: hub("activity"), description: hub("activityIntro"), icon: null },
  ];

  return (
    <div id={id} className={`navigation-menu navigation-menu-${menu}${compact ? " navigation-menu-compact" : ""}`} aria-labelledby={`${id}-title`}>
      {!compact && <aside className="navigation-menu-intro">
        <span className="navigation-menu-symbol" aria-hidden="true">
          {menu === "minecraft" ? <Image src="/assets/site/server-logo.png" width={72} height={72} alt=""/> : menu === "solar" ? <Image src="/assets/site/solar-clan-logo.png" width={72} height={72} alt="" className="rounded-xl"/> : menu === "launcher" ? <Image src="/assets/site/launcher-nav-icon.png" width={54} height={54} alt="" className="object-contain"/> : menu === "code" ? <Image src="/assets/site/zo7al-code-mark.png" width={54} height={54} alt="" className="object-contain"/> : <SolidIcon name={MENU_ICONS[menu]} size={32}/>}
        </span>
        <p className="text-label">{menu === "solar" ? sc.heroEyebrow : menu === "launcher" ? lc.hero.eyebrow : "ZO7AL PROJECTS"}</p>
        <h2 id={`${id}-title`}>{menu === "launcher" ? "Zo7al Launcher" : menu === "code" ? "Zo7al Code" : nav(menu)}</h2>
        <p>{intro}</p>
        {menu === "socials" && <Link href="/socials#games-socials-title" onClick={onNavigate} className="navigation-games-link" data-cursor="link"><Gamepad2 size={18} aria-hidden="true"/>Zo7al Games<ArrowUpRight size={14} aria-hidden="true"/></Link>}
        {menu === "solar" && <Link href="/solar#socials" onClick={onNavigate} className="navigation-games-link" data-cursor="link"><SolidIcon name="share" size={16}/>{sc.socialsBtn}<ArrowUpRight size={14} aria-hidden="true"/></Link>}
      </aside>}
      {compact && <h3 id={`${id}-title`} className="sr-only">{nav(menu)}</h3>}
      <ul className="navigation-menu-links">
        {menu === "socials" ? (compact ? SOCIALS.filter(s => s.id !== "github").slice(0,4) : SOCIALS).map(social => <li key={social.id}>
          <a href={social.url} target="_blank" rel="noopener noreferrer" onClick={onNavigate} className="navigation-menu-link navigation-platform" data-cursor="link">
            <span className="navigation-link-icon"><BrandIcon slug={social.id} size={22}/></span>
            <span className="navigation-link-copy"><span className="navigation-link-title" dir="auto">{social.label}</span><span className="navigation-link-description" dir="auto">{social.handle}</span></span>
            <ArrowUpRight size={14} className="navigation-link-arrow" aria-hidden="true"/>
          </a>
        </li>) : links.map(item => <li key={item.href}>
          <Link href={item.href} target={item.external?'_blank':undefined} rel={item.external?'noopener noreferrer':undefined} onClick={onNavigate} aria-current={pathname === item.href ? "page" : undefined} className="navigation-menu-link" data-cursor="link">
            <span className="navigation-link-icon">{item.icon === "code-icon" ? <Image src="/assets/site/zo7al-code-app.png" width={44} height={44} alt="" className="navigation-link-icon-img navigation-link-icon-img-cover"/> : item.icon === "launcher-icon" ? <Image src="/assets/site/zo7al-client-icon.jpg" width={44} height={44} alt="" className="navigation-link-icon-img navigation-link-icon-img-cover"/> : item.icon === "client-icon" ? <Image src="/assets/site/launcher-nav-icon.png" width={44} height={44} alt="" className="navigation-link-icon-img navigation-link-icon-img-padded"/> : isCodeIcon(item.icon) ? <CodeIcon name={item.icon}/> : item.icon === "store" ? <CommerceIcon name="shopping-bag" size={23}/> : item.icon === "users" ? <Users size={22} aria-hidden="true"/> : item.icon === "award" ? <Award size={22} aria-hidden="true"/> : item.icon ? <SolidIcon name={item.icon} size={23}/> : <History size={23} aria-hidden="true"/>}</span>
            <span className="navigation-link-copy"><span className="navigation-link-title">{item.label}</span><span className="navigation-link-description">{item.description}</span></span>
            <ArrowUpRight size={17} className="navigation-link-arrow" aria-hidden="true"/>
          </Link>
        </li>)}
      </ul>
      {compact && menu === "socials" && <Link href="/socials" onClick={onNavigate} className="navigation-games-link" data-cursor="link">{hub("viewMore")}<ArrowUpRight size={14} aria-hidden="true"/></Link>}
    </div>
  );
}
