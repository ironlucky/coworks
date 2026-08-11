import { useEffect, useState } from 'react';
import { api } from '../../lib/api';
import { Card, PageHeader, Skeleton, Badge } from '../../components/ui/Primitives';

function cell(pct) {
  if (pct >= 80) return 'bg-teal text-white';
  if (pct >= 60) return 'bg-teal-soft text-teal-dark';
  if (pct >= 40) return 'bg-amber-soft text-amber';
  return 'bg-clay-soft text-clay';
}

export default function OrgHealth() {
  const [health, setHealth] = useState(null);

  useEffect(() => {
    api.get('/org/health').then(setHealth);
  }, []);

  if (!health) return <Skeleton className="h-96 w-full" />;

  return (
    <div>
      <PageHeader eyebrow="Executive Command Center" title="Org Health" description="Aggregated, anonymized rollups by department. No individual-level sensitive data at this tier." />

      <Card className="p-5 overflow-x-auto">
        <table className="min-w-full text-sm">
          <thead>
            <tr>
              <th className="text-left text-xs text-muted font-medium py-2 px-3">Department</th>
              <th className="text-left text-xs text-muted font-medium py-2 px-3">Headcount</th>
              <th className="text-left text-xs text-muted font-medium py-2 px-3">Avg workload</th>
              <th className="text-left text-xs text-muted font-medium py-2 px-3">Avg wellbeing (recent)</th>
              <th className="text-left text-xs text-muted font-medium py-2 px-3">Collaboration index</th>
            </tr>
          </thead>
          <tbody>
            {health.departments.map((d) => (
              <tr key={d.department} className="border-t border-line">
                <td className="py-3 px-3 text-ink font-medium">{d.department}</td>
                <td className="py-3 px-3 text-muted">{d.headcount}</td>
                <td className="py-3 px-3">
                  <Badge tone={d.avgWorkload >= 45 ? 'amber' : 'sage'}>{d.avgWorkload}h</Badge>
                </td>
                <td className="py-3 px-3">
                  <span className={`inline-flex items-center justify-center w-14 h-7 rounded-md2 font-mono text-xs ${cell((d.avgMood || 5) * 10)}`}>
                    {d.avgMood ?? '—'}/10
                  </span>
                </td>
                <td className="py-3 px-3">
                  <span className={`inline-flex items-center justify-center w-14 h-7 rounded-md2 font-mono text-xs ${cell(d.collaborationIndex)}`}>
                    {d.collaborationIndex}
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </Card>
    </div>
  );
}
