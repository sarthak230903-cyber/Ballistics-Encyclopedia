"use client";

import { Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { Firearm } from "@/lib/types";
import { parseDropToInches } from "@/lib/utils";

export function BulletDropChart({ firearm }: { firearm: Firearm }) {
  const data = [
    { distance: 50, drop: parseDropToInches(firearm.ballistics.bulletDrop["50m"]) },
    { distance: 100, drop: parseDropToInches(firearm.ballistics.bulletDrop["100m"]) },
    { distance: 200, drop: parseDropToInches(firearm.ballistics.bulletDrop["200m"]) },
    { distance: 300, drop: parseDropToInches(firearm.ballistics.bulletDrop["300m"]) },
    { distance: 500, drop: parseDropToInches(firearm.ballistics.bulletDrop["500m"]) }
  ];
  return (
    <div className="h-56 w-full">
      <ResponsiveContainer width="100%" height="100%">
        <LineChart data={data}>
          <XAxis dataKey="distance" stroke="#71717a" />
          <YAxis stroke="#71717a" />
          <Tooltip />
          <Line type="monotone" dataKey="drop" stroke="#00ff88" strokeWidth={2} />
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
}
