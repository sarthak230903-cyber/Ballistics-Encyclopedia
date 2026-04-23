export function PenetrationBar({ value }: { value: number }) {
  const pct = Math.max(0, Math.min(100, (value / 10) * 100));
  return (
    <div>
      <div className="mb-1 text-xs text-muted">Penetration Rating: {value}/10</div>
      <div className="h-2 rounded-full bg-zinc-800">
        <div className="h-2 rounded-full bg-danger" style={{ width: `${pct}%` }} />
      </div>
    </div>
  );
}
