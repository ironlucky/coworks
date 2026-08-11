import { useEffect, useState } from 'react';
import { api } from '../../lib/api';
import { Card, PageHeader, Skeleton } from '../../components/ui/Primitives';

function heat(hours) {
  if (hours >= 50) return 'bg-clay text-white';
  if (hours >= 44) return 'bg-amber text-white';
  if (hours >= 36) return 'bg-teal-soft text-teal-dark';
  return 'bg-paper text-muted';
}

export default function TeamComposition() {
  const [teams, setTeams] = useState(null);
  const [teamId, setTeamId] = useState(null);
  const [detail, setDetail] = useState(null);
  const [skillFilter, setSkillFilter] = useState('');

  useEffect(() => {
    api.get('/teams').then((rows) => { setTeams(rows); setTeamId(rows[0]?.id); });
  }, []);

  useEffect(() => {
    if (teamId) api.get(`/teams/${teamId}`).then(setDetail);
  }, [teamId]);

  if (!teams) return <Skeleton className="h-96 w-full" />;

  const skills = detail ? detail.allSkills.filter((s) => s.toLowerCase().includes(skillFilter.toLowerCase())) : [];

  return (
    <div>
      <PageHeader
        eyebrow="Manager Console"
        title="Team Composition"
        description="Skill coverage and workload across your team, at a glance."
        actions={
          <select value={teamId || ''} onChange={(e) => setTeamId(+e.target.value)} className="border border-line rounded-md2 px-3 py-2 text-sm bg-white">
            {teams.map((t) => <option key={t.id} value={t.id}>{t.name}</option>)}
          </select>
        }
      />

      {!detail ? <Skeleton className="h-96 w-full" /> : (
        <>
          <div className="mb-4 max-w-xs">
            <input
              value={skillFilter}
              onChange={(e) => setSkillFilter(e.target.value)}
              placeholder="Filter by skill…"
              className="w-full border border-line rounded-md2 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-teal/30"
            />
          </div>

          <Card className="p-4 overflow-x-auto">
            <table className="min-w-full text-sm border-separate border-spacing-0">
              <thead>
                <tr>
                  <th className="text-left text-xs text-muted font-medium py-2 pr-3 sticky left-0 bg-surface">Member</th>
                  <th className="text-xs text-muted font-medium py-2 px-2">Workload</th>
                  {skills.map((s) => (
                    <th key={s} className="text-xs text-muted font-medium py-2 px-2 whitespace-nowrap">{s}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {detail.members.map((m) => {
                  const owned = new Set(m.skills.map((s) => s.name));
                  return (
                    <tr key={m.id} className="border-t border-line">
                      <td className="py-2 pr-3 sticky left-0 bg-surface whitespace-nowrap">
                        <p className="text-ink font-medium">{m.name}</p>
                        <p className="text-xs text-muted">{m.title}</p>
                      </td>
                      <td className="py-2 px-2">
                        <span className={`inline-flex items-center justify-center w-12 h-7 rounded-md2 text-xs font-mono ${heat(m.workload_hours)}`}>
                          {m.workload_hours}h
                        </span>
                      </td>
                      {skills.map((s) => (
                        <td key={s} className="py-2 px-2 text-center">
                          {owned.has(s) ? <span className="text-teal">●</span> : <span className="text-line">·</span>}
                        </td>
                      ))}
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </Card>
        </>
      )}
    </div>
  );
}
