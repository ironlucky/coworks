import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../../lib/api';
import { Card, PageHeader, Badge, Skeleton } from '../../components/ui/Primitives';
import RingGauge from '../../components/ui/RingGauge';

export default function Dashboard() {
  const [teams, setTeams] = useState(null);
  const [flags, setFlags] = useState(null);

  useEffect(() => {
    api.get('/teams').then((rows) => {
      setTeams(rows);
      Promise.all(rows.map((t) => api.get(`/teams/${t.id}/risk-flags`))).then((all) => {
        setFlags(all.flat());
      });
    });
  }, []);

  if (!teams) return <Skeleton className="h-80 w-full" />;

  const avgWorkload = Math.round(teams.reduce((a, t) => a + t.avgWorkload, 0) / teams.length);
  const healthScore = Math.max(10, Math.min(100, Math.round(100 - Math.abs(avgWorkload - 38) * 2)));

  return (
    <div>
      <PageHeader eyebrow="Manager Console" title="Dashboard" description="Your team's health, flags, and upcoming needs at a glance." />

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card className="p-5 flex items-center gap-4">
          <RingGauge value={healthScore} tone="teal" sublabel="/ 100" />
          <div>
            <p className="text-sm font-medium text-ink">Team health summary</p>
            <p className="text-xs text-muted mt-1">Avg workload {avgWorkload}h/week across {teams.length} teams</p>
          </div>
        </Card>

        <Card className="p-5">
          <p className="text-sm font-medium text-ink mb-2">Active flags</p>
          {flags ? (
            <>
              <p className="font-mono text-2xl text-clay">{flags.length}</p>
              <Link to="/manager/intelligence" className="text-xs text-teal border-b border-dashed border-teal/50">Review Team Intelligence</Link>
            </>
          ) : <Skeleton className="h-8 w-16" />}
        </Card>

        <Card className="p-5">
          <p className="text-sm font-medium text-ink mb-2">Upcoming project needs</p>
          <p className="text-xs text-muted mb-2">Start a new project brief to get AI-suggested team combinations.</p>
          <Link to="/manager/formation" className="text-xs text-teal border-b border-dashed border-teal/50">Open AI Team Formation</Link>
        </Card>
      </div>

      <div className="mt-6">
        <p className="text-sm font-medium text-ink mb-3">Your teams</p>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {teams.map((t) => (
            <Card key={t.id} className="p-4">
              <p className="text-sm font-medium text-ink">{t.name}</p>
              <p className="text-xs text-muted mt-1">{t.memberCount} members · {t.avgWorkload}h avg/week</p>
              <Badge tone={t.avgWorkload >= 45 ? 'amber' : 'sage'} >{t.avgWorkload >= 45 ? 'Elevated load' : 'Healthy load'}</Badge>
            </Card>
          ))}
        </div>
      </div>
    </div>
  );
}
