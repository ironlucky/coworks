import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../../lib/api';
import { Card, PageHeader, Skeleton } from '../../components/ui/Primitives';
import RingGauge from '../../components/ui/RingGauge';

export default function Dashboard() {
  const [health, setHealth] = useState(null);
  const [readiness, setReadiness] = useState(null);
  const [risk, setRisk] = useState(null);

  useEffect(() => {
    api.get('/org/health').then(setHealth);
    api.get('/org/skill-readiness').then(setReadiness);
    api.get('/org/risk').then(setRisk);
  }, []);

  if (!health || !readiness || !risk) return <Skeleton className="h-96 w-full" />;

  const avgReadiness = Math.round(
    readiness.flatMap((d) => d.skillCoverage.map((s) => s.pct)).reduce((a, b) => a + b, 0) /
    readiness.flatMap((d) => d.skillCoverage).length
  );
  const totalHigh = risk.reduce((a, r) => a + r.high, 0);
  const totalMed = risk.reduce((a, r) => a + r.medium, 0);

  return (
    <div>
      <PageHeader eyebrow="Executive Command Center" title="Org Dashboard" description="Org-wide trends, aggregated and anonymized — no individual-level data at this tier." />

      <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
        <Card className="p-5 flex flex-col items-center text-center">
          <RingGauge value={health.orgCollabIndex} tone="teal" />
          <p className="text-xs text-muted mt-2">Collaboration index</p>
          <span className="text-[10px] text-sage mt-0.5">{health.trend === 'up' ? '▲ trending up' : '▼ trending down'} vs last quarter</span>
        </Card>
        <Card className="p-5 flex flex-col items-center text-center">
          <RingGauge value={avgReadiness} tone="indigo" />
          <p className="text-xs text-muted mt-2">Skill readiness score</p>
          <Link to="/executive/skill-readiness" className="text-[10px] text-teal border-b border-dashed border-teal/50 mt-0.5">View matrix</Link>
        </Card>
        <Card className="p-5 flex flex-col items-center text-center">
          <RingGauge value={Math.min(100, totalHigh * 15 + totalMed * 6)} tone="clay" />
          <p className="text-xs text-muted mt-2">Retention risk distribution</p>
          <Link to="/executive/risk" className="text-[10px] text-teal border-b border-dashed border-teal/50 mt-0.5">View by department</Link>
        </Card>
        <Card className="p-5 flex flex-col items-center text-center">
          <RingGauge value={Math.round((health.orgAvgMood / 10) * 100)} tone="sage" sublabel={`${health.orgAvgMood}/10`} />
          <p className="text-xs text-muted mt-2">Org avg wellbeing</p>
        </Card>
      </div>

      <Card className="p-5">
        <p className="text-sm font-medium text-ink mb-4">Department collaboration index</p>
        <div className="flex flex-col gap-3">
          {health.departments.map((d) => (
            <div key={d.department} className="flex items-center gap-3">
              <span className="text-xs text-ink w-32 shrink-0">{d.department}</span>
              <div className="flex-1 h-2 bg-line rounded-full overflow-hidden">
                <div className="h-full bg-teal rounded-full" style={{ width: `${d.collaborationIndex}%` }} />
              </div>
              <span className="font-mono text-xs text-muted w-10 text-right">{d.collaborationIndex}</span>
            </div>
          ))}
        </div>
      </Card>
    </div>
  );
}
