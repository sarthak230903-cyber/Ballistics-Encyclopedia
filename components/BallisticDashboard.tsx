import { Firearm } from "@/lib/types";
import { Card } from "@/components/ui/card";
import { AnimatedCounter } from "@/components/AnimatedCounter";
import { GaugeVisual } from "@/components/GaugeVisual";
import { RangeBar } from "@/components/RangeBar";
import { PenetrationBar } from "@/components/PenetrationBar";
import { BulletDropChart } from "@/components/BulletDropChart";

export function BallisticDashboard({ firearm }: { firearm: Firearm }) {
  const b = firearm.ballistics;
  return (
    <Card className="space-y-4 p-4">
      <h3 className="text-xl font-semibold">Ballistic Data Dashboard</h3>
      <div className="grid gap-4 md:grid-cols-2">
        <div className="space-y-2"><p className="text-sm text-muted">Muzzle Velocity</p><AnimatedCounter value={b.muzzleVelocityNum} suffix=" m/s" /><GaugeVisual value={b.muzzleVelocityNum} max={1200} /></div>
        <div className="space-y-2"><p className="text-sm text-muted">Muzzle Energy</p><AnimatedCounter value={b.muzzleEnergyNum} suffix=" J" /><GaugeVisual value={b.muzzleEnergyNum} max={16000} /></div>
        <RangeBar value={b.effectiveRangeNum} />
        <RangeBar value={b.maxRangeNum} />
        <div><p className="text-sm text-muted">Rate of Fire</p><AnimatedCounter value={b.rateOfFireNum} suffix=" RPM" /></div>
        <PenetrationBar value={b.penetrationRating} />
      </div>
      <BulletDropChart firearm={firearm} />
    </Card>
  );
}
