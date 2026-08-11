import { useEffect, useState } from 'react';
import { api } from '../../lib/api';
import { useApp } from '../../context/AppContext';
import { Card, PageHeader, Badge, Skeleton } from '../../components/ui/Primitives';

export default function Profile() {
  const { currentEmployeeId } = useApp();
  const [emp, setEmp] = useState(null);
  const [visibility, setVisibility] = useState({ manager: true, exec: false });

  useEffect(() => {
    if (!currentEmployeeId) return;
    api.get(`/employees/${currentEmployeeId}`).then(setEmp);
  }, [currentEmployeeId]);

  if (!emp) return <Skeleton className="h-80 w-full" />;

  return (
    <div className="max-w-2xl">
      <PageHeader eyebrow="Employee Hub" title="Profile" />

      <Card className="p-5 mb-4 flex items-center gap-4">
        <div className="w-14 h-14 rounded-full bg-indigo-soft text-indigo flex items-center justify-center font-display text-xl">
          {emp.name.split(' ').map((n) => n[0]).join('')}
        </div>
        <div>
          <p className="font-display text-lg text-ink">{emp.name}</p>
          <p className="text-sm text-muted">{emp.title} · {emp.department}</p>
          <p className="text-xs text-muted">{emp.tenure_months} months tenure</p>
        </div>
      </Card>

      <Card className="p-5 mb-4">
        <p className="text-sm font-medium text-ink mb-3">Verified skills</p>
        <div className="flex flex-wrap gap-2">
          {emp.skills.filter((s) => s.verified).map((s) => <Badge key={s.name} tone="teal">{s.name}</Badge>)}
        </div>
      </Card>

      <Card className="p-5">
        <p className="text-sm font-medium text-ink mb-1">Privacy controls</p>
        <p className="text-xs text-muted mb-4">Choose what managers and executives can see about you beyond aggregated, anonymized rollups.</p>
        <div className="flex flex-col gap-3">
          <label className="flex items-center justify-between text-sm">
            <span>My manager can see my verified skill graph</span>
            <input type="checkbox" checked={visibility.manager} onChange={(e) => setVisibility((v) => ({ ...v, manager: e.target.checked }))} className="accent-teal w-4 h-4" />
          </label>
          <label className="flex items-center justify-between text-sm">
            <span>Include me by name in executive-level reports</span>
            <input type="checkbox" checked={visibility.exec} onChange={(e) => setVisibility((v) => ({ ...v, exec: e.target.checked }))} className="accent-teal w-4 h-4" />
          </label>
        </div>
      </Card>
    </div>
  );
}
