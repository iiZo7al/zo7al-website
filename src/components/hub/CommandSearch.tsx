"use client";
import { useEffect,useRef,useState } from "react";
import { usePathname,useRouter } from "next/navigation";
import { useLocale,useTranslations } from "next-intl";
import DetailsDialog from "@/components/ui/DetailsDialog";
import SearchIcon from "@/components/ui/SearchIcon";
import SearchResultIcon from './SearchResultIcon';
import { getLauncherContent, toLauncherLocale, SHOWCASE_ORDER } from "@/components/launcher/content";
import { CODE_TAGLINE } from "@/components/code/tagline";
import { PLATFORMS } from "@/components/launcher/releases";
import { solarCopy } from "@/lib/data/solar-copy";
import { getSolarFaq } from "@/lib/data/solar-faq";
type Entry={title:string;href:string;keywords?:string;category?:string};
const normalize=(s:string)=>s.normalize("NFKD").replace(/[\u0300-\u036f\u064b-\u065f]/g,"").toLocaleLowerCase();
export function SearchTrigger() {
  const t=useTranslations("hub");
  return <button type="button" className="nav-search-trigger" data-cursor="link" aria-label={t("search")} title={t("search")+" · Ctrl + K"} aria-haspopup="dialog" onClick={()=>window.dispatchEvent(new Event("zo7al-search"))}><SearchIcon size={17}/></button>;
}
export default function CommandSearch() {
  const t=useTranslations("hub"),nav=useTranslations("nav"),faq=useTranslations("faq"),locale=useLocale(),path=usePathname(),router=useRouter();
  const [open,setOpen]=useState(false),[query,setQuery]=useState(""),[remote,setRemote]=useState<Entry[]>([]),[active,setActive]=useState(0),[loading,setLoading]=useState(false);
  const input=useRef<HTMLInputElement>(null);
  useEffect(()=>{
    const allowed=()=>path!=="/game"&&!document.documentElement.classList.contains("space-flight-active");
    const show=()=>{if(allowed()){setOpen(true);setQuery("");setActive(0);}};
    const key=(e:KeyboardEvent)=>{if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==="k"&&allowed()){e.preventDefault();show();}};
    window.addEventListener("keydown",key);window.addEventListener("zo7al-search",show);
    return()=>{window.removeEventListener("keydown",key);window.removeEventListener("zo7al-search",show);};
  },[path]);
  useEffect(()=>{
    if(!open)return;
    input.current?.focus();
    const c=new AbortController();
    queueMicrotask(()=>{if(!c.signal.aborted)setLoading(true);});
    void fetch("/api/hub/search?locale="+locale,{signal:c.signal}).then(r=>r.json()).then(data=>{if(!c.signal.aborted)setRemote(Array.isArray(data.items)?data.items:[]);}).catch(()=>{}).finally(()=>{if(!c.signal.aborted)setLoading(false);});
    return()=>c.abort();
  },[open,locale]);
  useEffect(()=>{if(open)document.getElementById(`search-result-${active}`)?.scrollIntoView({block:"nearest"});},[open,active]);
  const lc = getLauncherContent(locale);
  const sc = solarCopy(locale);
  const solarFaq = getSolarFaq(locale);
  const entries:Entry[]=[
    ...(["home","solar","launcher","minecraft","modpacks","fortnite","socials","support","store"] as const).map(key=>({title:nav(key),href:key==="home"?"/":"/"+key,keywords:key})),
    ...([{key:"news",href:"/#news"},{key:"events",href:"/minecraft#events"},{key:"player",href:"/account?tab=player"},{key:"activity",href:"/requests?tab=orders"},{key:"applications",href:"/requests?tab=applications"}]).map(({key,href})=>({title:t(key),href,keywords:key})),
    {title:"Space Run",href:"/game",keywords:"game rocket"},
    {title:t("commonErrorsTitle"),href:"/support?tab=errors#common-errors",keywords:"errors حلول مشاكل"},
    // Zo7al Launcher & Zo7al Client
    {title:"Zo7al Launcher",href:"/launcher",keywords:`launcher minecraft java zo7al ${lc.hero.tagline} ${lc.meta.description} ${lc.highlights.join(" ")}`,category:nav("launcher")},
    {title:"Zo7al Code",href:"/code",keywords:`code ai agent programming coding برمجة ذكاء اصطناعي كود ${CODE_TAGLINE[toLauncherLocale(locale)]}`,category:"Zo7al Code"},
    {title:"Zo7al Client",href:"/launcher#client",keywords:`client mods zo7al ${lc.client.title} ${lc.client.text} ${lc.client.categories.join(" ")}`,category:"Zo7al Client"},
    {title:lc.devices.release.title,href:"/launcher#new",keywords:`launcher 2.0 ${lc.devices.release.eyebrow} ${lc.devices.release.text}`,category:"Zo7al Launcher"},
    ...lc.devices.release.cards.map(card=>({title:card.title,href:"/launcher#new",keywords:`launcher ${card.text}`,category:"Zo7al Launcher"})),
    ...PLATFORMS.map(p=>({title:`Zo7al Launcher — ${lc.devices.names[p]}`,href:"/launcher#install",keywords:`download install ${p} ${lc.devices.download[p]} ${lc.devices.requirement[p]}`,category:"Zo7al Launcher"})),
    {title:lc.whatsNew.bedrock.title,href:"/launcher#bedrock",keywords:`launcher bedrock بيدروك ${lc.whatsNew.bedrock.text} ${lc.whatsNew.bedrock.groups.map(g=>g.title+" "+g.text).join(" ")}`,category:"Zo7al Launcher"},
    ...lc.whatsNew.cards.map(card=>({title:card.title,href:"/launcher#bedrock",keywords:`launcher ${card.text}`,category:"Zo7al Launcher"})),
    {title:lc.features.title,href:"/launcher#features",keywords:`${lc.features.eyebrow} ${lc.features.text}`,category:"Zo7al Launcher"},
    ...lc.features.items.map(item=>({title:item.title,href:"/launcher#features",keywords:`launcher ${item.text}`,category:"Zo7al Launcher"})),
    {title:lc.showcase.title,href:"/launcher#tour",keywords:`tour screenshots ${lc.showcase.text}`,category:"Zo7al Launcher"},
    ...SHOWCASE_ORDER.map(key=>({title:lc.showcase.tabs[key].label+" — "+lc.showcase.tabs[key].title,href:"/launcher#tour",keywords:`launcher ${lc.showcase.tabs[key].text}`,category:"Zo7al Launcher"})),
    ...(Object.values(lc.client.cards)).map(card=>({title:card.title,href:"/launcher#client",keywords:`zo7al client ${card.text}`,category:"Zo7al Client"})),
    {title:lc.handoff.title,href:"/launcher#handoff",keywords:`launcher client ${lc.handoff.text} ${lc.handoff.points.join(" ")}`,category:"Zo7al Launcher"},
    {title:lc.install.title,href:"/launcher#install",keywords:`download install windows java ${lc.install.steps.map(s=>s.title+" "+s.text).join(" ")}`,category:"Zo7al Launcher"},
    ...lc.faq.items.map(item=>({title:item.q,href:"/launcher#faq",keywords:`launcher ${item.a}`,category:lc.faq.title})),
    // Solar Clan (all public sections)
    {title:sc.heroTitle,href:"/solar",keywords:`solar clan ${sc.heroEyebrow} ${sc.heroText}`,category:"Solar"},
    {title:sc.divisionsTitle,href:"/solar#divisions",keywords:`solar ${sc.divisionsEyebrow}`,category:"Solar"},
    {title:sc.sponsorTitle,href:"/solar#sponsor",keywords:`solar ${sc.sponsorName}`,category:"Solar"},
    {title:sc.mapTitle,href:"/solar#clan-map",keywords:`solar ${sc.mapBtn}`,category:"Solar"},
    ...solarFaq.items.map(item=>({title:item.q,href:"/solar#faq",keywords:`solar ${item.a}`,category:solarFaq.title})),
    ...(faq.raw("items") as {q:string;a:string}[]).map(item=>({title:item.q,href:"/support?tab=faq#faq",keywords:item.a,category:faq("title")})),
    ...remote.filter(item=>!item.href.startsWith("/dashboard")&&!item.href.startsWith("/admin"))
  ];
  const search=normalize(query.trim());
  const results=entries.filter(item=>!search||normalize(item.title+" "+(item.keywords??"")).includes(search)).slice(0,25);
  const go=(href:string)=>{setOpen(false);router.push(href);};
  if(!open)return null;
  return <DetailsDialog className="search-dialog" title={t("search")} onClose={()=>setOpen(false)}><div className="hub-command"><label htmlFor="global-search" className="sr-only">{t("search")}</label><input ref={input} id="global-search" type="search" value={query} onChange={e=>{setQuery(e.target.value);setActive(0);}} placeholder={t("searchPlaceholder")} className="hub-search-input" role="combobox" aria-expanded="true" aria-controls="global-search-results" aria-autocomplete="list" aria-activedescendant={results.length?`search-result-${Math.min(active,results.length-1)}`:undefined} onKeyDown={e=>{if(e.key==="ArrowDown"){e.preventDefault();setActive(v=>results.length?(v+1)%results.length:0);}if(e.key==="ArrowUp"){e.preventDefault();setActive(v=>results.length?(v-1+results.length)%results.length:0);}if(e.key==="Enter"&&results.length){e.preventDefault();go(results[Math.min(active,results.length-1)].href);}}}/><div id="global-search-results" role="listbox" aria-label={t("search")} className="hub-command-list">{results.map((item,index)=><button key={item.href+":"+index} id={`search-result-${index}`} type="button" role="option" aria-selected={index===Math.min(active,results.length-1)} className="hub-command-item text-start" onMouseEnter={()=>setActive(index)} onClick={()=>go(item.href)}><span className="search-result-symbol" aria-hidden="true"><SearchResultIcon entry={item}/></span><span dir="auto">{item.title}</span>{item.category&&<small dir="auto">{item.category}</small>}</button>)}{!results.length&&<p className="hub-muted">{faq("noResults")}</p>}</div>{loading&&<p className="hub-muted mt-3" role="status">{t("loading")}</p>}</div></DetailsDialog>;
}
