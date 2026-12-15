import {
  BadgeCheck,
  Calculator,
  CalendarDays,
  ChefHat,
  Clock,
  Droplet,
  Dumbbell,
  Egg,
  Flame,
  Heart,
  Leaf,
  MapPin,
  MessageCircle,
  Package,
  Pause,
  RefreshCw,
  Salad,
  Scale,
  ShieldCheck,
  Soup,
  Sparkles,
  Star,
  Timer,
  Truck,
  Utensils,
  Wheat,
  type LucideIcon,
} from "lucide-react";
import { cn } from "../lib/cn";

/**
 * Interface icons chosen in the dashboard (names from ICON_OPTIONS in
 * @salora/cms/sections). Lucide is the icon set of the Astryx neutral theme,
 * so section icons match the components. 1.75 stroke at 20/24px keeps them
 * visually as heavy as the Poppins body text.
 */
const ICONS: Record<string, LucideIcon> = {
  truck: Truck,
  clock: Clock,
  timer: Timer,
  pause: Pause,
  calendar: CalendarDays,
  refresh: RefreshCw,
  leaf: Leaf,
  salad: Salad,
  soup: Soup,
  utensils: Utensils,
  "chef-hat": ChefHat,
  flame: Flame,
  scale: Scale,
  calculator: Calculator,
  dumbbell: Dumbbell,
  wheat: Wheat,
  droplet: Droplet,
  egg: Egg,
  package: Package,
  "shield-check": ShieldCheck,
  "badge-check": BadgeCheck,
  heart: Heart,
  sparkles: Sparkles,
  "map-pin": MapPin,
  message: MessageCircle,
  star: Star,
};

export function Icon({ name, className, fallback = "sparkles" }: { name?: string | null; className?: string; fallback?: string }) {
  const Component = (name && ICONS[name]) || ICONS[fallback];
  if (!Component) return null;
  return <Component aria-hidden="true" strokeWidth={1.75} className={cn("size-5 shrink-0", className)} />;
}

/** An icon in a soft round badge: the one icon treatment used in sections. */
export function IconBadge({
  name,
  tone = "brand",
  size = "md",
  className,
}: {
  name?: string | null;
  tone?: "brand" | "light" | "gold";
  size?: "sm" | "md" | "lg";
  className?: string;
}) {
  return (
    <span
      aria-hidden="true"
      className={cn(
        "inline-flex shrink-0 items-center justify-center rounded-full",
        size === "sm" && "size-8",
        size === "md" && "size-11",
        size === "lg" && "size-14",
        tone === "brand" && "bg-brand/8 text-brand",
        tone === "light" && "bg-white/12 text-on-brand",
        tone === "gold" && "bg-gold/10 text-gold",
        className,
      )}
    >
      <Icon name={name} className={size === "sm" ? "size-4" : size === "lg" ? "size-6" : "size-5"} />
    </span>
  );
}
