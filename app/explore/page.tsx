"use client";

import { useMemo, useState } from "react";
import firearmsData from "@/data/firearms.json";
import { Firearm } from "@/lib/types";
import { matchesCategory } from "@/lib/utils";
import { SearchBar } from "@/components/SearchBar";
import { CategoryFilter } from "@/components/CategoryFilter";
import { FirearmGrid } from "@/components/FirearmGrid";
import { ImageAiMatcher } from "@/components/ImageAiMatcher";

const firearms = firearmsData as Firearm[];

export default function ExplorePage() {
  const [category, setCategory] = useState<"All" | "Pistols" | "Rifles" | "Shotguns" | "SMGs" | "Snipers">("All");
  const filtered = useMemo(() => firearms.filter((item) => matchesCategory(category, item)), [category]);

  return (
    <div className="space-y-8 py-6">
      <section className="space-y-3">
        <h1 className="text-3xl font-bold">Explore & Analyze</h1>
        <SearchBar firearms={firearms} />
      </section>

      <section className="space-y-4">
        <h2 className="text-xl font-semibold">Browse by Category</h2>
        <CategoryFilter active={category} onChange={setCategory} />
        <FirearmGrid firearms={filtered} />
      </section>

      <ImageAiMatcher firearms={firearms} />
    </div>
  );
}
