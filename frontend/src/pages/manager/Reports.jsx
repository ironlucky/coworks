import { useEffect, useState } from 'react';
import { api } from '../../lib/api';
import { Card, PageHeader, Button, Badge, Skeleton } from '../../components/ui/Primitives';

export default function Reports() {
  const [teams, setTeams] = useState(null);
  const [teamId, setTeamId] = useState(null);
  const [report, setReport] = useState(null);

  useEffect(() => {
    api.get('/teams').then((rows) => { setTeams(rows); setTeamId(rows[0]?.id); });
  }, []);

  useEffect(() => {
    if (teamId) api.get(`/teams/${teamId}/report`).then(setReport);
  }, [teamId]);

  if (!teams) return <Skeleton className="h-96 w-full" />;

  return (
    <div>
      <PageHeader
        eyebrow="Manager Console"
        title="Reports"
        description="Team performance & health, ready to export for reviews."
        actions={
          <select value={teamId || ''} onChange={(e) => setTeamId(+e.target.value)} className="border border-line rounded-md2 px-3 py-2 text-sm bg-white">
            {teams.map((t) => <option key={t.id} value={t.id}>{t.name}</option>)}
          </select>
        }
      />

      {!report ? <Skeleton className="h-64 w-full" /> : (
        <Card className="p-6">
          <div className="flex items-center justify-between mb-6">
            <div>
              <p className="font-display text-lg text-ink">{report.team.name} — Health Report</p>
              <p className="text-xs text-muted">Generated for review · {new Date().toLocaleDateString()}</p>
            </div>
            <div className="flex gap-2">
              <Button variant="secondary">Export PDF</Button>
              <Button variant="secondary">Export CSV</Button>
            </div>
          </div>

          <div className="grid grid-cols-4 gap-4 mb-6">
            <div>
              <p className="text-xs text-muted">Headcount</p>
              <p className="font-mono text-xl text-ink">{report.headcount}</p>
            </div>
            <div>
              <p className="text-xs text-muted">Avg workload</p>
              <p className="font-mono text-xl text-ink">{report.avgWorkload}h</p>
            </div>
            <div>
              <p className="text-xs text-muted">Avg tenure</p>
              <p className="font-mono text-xl text-ink">{report.avgTenure}mo</p>
            </div>
            <div>
              <p className="text-xs text-muted">Open flags</p>
              <p className="font-mono text-xl text-clay">{report.flagCount}</p>
            </div>
          </div>

          <p className="text-sm font-medium text-ink mb-2">Flag summary</p>
          <div className="flex flex-col gap-2">
            {report.flags.length === 0 && <p className="text-xs text-muted">No flags this period.</p>}
            {report.flags.map((f, i) => (
              <div key={i} className="flex items-center justify-between border-t border-line py-2 text-sm">
                <span className="text-ink">{f.name}</span>
                <Badge tone={f.severity === 'high' ? 'clay' : f.severity === 'medium' ? 'amber' : 'neutral'}>{f.type.replace('_', ' ')}</Badge>
              </div>
            ))}
          </div>
        </Card>
      )}
    </div>
  );
}
