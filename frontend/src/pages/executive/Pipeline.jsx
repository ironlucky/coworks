import { useEffect, useState } from 'react';
import { api } from '../../lib/api';
import { Card, PageHeader, Badge, Skeleton, EmptyState } from '../../components/ui/Primitives';
import RingGauge from '../../components/ui/RingGauge';

export default function Pipeline() {
  const [pipeline, setPipeline] = useState(null);

  useEffect(() => {
    api.get('/org/leadership-pipeline').then(setPipeline);
  }, []);

  if (!pipeline) return <Skeleton className="h-96 w-full" />;

  return (
    <div>
      <PageHeader
        eyebrow="Executive Command Center"
        title="Leadership Pipeline"
        description="Succession readiness by role, based on how closely each report's verified skills match the role they'd step into."
      />

      <div className="flex flex-col gap-4">
        {pipeline.map((p) => (
          <Card key={p.roleId} className="p-5">
            <div className="flex items-center justify-between mb-4">
              <div>
                <p className="text-sm font-medium text-ink">{p.role}</p>
                <p className="text-xs text-muted">{p.department} · currently {p.incumbent}</p>
              </div>
              <Badge tone={p.successors[0]?.readiness >= 60 ? 'teal' : 'amber'}>
                {p.successors.length} potential successor{p.successors.length === 1 ? '' : 's'}
              </Badge>
            </div>

            {p.successors.length === 0 ? (
              <EmptyState title="No direct reports yet" description="This role has no team members to build succession readiness from." />
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                {p.successors.map((s) => (
                  <div key={s.id} className="border border-line rounded-md2 p-3 flex items-center gap-3">
                    <RingGauge value={s.readiness} size={48} stroke={5} tone={s.readiness >= 60 ? 'teal' : s.readiness >= 35 ? 'amber' : 'clay'} />
                    <div className="min-w-0">
                      <p className="text-sm text-ink font-medium truncate">{s.name}</p>
                      <p className="text-xs text-muted truncate">{s.title}</p>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </Card>
        ))}
      </div>
    </div>
  );
}
