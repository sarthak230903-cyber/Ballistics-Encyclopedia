export function RangeBar({ value, max = 2000 }: { value: number; max?: number }) {
  const pct = Math.min(100, (value / max) * 100);
  return (
    <div>
      <div className="mb-1 flex justify-between text-xs text-muted">
        <span>{value} m</span>
        <span>{max} m scale</span>
      </div>
      <div className="h-2 rounded-full bg-zinc-800">
        <div className="h-2 rounded-full bg-secondary" style={{ width: `${pct}%` }} />
      </div>
    </div>
  );
}
