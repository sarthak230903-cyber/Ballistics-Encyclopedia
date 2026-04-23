import { Firearm } from "@/lib/types";
import { Card } from "@/components/ui/card";

export function SpecGrid({ firearm }: { firearm: Firearm }) {
  const specs = [
    ["Caliber", firearm.caliber],
    ["Action Type", firearm.action],
    ["Weight", firearm.weight],
    ["Barrel Length", firearm.barrelLength],
    ["Overall Length", firearm.overallLength],
    ["Magazine Capacity", firearm.magazineCapacity],
    ["Rate of Fire", firearm.ballistics.rateOfFire]
  ];
  return (
    <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
      {specs.map(([label, value]) => (
        <Card key={label} className="glass p-4">
          <p className="text-xs text-muted">{label}</p>
          <p className="font-semibold">{value}</p>
        </Card>
      ))}
    </div>
  );
}
