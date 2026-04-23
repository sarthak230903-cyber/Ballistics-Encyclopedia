import Link from "next/link";
import { Firearm } from "@/lib/types";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { typeColor } from "@/lib/utils";
import { FirearmImage } from "@/components/FirearmImage";

export function FirearmCard({ firearm }: { firearm: Firearm }) {
  return (
    <Card className="group overflow-hidden transition hover:neon-border">
      <div className="relative h-40 w-full bg-zinc-900">
        <FirearmImage
          firearmId={firearm.id}
          firearmName={firearm.name}
          fallback={firearm.imageUrl}
          className="object-contain p-4"
        />
      </div>
      <div className="space-y-3 p-4">
        <div>
          <h3 className="font-semibold">{firearm.name}</h3>
          <p className="text-sm text-muted">{firearm.manufacturer}</p>
        </div>
        <div className="flex gap-2">
          <Badge className={typeColor(firearm.type)}>{firearm.type}</Badge>
          <Badge>{firearm.caliber}</Badge>
        </div>
        <Link href={`/explore/${firearm.id}`}>
          <Button className="w-full">View Details</Button>
        </Link>
      </div>
    </Card>
  );
}
