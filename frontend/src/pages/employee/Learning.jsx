import { useEffect, useMemo, useState } from 'react';
import { api } from '../../lib/api';
import { useApp } from '../../context/AppContext';
import { Card, PageHeader, Badge, Skeleton, Button } from '../../components/ui/Primitives';

export default function Learning() {
  const { currentEmployeeId } = useApp();
  const [emp, setEmp] = useState(null);
  const [resources, setResources] = useState(null);
  const [filter, setFilter] = useState('gap');
  const [progress, setProgress] = useState({});

  useEffect(() => {
    if (!currentEmployeeId) return;
    api.get(`/employees/${currentEmployeeId}`).then(setEmp);
    api.get('/learning-resources').then(setResources);
  }, [currentEmployeeId]);

  const gapSkills = emp?.gap?.gap || [];

  const filtered = useMemo(() => {
    if (!resources) return [];
    if (filter === 'gap') return resources.filter((r) => gapSkills.includes(r.skill));
    return resources;
  }, [resources, filter, gapSkills]);

  if (!emp || !resources) return <Skeleton className="h-80 w-full" />;

  return (
    <div>
      <PageHeader
        eyebrow="Employee Hub"
        title="Learning Paths"
        description="Recommended resources, tied directly to your identified skill gaps."
        actions={
          <div className="flex gap-1 bg-paper rounded-md2 p-1 border border-line">
            <button onClick={() => setFilter('gap')} className={`px-3 py-1.5 text-xs rounded-md2 ${filter === 'gap' ? 'bg-white shadow-card text-ink' : 'text-muted'}`}>My gaps</button>
            <button onClick={() => setFilter('all')} className={`px-3 py-1.5 text-xs rounded-md2 ${filter === 'all' ? 'bg-white shadow-card text-ink' : 'text-muted'}`}>All skills</button>
          </div>
        }
      />

      {filter === 'gap' && !gapSkills.length && (
        <Card className="p-6 text-center mb-4">
          <p className="text-sm text-muted">No open gaps toward {emp.target_role || 'a target role'} right now — browse all skills instead.</p>
        </Card>
      )}

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {filtered.map((r) => {
          const pct = progress[r.id] ?? (r.id % 4) * 25;
          return (
            <Card key={r.id} className="p-4 flex flex-col">
              <Badge tone={gapSkills.includes(r.skill) ? 'amber' : 'neutral'}>{r.skill}</Badge>
              <p className="text-sm font-medium text-ink mt-2">{r.title}</p>
              <p className="text-xs text-muted mt-0.5">{r.provider} · {r.hours}h</p>
              <div className="w-full h-1.5 bg-line rounded-full overflow-hidden my-3">
                <div className="h-full bg-teal rounded-full" style={{ width: `${pct}%` }} />
              </div>
              <Button
                variant="secondary"
                className="mt-auto"
                onClick={() => setProgress((p) => ({ ...p, [r.id]: Math.min(100, (p[r.id] ?? pct) + 25) }))}
              >
                {pct >= 100 ? 'Completed' : pct > 0 ? 'Continue' : 'Start'}
              </Button>
            </Card>
          );
        })}
      </div>
    </div>
  );
}
