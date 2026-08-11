import { useEffect, useState } from 'react';
import { api } from '../../lib/api';
import { Card, PageHeader, Badge, Skeleton, Why, EmptyState } from '../../components/ui/Primitives';

const TYPE_LABEL = {
  workload_imbalance: 'Workload imbalance',
  disengagement_trend: 'Communication / engagement gap',
  conflict_risk: 'Conflict risk',
};
const SEV_TONE = { high: 'clay', medium: 'amber', low: 'neutral' };

export default function TeamIntelligence() {
  const [teams, setTeams] = useState(null);
  const [teamId, setTeamId] = useState(null);
  const [flags, setFlags] = useState(null);

  useEffect(() => {
    api.get('/teams').then((rows) => { setTeams(rows); setTeamId(rows[0]?.id); });
  }, []);

  useEffect(() => {
    if (teamId) api.get(`/teams/${teamId}/risk-flags`).then(setFlags);
  }, [teamId]);

  if (!teams) return <Skeleton className="h-96 w-full" />;

  return (
    <div>
      <PageHeader
        eyebrow="Manager Console"
        title="Team Intelligence"
        description="Flags are framed as 'worth a check-in,' not verdicts — each one shows its reasoning."
        actions={
          <select value={teamId || ''} onChange={(e) => setTeamId(+e.target.value)} className="border border-line rounded-md2 px-3 py-2 text-sm bg-white">
            {teams.map((t) => <option key={t.id} value={t.id}>{t.name}</option>)}
          </select>
        }
      />

      {!flags ? <Skeleton className="h-64 w-full" /> : flags.length === 0 ? (
        <EmptyState title="No flags right now" description="Nothing on this team looks worth a check-in at the moment." />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {flags.map((f, i) => (
            <Card key={i} className="p-4">
              <div className="flex items-center justify-between mb-2">
                <p className="text-sm font-medium text-ink">{f.name}</p>
                <Badge tone={SEV_TONE[f.severity]}>{f.severity} severity</Badge>
              </div>
              <Badge tone="neutral">{TYPE_LABEL[f.type]}</Badge>
              <Why text={f.reason} />
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
