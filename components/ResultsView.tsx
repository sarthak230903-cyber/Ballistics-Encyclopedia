"use client";

import { Firearm } from "@/lib/types";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { typeColor } from "@/lib/utils";
import { SpecGrid } from "@/components/SpecGrid";
import { BallisticDashboard } from "@/components/BallisticDashboard";
import { FirearmImage } from "@/components/FirearmImage";

function getCompared(): string[] {
  if (typeof window === "undefined") return [];
  try {
    return JSON.parse(localStorage.getItem("ballisticlens-compare") || "[]") as string[];
  } catch {
    return [];
  }
}

export function ResultsView({ firearm, uploadedImage }: { firearm: Firearm; uploadedImage?: string | null }) {
  const addToCompare = () => {
    const items = getCompared();
    const merged = Array.from(new Set([...items, firearm.id])).slice(0, 2);
    localStorage.setItem("ballisticlens-compare", JSON.stringify(merged));
    window.alert("Added to comparison bar.");
  };

  return (
    <div className="space-y-6">
      <section className="glass rounded-xl p-5">
        <div className="grid gap-4 md:grid-cols-[2fr_1fr]">
          <div className="space-y-2">
            <h1 className="text-3xl font-bold">{firearm.name}</h1>
            <div className="flex flex-wrap gap-2">
              <Badge>{firearm.manufacturer}</Badge>
              <Badge className={typeColor(firearm.type)}>{firearm.type}</Badge>
              <Badge>{firearm.countryFlag} {firearm.countryOfOrigin}</Badge>
              <Badge>Introduced {firearm.yearIntroduced}</Badge>
            </div>
          </div>
          <div className="relative h-48 overflow-hidden rounded-lg border border-border">
            {uploadedImage ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={uploadedImage} alt={firearm.name} className="h-full w-full object-contain p-2" />
            ) : (
              <FirearmImage
                firearmId={firearm.id}
                firearmName={firearm.name}
                fallback={firearm.imageUrl}
                className="object-contain p-2"
              />
            )}
          </div>
        </div>
      </section>
      <SpecGrid firearm={firearm} />
      <BallisticDashboard firearm={firearm} />
      <div className="glass rounded-xl p-4">
        <Button onClick={addToCompare}>Add to Compare</Button>
      </div>
      <section className="glass rounded-xl p-5">
        <h2 className="mb-2 text-xl font-semibold">Description</h2>
        <p className="text-zinc-200">{firearm.description}</p>
        <p className="mt-2 text-sm text-muted">Common usage: {firearm.usage.join(", ")}</p>
      </section>
    </div>
  );
}
