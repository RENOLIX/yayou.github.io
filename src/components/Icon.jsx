// Icônes du site : jeu Lucide (SVG, trait fin et régulier), un seul style partout.
import {
  ArrowRight, Banknote, Check, ChevronDown, ChevronLeft, ChevronRight, Gift, Heart, House,
  Menu, MessageCircle, Minus, Pause, Phone, Play, Plus, Ruler, Search, ShieldCheck, ShoppingBag,
  SlidersHorizontal, Snowflake, Sparkles, Store, Trash2, Truck, User, X,
} from 'lucide-react';

const ICONS = {
  menu: Menu,
  search: Search,
  user: User,
  bag: ShoppingBag,
  heart: Heart,
  close: X,
  chevronRight: ChevronRight,
  chevronLeft: ChevronLeft,
  chevronDown: ChevronDown,
  plus: Plus,
  minus: Minus,
  trash: Trash2,
  snow: Snowflake,
  truck: Truck,
  cash: Banknote,
  check: Check,
  pause: Pause,
  play: Play,
  arrowRight: ArrowRight,
  home: House,
  store: Store,
  gift: Gift,
  phone: Phone,
  chat: MessageCircle,
  shield: ShieldCheck,
  filter: SlidersHorizontal,
  ruler: Ruler,
  sparkle: Sparkles,
};

// Lucide ne fournit plus les logos de marques : tracés simples pour les deux réseaux.
const BRANDS = {
  instagram: <><rect x="3" y="3" width="18" height="18" rx="5" /><circle cx="12" cy="12" r="4" /><circle cx="17.5" cy="6.5" r=".5" fill="currentColor" /></>,
  facebook: <path d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z" />,
};

export default function Icon({ name, size = 22, stroke = 1.5, className, title, filled = false }) {
  const a11y = title ? { role: 'img', 'aria-label': title } : { 'aria-hidden': true };
  const Lucide = ICONS[name];
  if (Lucide) {
    return <Lucide className={className} size={size} strokeWidth={stroke} fill={filled ? 'currentColor' : 'none'} {...a11y} />;
  }
  return (
    <svg className={className} width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor"
      strokeWidth={stroke} strokeLinecap="round" strokeLinejoin="round" {...a11y}>
      {BRANDS[name]}
    </svg>
  );
}
