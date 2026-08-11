// The signature visual motif of CoWorks: every AI-derived score (skill confidence,
// compatibility, readiness, risk) is shown the same way, so a "why" always feels
// like the same trustworthy gesture rather than a bespoke chart per page.
const TONES = {
  teal: '#3F6259',
  amber: '#B4813F',
  clay: '#9C5245',
  indigo: '#4A5578',
  sage: '#5C7A5C',
  muted: '#B9BEB8',
};

export default function RingGauge({ value, size = 88, stroke = 8, tone = 'teal', label, sublabel }) {
  const r = (size - stroke) / 2;
  const c = 2 * Math.PI * r;
  const pct = value == null ? 0 : Math.max(0, Math.min(100, value));
  const dash = (pct / 100) * c;
  const color = TONES[tone] || TONES.teal;

  return (
    <div className="inline-flex flex-col items-center gap-1.5">
      <div className="relative" style={{ width: size, height: size }}>
        <svg width={size} height={size} className="-rotate-90">
          <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke="#E9EBE7" strokeWidth={stroke} />
          <circle
            cx={size / 2}
            cy={size / 2}
            r={r}
            fill="none"
            stroke={color}
            strokeWidth={stroke}
            strokeDasharray={`${dash} ${c - dash}`}
            strokeLinecap="round"
            style={{ transition: 'stroke-dasharray 0.5s ease' }}
          />
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <span className="font-mono text-lg font-semibold text-ink leading-none">
            {value == null ? '—' : Math.round(value)}
          </span>
          {sublabel && <span className="text-[10px] text-muted mt-0.5">{sublabel}</span>}
        </div>
      </div>
      {label && <span className="text-xs text-muted text-center max-w-[10rem]">{label}</span>}
    </div>
  );
}
