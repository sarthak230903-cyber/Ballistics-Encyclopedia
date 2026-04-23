import { Card } from "@/components/ui/card";

export default function AboutPage() {
  return (
    <div className="space-y-5 py-6">
      <h1 className="text-3xl font-bold">About BallisticLens</h1>
      <Card className="p-5">
        <p>
          BallisticLens is an educational firearm ballistics encyclopedia designed to help learners
          understand firearm categories, specifications, and projectile behavior.
        </p>
      </Card>
      <Card className="p-5">
        <h2 className="mb-2 font-semibold">How Ballistics Works (Brief)</h2>
        <p>
          External ballistics studies projectile flight after leaving the barrel, including velocity decay,
          gravity-driven bullet drop, and effective range limits. Internal and terminal ballistics are related
          fields focused on in-barrel dynamics and target interaction.
        </p>
      </Card>
      <Card className="border-warning/40 p-5 text-warning">
        ⚠️ Educational Purpose Only. This website does not provide tactical instruction or operational guidance.
      </Card>
    </div>
  );
}
