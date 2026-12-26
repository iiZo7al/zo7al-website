import Image from 'next/image';
import { CalendarDays, Clapperboard, HelpCircle, AlertTriangle, Newspaper, ReceiptText, Rocket, UserRound, ShieldCheck, Link2, Images } from 'lucide-react';
import CommerceIcon from '@/components/ui/CommerceIcon';
import SolidIcon from '@/components/ui/SolidIcon';
import GrassBlockIcon from '@/components/ui/GrassBlockIcon';
import BrandIcon from '@/components/ui/BrandIcon';
import { searchResultIcon } from '@/lib/data/search-icons';

export default function SearchResultIcon({ entry }: { entry: { href: string; category?: string } }) {
  const icon = searchResultIcon(entry);
  if (icon === 'solar') return <Image src='/assets/site/solar-clan-logo.png' width={18} height={18} alt='' className='rounded object-contain'/>;
  if (icon === 'launcher') return <Image src='/assets/site/launcher-nav-icon.png' width={18} height={18} alt='' className='rounded object-contain'/>;
  if (icon === 'code') return <Image src='/assets/site/zo7al-code-icon.png' width={18} height={18} alt='' className='rounded object-cover'/>;
  if (icon === 'client') return <Image src='/assets/site/zo7al-client-icon.jpg' width={18} height={18} alt='' className='rounded object-cover'/>;
  if (icon === 'store' || icon === 'subscriptions') return <CommerceIcon name='shopping-bag' size={18}/>;
  if (icon === 'minecraft' || icon === 'fortnite') return <SolidIcon name={icon === 'minecraft' ? 'cube' : 'map'} size={18}/>;
  if (icon === 'player') return <GrassBlockIcon size={20}/>;
  if (icon === 'modrinth' || icon === 'curseforge') return <BrandIcon slug={icon} size={19}/>;
  if (icon === 'home' || icon === 'modpacks' || icon === 'socials' || icon === 'support') return <SolidIcon name={icon === 'modpacks' ? 'box' : icon === 'socials' ? 'share' : icon === 'support' ? 'headset' : 'home'} size={18}/>;
  const Icon = { game: Rocket, news: Newspaper, events: CalendarDays, orders: ReceiptText, applications: Clapperboard, gallery: Images, faq: HelpCircle, errors: AlertTriangle, account: UserRound, security: ShieldCheck, link: Link2 }[icon];
  return <Icon size={18} aria-hidden='true'/>;
}
