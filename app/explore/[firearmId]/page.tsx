import { notFound } from "next/navigation";
import firearmsData from "@/data/firearms.json";
import { Firearm } from "@/lib/types";
import { ResultsView } from "@/components/ResultsView";

const firearms = firearmsData as Firearm[];

export default function FirearmDetailPage({ params }: { params: { firearmId: string } }) {
  const firearm = firearms.find((item) => item.id === params.firearmId);
  if (!firearm) return notFound();
  return (
    <div className="py-6">
      <ResultsView firearm={firearm} />
    </div>
  );
}
