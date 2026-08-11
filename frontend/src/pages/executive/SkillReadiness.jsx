import { useEffect, useState } from 'react';
import { api } from '../../lib/api';
import { Card, PageHeader, Skeleton, Badge } from '../../components/ui/Primitives';

const SEV_TONE = { high: 'clay', medium: 'amber', low: 'teal' };

export default function SkillReadiness() {
  const [matrix, setMatrix] = useState(null);

  useEffect(() => {
    api.get('/org/skill-readiness').then(setMatrix);
  }, []);

  if (!matrix) return <Skeleton className="h-96 w-full" />;

  return (
    <div>
      <PageHeader eyebrow="Executive Command Center" title="Skill Readiness" description="Current coverage of each department's critical skills. Darker = bigger gap between current and future need." />

      <div className="flex flex-col gap-5">
        {matrix.map((d) => (
          <Card key={d.department} className="p-5">
            <p className="text-sm font-medium text-ink mb-3">{d.department}</p>
            <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
              {d.skillCoverage.map((s) => (
                <div key={s.skill} className="border border-line rounded-md2 px-3 py-2.5">
                  <div className="flex items-center justify-between mb-1.5">
                    <span className="text-xs text-ink">{s.skill}</span>
                    <Badge tone={SEV_TONE[s.severity]}>{s.pct}%</Badge>
                  </div>
                  <div className="w-full h-1.5 bg-line rounded-full overflow-hidden">
                    <div
                      className={`h-full rounded-full ${s.severity === 'high' ? 'bg-clay' : s.severity === 'medium' ? 'bg-amber' : 'bg-teal'}`}
                      style={{ width: `${s.pct}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </Card>
        ))}
      </div>
    </div>
  );
}
