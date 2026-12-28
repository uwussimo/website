import {
  Agreement01Icon,
  Fire02Icon,
  Rocket01Icon,
  StopCircleIcon,
  ViewOffSlashIcon,
} from "@hugeicons/core-free-icons";

/** Each startup status's icon and colour, shared by the filter and the cards. */
export const statusStyles: Record<
  string,
  { icon: typeof Rocket01Icon; color: string }
> = {
  building: { icon: Fire02Icon, color: "#f97316" },
  active: { icon: Rocket01Icon, color: "#22c55e" },
  stealth: { icon: ViewOffSlashIcon, color: "#8b5cf6" },
  discontinued: { icon: StopCircleIcon, color: "#ef4444" },
  acquired: { icon: Agreement01Icon, color: "#3b82f6" },
};
