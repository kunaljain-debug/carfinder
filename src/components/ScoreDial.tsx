"use client";

export function ScoreDial({ score }: { score: number }) {
  // score is 0..1. Render as a speedometer arc from -120deg to 120deg.
  const pct = Math.max(0, Math.min(1, score));
  const angle = -120 + pct * 240;
  const radius = 26;
  const cx = 32;
  const cy = 32;
  const startAngle = -120;
  const endAngle = 120;

  const polarToCartesian = (deg: number) => {
    const rad = ((deg - 90) * Math.PI) / 180;
    return { x: cx + radius * Math.cos(rad), y: cy + radius * Math.sin(rad) };
  };

  const arcPath = (a0: number, a1: number) => {
    const p0 = polarToCartesian(a0);
    const p1 = polarToCartesian(a1);
    const largeArc = a1 - a0 > 180 ? 1 : 0;
    return `M ${p0.x} ${p0.y} A ${radius} ${radius} 0 ${largeArc} 1 ${p1.x} ${p1.y}`;
  };

  const needleEnd = polarToCartesian(angle);
  const color = pct >= 0.7 ? "var(--good)" : pct >= 0.45 ? "var(--signal)" : "#e25c5c";

  return (
    <div className="relative flex h-16 w-16 items-center justify-center">
      <svg width="64" height="64" viewBox="0 0 64 64">
        <path d={arcPath(startAngle, endAngle)} stroke="#2c303a" strokeWidth="5" fill="none" strokeLinecap="round" />
        <path d={arcPath(startAngle, angle)} stroke={color} strokeWidth="5" fill="none" strokeLinecap="round" />
        <line x1={cx} y1={cy} x2={needleEnd.x} y2={needleEnd.y} stroke={color} strokeWidth="2" />
        <circle cx={cx} cy={cy} r="2.5" fill={color} />
      </svg>
      <span className="font-mono absolute bottom-0 text-[11px] font-medium" style={{ color }}>
        {Math.round(pct * 100)}
      </span>
    </div>
  );
}
