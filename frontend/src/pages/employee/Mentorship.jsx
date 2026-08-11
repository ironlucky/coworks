import { useEffect, useState } from 'react';
import { api } from '../../lib/api';
import { useApp } from '../../context/AppContext';
import { Card, PageHeader, Button, Badge, Skeleton } from '../../components/ui/Primitives';

export default function Mentorship() {
  const { currentEmployeeId } = useApp();
  const [mentors, setMentors] = useState(null);
  const [requested, setRequested] = useState({});

  useEffect(() => {
    if (!currentEmployeeId) return;
    api.get(`/employees/${currentEmployeeId}/mentors`).then(setMentors);
  }, [currentEmployeeId]);

  if (!mentors) return <Skeleton className="h-80 w-full" />;

  return (
    <div>
      <PageHeader eyebrow="Employee Hub" title="Mentorship" description="Suggested mentors, matched against the gaps on your career roadmap." />
      <div className="flex flex-col gap-3 max-w-2xl">
        {mentors.map((m) => (
          <Card key={m.id} className="p-4 flex items-center gap-4">
            <div className="w-10 h-10 rounded-full bg-indigo-soft text-indigo flex items-center justify-center font-medium shrink-0">
              {m.name.split(' ').map((n) => n[0]).join('')}
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium text-ink">{m.name}</p>
              <p className="text-xs text-muted">{m.title} · {m.department}</p>
              <p className="text-xs text-muted mt-1.5 italic">"{m.reason}"</p>
            </div>
            {requested[m.id] ? (
              <Badge tone="sage">Requested</Badge>
            ) : (
              <Button variant="secondary" onClick={() => setRequested((r) => ({ ...r, [m.id]: true }))}>Request</Button>
            )}
          </Card>
        ))}
      </div>
    </div>
  );
}
