import { useEffect, useState } from 'react';
import { api } from '../../lib/api';
import { Card, PageHeader, Skeleton, Badge } from '../../components/ui/Primitives';

export default function Risk() {
  const [risk, setRisk] = useState(null);

  useEffect(() => {
    api.get('/org/risk').then(setRisk);
  }, []);

  if (!risk) return <Skeleton className="h-96 w-full" />;

  return (
    <div>
      <PageHeader eyebrow="Executive Command Center" title="Workforce Risk" description="Burnout, disengagement, and retention risk by department — aggregated, not named individuals." />

      <div className="flex flex-col gap-3">
        {risk.map((r) => (
          <Card key={r.department} className="p-4">
            <div className="flex items-center justify-between mb-3">
              <p className="text-sm font-medium text-ink">{r.department}</p>
              <span className="font-mono text-xs text-muted">{r.headcount} people</span>
            </div>
            <div className="w-full h-2.5 bg-line rounded-full overflow-hidden mb-3">
              <div
                className={`h-full rounded-full ${r.riskIndex >= 60 ? 'bg-clay' : r.riskIndex >= 30 ? 'bg-amber' : 'bg-teal'}`}
                style={{ width: `${r.riskIndex}%` }}
              />
            </div>
            <div className="flex gap-2">
              {r.high > 0 && <Badge tone="clay">{r.high} high severity</Badge>}
              {r.medium > 0 && <Badge tone="amber">{r.medium} medium severity</Badge>}
              {r.low > 0 && <Badge tone="neutral">{r.low} low severity</Badge>}
              {r.high + r.medium + r.low === 0 && <Badge tone="sage">No active flags</Badge>}
            </div>
          </Card>
        ))}
      </div>
    </div>
  );
}
