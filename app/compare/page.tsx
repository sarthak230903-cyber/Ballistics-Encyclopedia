"use client";

import { useMemo, useState, useEffect, Suspense } from "react";
import { useSearchParams } from "next/navigation";
import firearmsData from "@/data/firearms.json";
import { Firearm } from "@/lib/types";
import { typeColor } from "@/lib/utils";
import {
  RadarChart,
  Radar,
  PolarGrid,
  PolarAngleAxis,
  ResponsiveContainer,
  Tooltip,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Legend,
} from "recharts";
import Link from "next/link";
import { Badge } from "@/components/ui/badge";

const firearms = firearmsData as Firearm[];

function normalize(value: number, max: number) {
  return Math.min(100, Math.round((value / max) * 100));
}

const MAXES = {
  velocity: 1200,
  energy: 16000,
  range: 2000,
  magazine: 100,
  rof: 1200,
  penetration: 10,
};

function radarData(f: Firearm) {
  return [
    { metric: "Velocity", value: normalize(f.ballistics.muzzleVelocityNum, MAXES.velocity) },
    { metric: "Energy", value: normalize(f.ballistics.muzzleEnergyNum, MAXES.energy) },
    { metric: "Range", value: normalize(f.ballistics.effectiveRangeNum, MAXES.range) },
    { metric: "Magazine", value: normalize(f.magazineCapacityNum, MAXES.magazine) },
    { metric: "Rate of Fire", value: normalize(f.ballistics.rateOfFireNum, MAXES.rof) },
    { metric: "Penetration", value: normalize(f.ballistics.penetrationRating, MAXES.penetration) },
  ];
}

function StatBar({
  label,
  leftVal,
  rightVal,
  leftName,
  rightName,
  unit,
}: {
  label: string;
  leftVal: number;
  rightVal: number;
  leftName: string;
  rightName: string;
  unit: string;
}) {
  const max = Math.max(leftVal, rightVal, 1);
  const leftPct = (leftVal / max) * 100;
  const rightPct = (rightVal / max) * 100;
  const leftWins = leftVal > rightVal;
  const rightWins = rightVal > leftVal;

  return (
    <div className="space-y-1.5">
      <div className="flex items-center justify-between text-xs text-zinc-400">
        <span className={leftWins ? "font-bold text-[#00ff88]" : ""}>{leftVal.toLocaleString()} {unit}</span>
        <span className="font-medium text-zinc-200">{label}</span>
        <span className={rightWins ? "font-bold text-[#60a5fa]" : ""}>{rightVal.toLocaleString()} {unit}</span>
      </div>
      <div className="flex gap-1">
        {/* Left bar (fills from right) */}
        <div className="flex flex-1 justify-end overflow-hidden rounded-l-full bg-zinc-800">
          <div
            className="h-2 rounded-l-full bg-gradient-to-l from-[#00ff88] to-[#00cc6a] transition-all duration-700"
            style={{ width: `${leftPct}%` }}
          />
        </div>
        {/* Right bar */}
        <div className="flex flex-1 overflow-hidden rounded-r-full bg-zinc-800">
          <div
            className="h-2 rounded-r-full bg-gradient-to-r from-[#3b82f6] to-[#60a5fa] transition-all duration-700"
            style={{ width: `${rightPct}%` }}
          />
        </div>
      </div>
      <div className="flex justify-between text-[10px] text-zinc-600">
        <span>{leftName}</span>
        <span>{rightName}</span>
      </div>
    </div>
  );
}

function GunSelector({
  value,
  onChange,
  exclude,
  color,
  label,
}: {
  value: string;
  onChange: (id: string) => void;
  exclude: string;
  color: string;
  label: string;
}) {
  const [search, setSearch] = useState("");
  const [open, setOpen] = useState(false);

  const filtered = useMemo(() => {
    const q = search.toLowerCase();
    return firearms.filter(
      (f) => f.id !== exclude && (f.name.toLowerCase().includes(q) || f.type.toLowerCase().includes(q))
    ).slice(0, 10);
  }, [search, exclude]);

  const selected = firearms.find((f) => f.id === value);

  return (
    <div className="relative">
      <p className="mb-2 text-xs font-semibold uppercase tracking-widest" style={{ color }}>
        {label}
      </p>
      <button
        onClick={() => setOpen((v) => !v)}
        className="flex w-full items-center gap-3 rounded-xl border border-zinc-700 bg-zinc-900 px-4 py-3 text-left transition-all hover:border-zinc-500"
      >
        <span className="text-xl">🔫</span>
        <div className="flex-1 overflow-hidden">
          <p className="truncate text-sm font-bold">{selected?.name ?? "Select firearm"}</p>
          {selected && <p className="truncate text-xs text-zinc-500">{selected.type} · {selected.caliber}</p>}
        </div>
        <span className="text-zinc-500">{open ? "▲" : "▼"}</span>
      </button>

      {open && (
        <div className="absolute z-50 mt-1 w-full overflow-hidden rounded-xl border border-zinc-700 bg-zinc-900 shadow-2xl">
          <div className="border-b border-zinc-800 p-2">
            <input
              autoFocus
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search firearms…"
              className="w-full rounded-lg bg-zinc-800 px-3 py-2 text-sm outline-none placeholder:text-zinc-500"
            />
          </div>
          <div className="max-h-60 overflow-y-auto">
            {filtered.map((f) => (
              <button
                key={f.id}
                onClick={() => { onChange(f.id); setOpen(false); setSearch(""); }}
                className={`flex w-full items-center gap-3 px-4 py-2.5 text-left text-sm transition-colors hover:bg-zinc-800 ${f.id === value ? "bg-zinc-800" : ""}`}
              >
                <span className="text-base">🔫</span>
                <div>
                  <p className="font-medium">{f.name}</p>
                  <p className="text-xs text-zinc-500">{f.type} · {f.caliber}</p>
                </div>
              </button>
            ))}
            {filtered.length === 0 && (
              <p className="px-4 py-3 text-sm text-zinc-500">No firearms found</p>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

function WinnerBadge({ left, right, leftVal, rightVal, lowerWins = false }: {
  left: Firearm; right: Firearm; leftVal: number; rightVal: number; lowerWins?: boolean;
}) {
  if (leftVal === rightVal) return <span className="rounded-full bg-zinc-700 px-2 py-0.5 text-xs">Tie</span>;
  const leftWins = lowerWins ? leftVal < rightVal : leftVal > rightVal;
  const winner = leftWins ? left : right;
  const color = leftWins ? "text-[#00ff88] bg-[#00ff88]/10 border-[#00ff88]/30" : "text-[#60a5fa] bg-[#60a5fa]/10 border-[#60a5fa]/30";
  return (
    <span className={`rounded-full border px-2 py-0.5 text-xs font-bold ${color}`}>
      {winner.name} wins
    </span>
  );
}

function CompareContent() {
  const params = useSearchParams();
  const initialLeft = params.get("left") ?? firearms[0]?.id ?? "";
  const initialRight = params.get("right") ?? firearms[1]?.id ?? "";

  const [leftId, setLeftId] = useState(initialLeft);
  const [rightId, setRightId] = useState(initialRight);
  const [tab, setTab] = useState<"stats" | "chart" | "table">("stats");

  useEffect(() => {
    if (params.get("left")) setLeftId(params.get("left")!);
    if (params.get("right")) setRightId(params.get("right")!);
  }, [params]);

  const left = useMemo(() => firearms.find((f) => f.id === leftId), [leftId]);
  const right = useMemo(() => firearms.find((f) => f.id === rightId), [rightId]);

  const combinedRadar = useMemo(() => {
    if (!left || !right) return [];
    const l = radarData(left);
    const r = radarData(right);
    return l.map((item, i) => ({ ...item, [left.name]: item.value, [right.name]: r[i].value }));
  }, [left, right]);

  const barData = useMemo(() => {
    if (!left || !right) return [];
    return [
      { name: "Velocity (m/s)", [left.name]: left.ballistics.muzzleVelocityNum, [right.name]: right.ballistics.muzzleVelocityNum },
      { name: "Eff. Range (m)", [left.name]: left.ballistics.effectiveRangeNum, [right.name]: right.ballistics.effectiveRangeNum },
      { name: "Magazine", [left.name]: left.magazineCapacityNum, [right.name]: right.magazineCapacityNum },
      { name: "Weight (kg)", [left.name]: left.weightKg, [right.name]: right.weightKg },
    ];
  }, [left, right]);

  const tableRows = useMemo(() => {
    if (!left || !right) return [];
    return [
      { label: "Full Name", lv: left.fullName, rv: right.fullName, type: "text" },
      { label: "Manufacturer", lv: left.manufacturer, rv: right.manufacturer, type: "text" },
      { label: "Country", lv: `${left.countryFlag} ${left.countryOfOrigin}`, rv: `${right.countryFlag} ${right.countryOfOrigin}`, type: "text" },
      { label: "Year Introduced", lv: String(left.yearIntroduced), rv: String(right.yearIntroduced), type: "text" },
      { label: "Caliber", lv: left.caliber, rv: right.caliber, type: "text" },
      { label: "Action", lv: left.action, rv: right.action, type: "text" },
      { label: "Weight", lv: left.weight, rv: right.weight, type: "text" },
      { label: "Barrel Length", lv: left.barrelLength, rv: right.barrelLength, type: "text" },
      { label: "Overall Length", lv: left.overallLength, rv: right.overallLength, type: "text" },
      { label: "Magazine Capacity", lv: left.magazineCapacity, rv: right.magazineCapacity, type: "text" },
      { label: "Muzzle Velocity", lv: left.ballistics.muzzleVelocity, rv: right.ballistics.muzzleVelocity, type: "text" },
      { label: "Muzzle Energy", lv: left.ballistics.muzzleEnergy, rv: right.ballistics.muzzleEnergy, type: "text" },
      { label: "Effective Range", lv: left.ballistics.effectiveRange, rv: right.ballistics.effectiveRange, type: "text" },
      { label: "Max Range", lv: left.ballistics.maxRange, rv: right.ballistics.maxRange, type: "text" },
      { label: "Rate of Fire", lv: left.ballistics.rateOfFire, rv: right.ballistics.rateOfFire, type: "text" },
      { label: "Penetration Rating", lv: String(left.ballistics.penetrationRating) + "/10", rv: String(right.ballistics.penetrationRating) + "/10", type: "text" },
    ];
  }, [left, right]);

  const scores = useMemo(() => {
    if (!left || !right) return { left: 0, right: 0 };
    const metrics: Array<[number, number]> = [
      [left.ballistics.muzzleVelocityNum, right.ballistics.muzzleVelocityNum],
      [left.ballistics.muzzleEnergyNum, right.ballistics.muzzleEnergyNum],
      [left.ballistics.effectiveRangeNum, right.ballistics.effectiveRangeNum],
      [left.magazineCapacityNum, right.magazineCapacityNum],
      [left.ballistics.rateOfFireNum, right.ballistics.rateOfFireNum],
      [left.ballistics.penetrationRating, right.ballistics.penetrationRating],
    ];
    let ls = 0; let rs = 0;
    metrics.forEach(([l, r]) => { if (l > r) ls++; else if (r > l) rs++; });
    // weight: lighter = better (1 metric)
    if (left.weightKg < right.weightKg) ls++; else if (right.weightKg < left.weightKg) rs++;
    return { left: ls, right: rs };
  }, [left, right]);

  return (
    <div className="space-y-8 py-8">
      {/* Header */}
      <section className="space-y-2">
        <div className="inline-flex items-center gap-2 rounded-full border border-blue-500/30 bg-blue-500/10 px-4 py-1.5 text-sm text-blue-300">
          ⚖️ Head-to-Head Comparison
        </div>
        <h1 className="text-4xl font-extrabold tracking-tight">Compare Firearms</h1>
        <p className="text-zinc-400">Select two firearms and compare ballistics, specs, and performance side-by-side.</p>
      </section>

      {/* Selector Cards */}
      <div className="grid gap-4 md:grid-cols-2">
        <div className="glass rounded-2xl p-5">
          <GunSelector
            value={leftId}
            onChange={setLeftId}
            exclude={rightId}
            color="#00ff88"
            label="Firearm A"
          />
        </div>
        <div className="glass rounded-2xl p-5">
          <GunSelector
            value={rightId}
            onChange={setRightId}
            exclude={leftId}
            color="#60a5fa"
            label="Firearm B"
          />
        </div>
      </div>

      {left && right && (
        <>
          {/* Score Banner */}
          <div className="relative overflow-hidden rounded-2xl border border-zinc-800 bg-gradient-to-r from-[#00ff88]/5 via-zinc-900/60 to-[#3b82f6]/5 p-6">
            <div className="grid grid-cols-3 items-center gap-4 text-center">
              <div>
                <p className="text-3xl font-extrabold text-[#00ff88]">{scores.left}</p>
                <p className="mt-1 text-sm font-bold text-[#00ff88]">{left.name}</p>
                <Badge className={typeColor(left.type)}>{left.type}</Badge>
              </div>
              <div>
                <p className="text-sm font-medium text-zinc-500">metrics won</p>
                <div className="my-2 text-3xl">⚔️</div>
                {scores.left === scores.right ? (
                  <p className="text-sm font-bold text-zinc-300">Draw</p>
                ) : (
                  <p className="text-sm font-bold">
                    <span style={{ color: scores.left > scores.right ? "#00ff88" : "#60a5fa" }}>
                      {scores.left > scores.right ? left.name : right.name} leads
                    </span>
                  </p>
                )}
              </div>
              <div>
                <p className="text-3xl font-extrabold text-[#60a5fa]">{scores.right}</p>
                <p className="mt-1 text-sm font-bold text-[#60a5fa]">{right.name}</p>
                <Badge className={typeColor(right.type)}>{right.type}</Badge>
              </div>
            </div>
          </div>

          {/* Tabs */}
          <div className="flex gap-2 border-b border-zinc-800">
            {(["stats", "chart", "table"] as const).map((t) => (
              <button
                key={t}
                onClick={() => setTab(t)}
                className={`px-4 py-2 text-sm font-medium capitalize transition-all ${
                  tab === t
                    ? "border-b-2 border-accent text-accent"
                    : "text-zinc-500 hover:text-zinc-200"
                }`}
              >
                {t === "stats" ? "📊 Stats" : t === "chart" ? "📈 Chart" : "📋 Full Specs"}
              </button>
            ))}
          </div>

          {/* Stats Tab */}
          {tab === "stats" && (
            <div className="glass space-y-5 rounded-2xl p-6">
              <h2 className="text-lg font-semibold">Ballistic Comparison</h2>
              <StatBar label="Muzzle Velocity" leftVal={left.ballistics.muzzleVelocityNum} rightVal={right.ballistics.muzzleVelocityNum} leftName={left.name} rightName={right.name} unit="m/s" />
              <StatBar label="Muzzle Energy" leftVal={left.ballistics.muzzleEnergyNum} rightVal={right.ballistics.muzzleEnergyNum} leftName={left.name} rightName={right.name} unit="J" />
              <StatBar label="Effective Range" leftVal={left.ballistics.effectiveRangeNum} rightVal={right.ballistics.effectiveRangeNum} leftName={left.name} rightName={right.name} unit="m" />
              <StatBar label="Max Range" leftVal={left.ballistics.maxRangeNum} rightVal={right.ballistics.maxRangeNum} leftName={left.name} rightName={right.name} unit="m" />
              <StatBar label="Magazine Capacity" leftVal={left.magazineCapacityNum} rightVal={right.magazineCapacityNum} leftName={left.name} rightName={right.name} unit="rds" />
              <StatBar label="Rate of Fire" leftVal={left.ballistics.rateOfFireNum} rightVal={right.ballistics.rateOfFireNum} leftName={left.name} rightName={right.name} unit="RPM" />
              <StatBar label="Penetration" leftVal={left.ballistics.penetrationRating} rightVal={right.ballistics.penetrationRating} leftName={left.name} rightName={right.name} unit="/10" />

              {/* Winner Summary */}
              <div className="mt-4 grid gap-2 border-t border-zinc-800 pt-4 sm:grid-cols-2">
                {[
                  { label: "Fastest", ln: left.ballistics.muzzleVelocityNum, rn: right.ballistics.muzzleVelocityNum },
                  { label: "Most Powerful", ln: left.ballistics.muzzleEnergyNum, rn: right.ballistics.muzzleEnergyNum },
                  { label: "Longest Range", ln: left.ballistics.effectiveRangeNum, rn: right.ballistics.effectiveRangeNum },
                  { label: "Larger Magazine", ln: left.magazineCapacityNum, rn: right.magazineCapacityNum },
                  { label: "More Penetration", ln: left.ballistics.penetrationRating, rn: right.ballistics.penetrationRating },
                  { label: "Lighter (Better)", ln: left.weightKg, rn: right.weightKg, lower: true },
                ].map(({ label, ln, rn, lower }) => (
                  <div key={label} className="flex items-center justify-between rounded-lg border border-zinc-800 px-3 py-2 text-sm">
                    <span className="text-zinc-400">{label}</span>
                    <WinnerBadge left={left} right={right} leftVal={ln} rightVal={rn} lowerWins={lower} />
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Chart Tab */}
          {tab === "chart" && (
            <div className="space-y-6">
              {/* Radar */}
              <div className="glass rounded-2xl p-6">
                <h2 className="mb-4 text-lg font-semibold">Overall Performance Radar</h2>
                <div className="h-80">
                  <ResponsiveContainer width="100%" height="100%">
                    <RadarChart data={combinedRadar}>
                      <PolarGrid stroke="#27272a" />
                      <PolarAngleAxis dataKey="metric" tick={{ fill: "#a1a1aa", fontSize: 12 }} />
                      <Radar name={left.name} dataKey={left.name} stroke="#00ff88" fill="#00ff88" fillOpacity={0.15} />
                      <Radar name={right.name} dataKey={right.name} stroke="#60a5fa" fill="#60a5fa" fillOpacity={0.15} />
                      <Legend />
                      <Tooltip contentStyle={{ backgroundColor: "#18181b", border: "1px solid #27272a" }} />
                    </RadarChart>
                  </ResponsiveContainer>
                </div>
              </div>
              {/* Bar Chart */}
              <div className="glass rounded-2xl p-6">
                <h2 className="mb-4 text-lg font-semibold">Key Metrics Bar Chart</h2>
                <div className="h-72">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={barData} margin={{ top: 5, right: 20, bottom: 30, left: 0 }}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#27272a" />
                      <XAxis dataKey="name" tick={{ fill: "#a1a1aa", fontSize: 10 }} angle={-15} textAnchor="end" />
                      <YAxis tick={{ fill: "#a1a1aa", fontSize: 10 }} />
                      <Tooltip contentStyle={{ backgroundColor: "#18181b", border: "1px solid #27272a" }} />
                      <Legend />
                      <Bar dataKey={left.name} fill="#00ff88" radius={[4, 4, 0, 0]} />
                      <Bar dataKey={right.name} fill="#60a5fa" radius={[4, 4, 0, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </div>
            </div>
          )}

          {/* Table Tab */}
          {tab === "table" && (
            <div className="glass overflow-hidden rounded-2xl">
              <table className="w-full text-sm">
                <thead className="border-b border-zinc-800 bg-zinc-900/80">
                  <tr>
                    <th className="p-4 text-left text-xs font-semibold uppercase tracking-wider text-zinc-400">Spec</th>
                    <th className="p-4 text-left text-xs font-semibold uppercase tracking-wider text-[#00ff88]">{left.name}</th>
                    <th className="p-4 text-left text-xs font-semibold uppercase tracking-wider text-[#60a5fa]">{right.name}</th>
                  </tr>
                </thead>
                <tbody>
                  {tableRows.map(({ label, lv, rv }, i) => (
                    <tr key={label} className={`border-t border-zinc-800/60 ${i % 2 === 0 ? "bg-zinc-900/20" : ""}`}>
                      <td className="p-4 text-zinc-400">{label}</td>
                      <td className="p-4 font-medium text-zinc-100">{lv}</td>
                      <td className="p-4 font-medium text-zinc-100">{rv}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {/* View profiles */}
          <div className="flex flex-wrap gap-3">
            <Link href={`/explore/${left.id}`} className="rounded-xl border border-[#00ff88]/30 bg-[#00ff88]/5 px-4 py-2 text-sm font-medium text-[#00ff88] hover:bg-[#00ff88]/10">
              View {left.name} Profile →
            </Link>
            <Link href={`/explore/${right.id}`} className="rounded-xl border border-[#60a5fa]/30 bg-[#60a5fa]/5 px-4 py-2 text-sm font-medium text-[#60a5fa] hover:bg-[#60a5fa]/10">
              View {right.name} Profile →
            </Link>
          </div>
        </>
      )}
    </div>
  );
}

export default function ComparePage() {
  return (
    <Suspense fallback={<div className="py-20 text-center text-zinc-400">Loading comparison…</div>}>
      <CompareContent />
    </Suspense>
  );
}
