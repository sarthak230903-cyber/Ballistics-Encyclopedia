"use client";

import Fuse, { type IFuseOptions } from "fuse.js";
import { Firearm } from "@/lib/types";

const options: IFuseOptions<Firearm> = {
  keys: ["name", "fullName", "manufacturer", "caliber", "type"],
  threshold: 0.3,
  includeScore: true,
  minMatchCharLength: 2
};

export function createFirearmFuse(firearms: Firearm[]) {
  return new Fuse(firearms, options);
}

export function searchFirearms(fuse: Fuse<Firearm>, query: string) {
  if (!query.trim()) return [];
  return fuse.search(query, { limit: 5 }).map((result) => result.item);
}
