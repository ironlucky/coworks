import { useEffect, useState } from 'react';
import { api } from '../../lib/api';
import { Card, PageHeader, Badge, Skeleton } from '../../components/ui/Primitives';
import RingGauge from '../../components/ui/RingGauge';

export default function Hiring() {
  const [candidates, setCandidates] = useState(null);
  const [role, setRole] = useState('All roles');

  useEffect(() => {
    api.get('/hiring').then(setCandidates);
  }, []);

  if (!candidates) return <Skeleton className="h-96 w-full" />;

  const roles = ['All roles', ...new Set(candidates.map((c) => c.role_applied))];
  const filtered = role === 'All roles' ? candidates : candidates.filter((c) => c.role_applied === role);

  return (
    <div>
      <PageHeader
        eyebrow="Manager Console"
        title="Hiring"
        description="Candidates ranked by verified Skill Confidence Score against role requirements."
        actions={
          <select value={role} onChange={(e) => setRole(e.target.value)} className="border border-line rounded-md2 px-3 py-2 text-sm bg-white">
            {roles.map((r) => <option key={r}>{r}</option>)}
          </select>
        }
      />

      <Card className="overflow-hidden">
        <table className="min-w-full text-sm">
          <thead className="bg-paper">
            <tr>
              <th className="text-left text-xs text-muted font-medium py-2.5 px-4">Candidate</th>
              <th className="text-left text-xs text-muted font-medium py-2.5 px-4">Role</th>
              <th className="text-left text-xs text-muted font-medium py-2.5 px-4">Status</th>
              <th className="text-left text-xs text-muted font-medium py-2.5 px-4">Confidence</th>
            </tr>
          </thead>
          <tbody>
            {filtered.map((c) => (
              <tr key={c.id} className="border-t border-line hover:bg-paper/60">
                <td className="py-3 px-4 text-ink font-medium">{c.name}</td>
                <td className="py-3 px-4 text-muted">{c.role_applied}</td>
                <td className="py-3 px-4"><Badge>{c.status}</Badge></td>
                <td className="py-3 px-4">
                  {c.overall.score != null ? (
                    <div className="flex items-center gap-2">
                      <RingGauge value={c.overall.score} size={36} stroke={4} tone="teal" />
                      <span className="text-xs text-muted">{c.overall.label}</span>
                    </div>
                  ) : <span className="text-xs text-muted">Not yet assessed</span>}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </Card>
    </div>
  );
}
