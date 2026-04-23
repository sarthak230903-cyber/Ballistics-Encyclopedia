import { Firearm } from "@/lib/types";
import { FirearmCard } from "@/components/FirearmCard";

export function FirearmGrid({ firearms }: { firearms: Firearm[] }) {
  if (!firearms.length) {
    return <p className="rounded-xl border border-border p-5 text-center text-muted">No firearms found.</p>;
  }
  return (
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
      {firearms.map((firearm) => (
        <FirearmCard key={firearm.id} firearm={firearm} />
      ))}
    </div>
  );
}
