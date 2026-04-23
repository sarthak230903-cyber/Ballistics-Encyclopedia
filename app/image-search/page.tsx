"use client";

import { useState, useCallback, useRef } from "react";
import { Firearm } from "@/lib/types";
import { BallisticDashboard } from "@/components/BallisticDashboard";
import { SpecGrid } from "@/components/SpecGrid";
import { Badge } from "@/components/ui/badge";
import { typeColor } from "@/lib/utils";
import Link from "next/link";

type IdentifyResult =
  | { matched: true; firearm: Firearm; confidence: number; identified: string }
  | {
    matched: false;
    identified: string | null;
    confidence: number;
    description?: string;
    caliber?: string;
    type?: string;
    manufacturer?: string;
  };

export default function ImageSearchPage() {
  const [preview, setPreview] = useState<string | null>(null);
  const [file, setFile] = useState<File | null>(null);
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<IdentifyResult | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [dragging, setDragging] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  const handleFile = (f: File) => {
    setFile(f);
    setResult(null);
    setError(null);
    const url = URL.createObjectURL(f);
    setPreview(url);
  };

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setDragging(false);
    const f = e.dataTransfer.files?.[0];
    if (f && f.type.startsWith("image/")) handleFile(f);
  }, []);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const f = e.target.files?.[0];
    if (f) handleFile(f);
  };

  const analyze = async () => {
    if (!file) return;
    setLoading(true);
    setError(null);
    setResult(null);
    try {
      const fd = new FormData();
      fd.append("image", file);
      const res = await fetch("/api/identify-gun", { method: "POST", body: fd });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error ?? "Unknown error");
      } else {
        setResult(data as IdentifyResult);
      }
    } catch {
      setError("Network error — please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-10 py-8">
      {/* Hero */}
      <section className="space-y-3 text-center">
        <div className="inline-flex items-center gap-2 rounded-full border border-accent/30 bg-accent/10 px-4 py-1.5 text-sm text-accent">
          <span className="animate-pulse">●</span> AI-Powered Vision Search
        </div>
        <h1 className="bg-gradient-to-r from-white via-zinc-200 to-zinc-400 bg-clip-text text-4xl font-extrabold tracking-tight text-transparent md:text-5xl">
          Identify Any Firearm
        </h1>
        <p className="mx-auto max-w-xl text-zinc-400">
          Upload a photo of a firearm and our AI will identify it and retrieve
          full ballistic specifications from our database instantly.
        </p>
      </section>

      {/* Upload Zone */}
      <section className="mx-auto max-w-2xl">
        <div
          onDragOver={(e) => { e.preventDefault(); setDragging(true); }}
          onDragLeave={() => setDragging(false)}
          onDrop={handleDrop}
          onClick={() => inputRef.current?.click()}
          className={`relative cursor-pointer rounded-2xl border-2 border-dashed p-10 text-center transition-all duration-300 ${dragging
              ? "border-accent bg-accent/10 scale-[1.01]"
              : "border-zinc-700 hover:border-zinc-500 hover:bg-zinc-900/40"
            }`}
        >
          <input
            ref={inputRef}
            type="file"
            accept="image/*"
            className="hidden"
            onChange={handleInputChange}
            id="gun-image-upload"
          />
          {preview ? (
            <div className="space-y-3">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={preview}
                alt="Uploaded firearm"
                className="mx-auto max-h-72 rounded-xl object-contain shadow-2xl"
              />
              <p className="text-sm text-zinc-400">Click or drag to change image</p>
            </div>
          ) : (
            <div className="space-y-3">
              <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-full border border-zinc-700 bg-zinc-900 text-4xl">
                🔍
              </div>
              <p className="text-lg font-medium text-zinc-200">Drop an image here</p>
              <p className="text-sm text-zinc-500">PNG, JPG, WEBP supported · Max 10MB</p>
            </div>
          )}
        </div>

        {file && !loading && (
          <button
            onClick={analyze}
            className="mt-4 w-full rounded-xl bg-accent py-3 text-sm font-bold text-black transition-all hover:bg-accent/90 hover:shadow-[0_0_24px_rgba(0,255,136,0.4)] active:scale-95"
          >
            ⚡ Identify Firearm with AI
          </button>
        )}

        {loading && (
          <div className="mt-4 overflow-hidden rounded-xl border border-accent/30 bg-zinc-900">
            <div className="animate-pulse-bar h-1 bg-gradient-to-r from-transparent via-accent to-transparent" />
            <div className="flex items-center gap-3 px-5 py-4">
              <div className="h-5 w-5 animate-spin rounded-full border-2 border-accent border-t-transparent" />
              <p className="text-sm text-zinc-300">
                Gemini Vision is analyzing your image…
              </p>
            </div>
          </div>
        )}

        {error && (
          <div className="mt-4 rounded-xl border border-red-500/40 bg-red-500/10 px-5 py-4 text-sm text-red-300">
            ⚠️ {error}
          </div>
        )}
      </section>

      {/* Results */}
      {result && (
        <section className="space-y-6">
          {result.matched ? (
            <MatchedResult firearm={result.firearm} confidence={result.confidence} identified={result.identified} uploadedImage={preview} />
          ) : (
            <UnmatchedResult result={result} />
          )}
        </section>
      )}

      {/* Tips */}
      {!result && !loading && (
        <section className="mx-auto max-w-2xl">
          <div className="grid gap-4 sm:grid-cols-3">
            {[
              { icon: "📸", title: "Clear Photo", desc: "Use a well-lit, in-focus image of the firearm" },
              { icon: "🔎", title: "Side Profile", desc: "Side or 3/4 view gives the best identification" },
              { icon: "⚡", title: "Instant Results", desc: "AI identifies and pulls ballistic data in seconds" },
            ].map((tip) => (
              <div key={tip.title} className="glass rounded-xl p-4 text-center">
                <div className="mb-2 text-2xl">{tip.icon}</div>
                <p className="text-sm font-semibold">{tip.title}</p>
                <p className="mt-1 text-xs text-zinc-500">{tip.desc}</p>
              </div>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}

function MatchedResult({
  firearm,
  confidence,
  identified,
  uploadedImage,
}: {
  firearm: Firearm;
  confidence: number;
  identified: string;
  uploadedImage: string | null;
}) {
  return (
    <div className="space-y-6">
      {/* Match Banner */}
      <div className="flex items-center gap-4 rounded-2xl border border-accent/40 bg-accent/5 px-6 py-4">
        <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full border border-accent/40 bg-accent/10 text-2xl">
          ✅
        </div>
        <div>
          <p className="text-sm text-zinc-400">Match found in database</p>
          <p className="text-xl font-bold text-accent">{identified}</p>
        </div>
        <div className="ml-auto text-right">
          <p className="text-xs text-zinc-500">Confidence</p>
          <p className="text-2xl font-extrabold text-accent">{confidence}%</p>
        </div>
      </div>

      {/* Header Card */}
      <div className="glass rounded-2xl p-6">
        <div className="grid gap-6 md:grid-cols-[2fr_1fr]">
          <div className="space-y-3">
            <h2 className="text-3xl font-extrabold">{firearm.name}</h2>
            <p className="text-zinc-400">{firearm.fullName}</p>
            <div className="flex flex-wrap gap-2">
              <Badge>{firearm.manufacturer}</Badge>
              <Badge className={typeColor(firearm.type)}>{firearm.type}</Badge>
              <Badge>{firearm.countryFlag} {firearm.countryOfOrigin}</Badge>
              <Badge>Est. {firearm.yearIntroduced}</Badge>
              <Badge>{firearm.caliber}</Badge>
            </div>
            <p className="text-sm text-zinc-400">{firearm.description}</p>
          </div>
          <div className="relative overflow-hidden rounded-xl border border-zinc-800 bg-zinc-900">
            {uploadedImage ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={uploadedImage} alt={firearm.name} className="h-full w-full object-contain p-3" />
            ) : (
              <div className="flex h-full min-h-[160px] items-center justify-center text-4xl">🔫</div>
            )}
          </div>
        </div>
      </div>

      <SpecGrid firearm={firearm} />
      <BallisticDashboard firearm={firearm} />

      <div className="flex gap-3">
        <Link
          href={`/explore/${firearm.id}`}
          className="rounded-xl bg-accent px-5 py-2.5 text-sm font-bold text-black hover:bg-accent/90"
        >
          View Full Profile →
        </Link>
        <Link
          href={`/compare?left=${firearm.id}`}
          className="rounded-xl border border-zinc-700 px-5 py-2.5 text-sm font-medium hover:border-accent/50 hover:text-accent"
        >
          Compare This Gun
        </Link>
      </div>
    </div>
  );
}

function UnmatchedResult({ result }: { result: Extract<IdentifyResult, { matched: false }> }) {
  if (!result.identified) {
    return (
      <div className="rounded-2xl border border-yellow-500/40 bg-yellow-500/5 px-6 py-8 text-center">
        <div className="mb-3 text-4xl">🤔</div>
        <p className="text-lg font-semibold text-yellow-300">No firearm detected</p>
        <p className="mt-2 text-sm text-zinc-400">
          {result.description ?? "The image does not appear to contain a firearm. Try a different image."}
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-4 rounded-2xl border border-yellow-500/30 bg-yellow-500/5 px-6 py-4">
        <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full border border-yellow-500/30 bg-yellow-500/10 text-2xl">
          🔍
        </div>
        <div>
          <p className="text-sm text-zinc-400">Identified but not in our database</p>
          <p className="text-xl font-bold text-yellow-300">{result.identified}</p>
        </div>
        <div className="ml-auto text-right">
          <p className="text-xs text-zinc-500">Confidence</p>
          <p className="text-2xl font-extrabold text-yellow-300">{result.confidence}%</p>
        </div>
      </div>

      <div className="glass rounded-2xl p-6">
        <h3 className="mb-4 text-lg font-semibold">AI-Generated Information</h3>
        <div className="grid gap-3 sm:grid-cols-3">
          {result.manufacturer && (
            <div className="rounded-lg border border-zinc-800 bg-zinc-900/60 p-3">
              <p className="text-xs text-zinc-500">Manufacturer</p>
              <p className="font-semibold">{result.manufacturer}</p>
            </div>
          )}
          {result.caliber && (
            <div className="rounded-lg border border-zinc-800 bg-zinc-900/60 p-3">
              <p className="text-xs text-zinc-500">Caliber</p>
              <p className="font-semibold">{result.caliber}</p>
            </div>
          )}
          {result.type && (
            <div className="rounded-lg border border-zinc-800 bg-zinc-900/60 p-3">
              <p className="text-xs text-zinc-500">Type</p>
              <p className="font-semibold">{result.type}</p>
            </div>
          )}
        </div>
        {result.description && (
          <p className="mt-4 text-sm text-zinc-400">{result.description}</p>
        )}
        <p className="mt-3 text-xs text-zinc-600">
          This firearm is not currently in our database. Browse our{" "}
          <Link href="/explore" className="text-accent underline">
            database
          </Link>{" "}
          to find similar firearms.
        </p>
      </div>
    </div>
  );
}
