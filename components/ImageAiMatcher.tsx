"use client";

import Link from "next/link";
import { ChangeEvent, useMemo, useState } from "react";
import * as mobilenet from "@tensorflow-models/mobilenet";
import "@tensorflow/tfjs";
import { Firearm } from "@/lib/types";
import { Input } from "@/components/ui/input";
import { FirearmGrid } from "@/components/FirearmGrid";
import { matchesCategory } from "@/lib/utils";
import { Button } from "@/components/ui/button";

type AiMatch = {
  label: string;
  confidence: number;
};

function inferCategory(label: string): "Pistols" | "Rifles" | "Shotguns" | "SMGs" | "Snipers" | "All" {
  const lower = label.toLowerCase();
  if (lower.includes("revolver") || lower.includes("pistol") || lower.includes("handgun")) return "Pistols";
  if (lower.includes("shotgun")) return "Shotguns";
  if (lower.includes("rifle")) return "Rifles";
  if (lower.includes("machine gun") || lower.includes("submachine")) return "SMGs";
  return "All";
}

export function ImageAiMatcher({ firearms }: { firearms: Firearm[] }) {
  const [preview, setPreview] = useState<string | null>(null);
  const [matches, setMatches] = useState<AiMatch[]>([]);
  const [loading, setLoading] = useState(false);

  const detectedCategory = useMemo(() => {
    if (!matches[0]) return "All";
    return inferCategory(matches[0].label);
  }, [matches]);

  const aiSuggestedFirearms = useMemo(() => {
    return firearms.filter((item) => matchesCategory(detectedCategory, item)).slice(0, 8);
  }, [detectedCategory, firearms]);

  const analyze = async (file: File) => {
    const objectUrl = URL.createObjectURL(file);
    setPreview(objectUrl);
    setLoading(true);
    try {
      const img = new Image();
      img.src = objectUrl;
      await new Promise<void>((resolve, reject) => {
        img.onload = () => resolve();
        img.onerror = () => reject(new Error("Failed to load uploaded image."));
      });
      const model = await mobilenet.load();
      const predictions = await model.classify(img, 3);
      setMatches(predictions.map((p) => ({ label: p.className, confidence: p.probability })));
    } catch {
      setMatches([]);
    } finally {
      setLoading(false);
    }
  };

  const handleUpload = async (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;
    await analyze(file);
  };

  return (
    <div className="glass space-y-4 rounded-xl p-4">
      <h3 className="text-lg font-semibold">Upload & AI Match</h3>
      <p className="text-sm text-muted">
        Local on-device model analyzes your image and suggests likely firearm categories.
      </p>
      <Input type="file" accept="image/*" onChange={handleUpload} />
      {preview && (
        <>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={preview} alt="Uploaded firearm" className="h-56 w-full rounded-lg border border-border object-contain p-2" />
          <div className="rounded-lg border border-border bg-zinc-900/70 p-3 text-sm">
            {loading ? (
              <p>Analyzing image with local model...</p>
            ) : matches.length ? (
              <>
                <p className="font-semibold text-accent">
                  Top match: {matches[0].label} ({Math.round(matches[0].confidence * 100)}%)
                </p>
                <p className="mt-1 text-muted">Suggested category: {detectedCategory}</p>
                <p className="mt-3 font-medium">Likely firearms from database:</p>
              </>
            ) : (
              <p className="text-warning">Could not confidently classify this image. Try another image.</p>
            )}
          </div>
          {matches.length ? (
            <>
              <FirearmGrid firearms={aiSuggestedFirearms} />
              <div className="flex flex-wrap gap-2">
                {aiSuggestedFirearms.slice(0, 3).map((item) => (
                  <Link key={item.id} href={`/explore/${item.id}`}>
                    <Button variant="outline">Open {item.name}</Button>
                  </Link>
                ))}
              </div>
            </>
          ) : null}
        </>
      )}
    </div>
  );
}
