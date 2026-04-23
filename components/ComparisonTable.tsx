import { Firearm } from "@/lib/types";
import { Card } from "@/components/ui/card";

const rows = [
  ["Caliber", (f: Firearm) => f.caliber],
  ["Weight", (f: Firearm) => f.weight],
  ["Magazine Capacity", (f: Firearm) => f.magazineCapacity],
  ["Muzzle Velocity", (f: Firearm) => f.ballistics.muzzleVelocity],
  ["Effective Range", (f: Firearm) => f.ballistics.effectiveRange]
] as const;

export function ComparisonTable({ left, right }: { left: Firearm; right: Firearm }) {
  return (
    <Card className="overflow-hidden">
      <table className="w-full text-sm">
        <thead className="bg-zinc-900">
          <tr><th className="p-3 text-left">Metric</th><th className="p-3 text-left">{left.name}</th><th className="p-3 text-left">{right.name}</th></tr>
        </thead>
        <tbody>
          {rows.map(([label, get]) => (
            <tr key={label} className="border-t border-border">
              <td className="p-3">{label}</td>
              <td className="p-3">{get(left)}</td>
              <td className="p-3">{get(right)}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </Card>
  );
}
