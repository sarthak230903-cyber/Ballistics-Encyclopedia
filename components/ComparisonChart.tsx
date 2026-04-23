"use client";

import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { Firearm } from "@/lib/types";

export function ComparisonChart({ left, right }: { left: Firearm; right: Firearm }) {
  const data = [
    { metric: "Velocity", [left.name]: left.ballistics.muzzleVelocityNum, [right.name]: right.ballistics.muzzleVelocityNum },
    { metric: "Range", [left.name]: left.ballistics.effectiveRangeNum, [right.name]: right.ballistics.effectiveRangeNum },
    { metric: "Mag", [left.name]: left.magazineCapacityNum, [right.name]: right.magazineCapacityNum },
    { metric: "Weight", [left.name]: left.weightKg, [right.name]: right.weightKg }
  ];
  return (
    <div className="h-80 w-full rounded-xl border border-border p-4">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={data}>
          <CartesianGrid strokeDasharray="3 3" stroke="#27272a" />
          <XAxis dataKey="metric" stroke="#a1a1aa" />
          <YAxis stroke="#a1a1aa" />
          <Tooltip />
          <Bar dataKey={left.name} fill="#00ff88" />
          <Bar dataKey={right.name} fill="#3b82f6" />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
