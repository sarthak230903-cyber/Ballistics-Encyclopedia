import { type ClassValue, clsx } from "clsx";
import { twMerge } from "tailwind-merge";
import { Firearm } from "@/lib/types";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export const categoryTabs = ["All", "Pistols", "Rifles", "Shotguns", "SMGs", "Snipers"] as const;

export function matchesCategory(category: (typeof categoryTabs)[number], firearm: Firearm) {
  if (category === "All") return true;
  if (category === "Pistols") return firearm.type === "Pistol";
  if (category === "Rifles") return firearm.type === "Assault Rifle" || firearm.type === "Battle Rifle";
  if (category === "Shotguns") return firearm.type === "Shotgun";
  if (category === "SMGs") return firearm.type === "SMG";
  return firearm.type === "Sniper Rifle";
}

export function typeColor(type: Firearm["type"]) {
  switch (type) {
    case "Assault Rifle":
    case "Battle Rifle":
      return "bg-green-500/20 text-green-300 border-green-400/30";
    case "Pistol":
      return "bg-blue-500/20 text-blue-300 border-blue-400/30";
    case "Shotgun":
      return "bg-amber-500/20 text-amber-300 border-amber-400/30";
    case "SMG":
      return "bg-purple-500/20 text-purple-300 border-purple-400/30";
    case "Sniper Rifle":
      return "bg-red-500/20 text-red-300 border-red-400/30";
    default:
      return "bg-zinc-500/20 text-zinc-300 border-zinc-400/30";
  }
}

export function parseDropToInches(value: string) {
  const normalized = value.replace(" in", "").replace("+", "");
  const parsed = Number.parseFloat(normalized);
  return Number.isNaN(parsed) ? 0 : parsed;
}
