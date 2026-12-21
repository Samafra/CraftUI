import { ArrowRight, CalendarDays, Check, CheckCircle2, ChevronDown, ChevronLeft, ChevronRight, ChevronUp,
  Layers3, Plus, Pencil, Trash2, Search, X, Menu, Settings, Info, TriangleAlert, CircleX,
  Moon, Sun, Monitor, House, Download, ExternalLink, Filter, RefreshCw, Eye, EyeOff } from "lucide-react";
import {craftIconSizes} from "@craftui/tokens";
import type {CraftIconSize} from "@craftui/tokens";
export type {CraftIconSize} from "@craftui/tokens";

const registry = {
  "arrow-right": ArrowRight, calendar: CalendarDays, check: Check, "check-circle": CheckCircle2,
  "chevron-down": ChevronDown, "chevron-left": ChevronLeft, "chevron-right": ChevronRight,
  "chevron-up": ChevronUp, layers: Layers3, add: Plus, edit: Pencil, delete: Trash2,
  search: Search, close: X, menu: Menu, settings: Settings, info: Info, warning: TriangleAlert,
  error: CircleX, moon: Moon, sun: Sun, monitor: Monitor, home: House, download: Download,
  "external-link": ExternalLink, filter: Filter, refresh: RefreshCw, eye: Eye, "eye-off": EyeOff,
} as const;

export type CraftIconName = keyof typeof registry;
export const craftIconNames: readonly CraftIconName[] = Object.freeze(Object.keys(registry) as CraftIconName[]);
export interface CraftIconProps {
  name: CraftIconName;
  size?: number | CraftIconSize;
  /** Without a label the icon is decorative; label the surrounding control instead. */
  label?: string;
  className?: string;
}
export function CraftIcon({name, size = "medium", label, className}: CraftIconProps) {
  const Icon = registry[name];
  return <Icon size={typeof size === "number" ? size : craftIconSizes[size]} className={className}
    focusable="false" aria-hidden={label ? undefined : true} role={label ? "img" : undefined} aria-label={label}/>;
}
