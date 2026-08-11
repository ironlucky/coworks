import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../../lib/api';
import { Card, PageHeader, EmptyState, Button } from '../../components/ui/Primitives';

const STEPS = ['Applied', 'Assessed', 'Under review', 'Interview', 'Decision'];

function StatusTracker({ status }) {
  const idx = Math.max(0, STEPS.indexOf(status));
  return (
    <div className="flex items-center w-full">
      {STEPS.map((s, i) => (
        <div key={s} className="flex items-center flex-1 last:flex-none">
          <div className="flex flex-col items-center gap-1">
            <div className={`w-6 h-6 rounded-full flex items-center justify-center text-[10px] font-medium ${
              i <= idx ? 'bg-teal text-white' : 'bg-line text-muted'
            }`}>
              {i < idx ? '✓' : i + 1}
            </div>
            <span className={`text-[10px] whitespace-nowrap ${i <= idx ? 'text-ink' : 'text-muted'}`}>{s}</span>
          </div>
          {i < STEPS.length - 1 && <div className={`h-px flex-1 mx-1 ${i < idx ? 'bg-teal' : 'bg-line'}`} />}
        </div>
      ))}
    </div>
  );
}

export default function Applications() {
  const [apps, setApps] = useState(null);

  useEffect(() => {
    const raw = localStorage.getItem('coworks_applications');
    const ids = raw ? JSON.parse(raw) : [];
    if (!ids.length) { setApps([]); return; }
    Promise.all(ids.map((id) => api.get(`/candidates/${id}`).catch(() => null)))
      .then((rows) => setApps(rows.filter(Boolean)));
  }, []);

  if (apps === null) return null;

  if (!apps.length) {
    return (
      <div className="max-w-lg">
        <PageHeader eyebrow="Candidate Portal" title="My Applications" />
        <EmptyState
          title="No applications yet"
          description="Apply to a role and it'll show up here with its status."
          action={<Link to="/candidate"><Button>Browse open roles</Button></Link>}
        />
      </div>
    );
  }

  return (
    <div className="max-w-2xl">
      <PageHeader eyebrow="Candidate Portal" title="My Applications" />
      <div className="flex flex-col gap-4">
        {apps.map((a) => (
          <Card key={a.id} className="p-5">
            <div className="flex items-center justify-between mb-4">
              <div>
                <p className="text-sm font-medium text-ink">{a.role_applied}</p>
                <p className="text-xs text-muted">Applied {a.applied_at}</p>
              </div>
              {a.overall.score != null && (
                <Link to={`/candidate/apply/${a.id}/results`} className="text-xs text-teal border-b border-dashed border-teal/50">
                  View results
                </Link>
              )}
            </div>
            <StatusTracker status={a.status} />
          </Card>
        ))}
      </div>
    </div>
  );
}
