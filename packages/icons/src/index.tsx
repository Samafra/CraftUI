import { ArrowRight, CalendarDays, Check, CheckCircle2, ChevronDown, ChevronLeft, ChevronRight, Layers3 } from "lucide-react";

const registry = {
  "arrow-right": ArrowRight,
  calendar: CalendarDays,
  check: Check,
  "check-circle": CheckCircle2,
  "chevron-down": ChevronDown,
  "chevron-left": ChevronLeft,
  "chevron-right": ChevronRight,
  layers: Layers3,
} as const;

export type CraftIconName = keyof typeof registry;
export interface CraftIconProps {
  name: CraftIconName;
  size?: number;
  /** Without a label the icon is decorative; label the surrounding control instead. */
  label?: string;
  className?: string;
}
export function CraftIcon({name, size = 20, label, className}: CraftIconProps) {
  const Icon = registry[name];
  return <Icon size={size} className={className} aria-hidden={label ? undefined : true}
    role={label ? "img" : undefined} aria-label={label}/>;
}
