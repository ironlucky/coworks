import { useEffect, useState } from 'react';
import { api } from '../../lib/api';
import { useApp } from '../../context/AppContext';
import { Card, PageHeader, Skeleton } from '../../components/ui/Primitives';

export default function Career() {
  const { currentEmployeeId } = useApp();
  const [emp, setEmp] = useState(null);
  const [lib, setLib] = useState(null);

  useEffect(() => {
    if (!currentEmployeeId) return;
    api.get(`/employees/${currentEmployeeId}`).then(setEmp);
    api.get('/role-library').then(setLib);
  }, [currentEmployeeId]);

  if (!emp || !lib) return <Skeleton className="h-80 w-full" />;

  const roles = lib.ROLE_LIBRARY[emp.department] || [];
  const owned = new Set(emp.skills.map((s) => s.name));

  const roadmap = roles.filter((r) => r !== emp.title).map((r) => {
    const required = lib.ROLE_SKILLS[r] || [];
    const have = required.filter((s) => owned.has(s));
    const readiness = required.length ? Math.round((have.length / required.length) * 100) : 0;
    return { role: r, required, have, readiness };
  }).sort((a, b) => b.readiness - a.readiness);

  return (
    <div>
      <PageHeader eyebrow="Employee Hub" title="Career Roadmap" description={`Possible next roles from ${emp.title}, ranked by estimated readiness.`} />

      <div className="relative pl-6">
        <div className="absolute left-[7px] top-2 bottom-2 w-px bg-line" />
        <div className="flex flex-col gap-5">
          <div className="relative">
            <div className="absolute -left-6 top-1 w-3.5 h-3.5 rounded-full bg-ink" />
            <Card className="p-4">
              <p className="text-sm font-medium text-ink">{emp.title} <span className="text-xs text-muted font-normal">(you are here)</span></p>
            </Card>
          </div>
          {roadmap.map((r) => (
            <div key={r.role} className="relative">
              <div className="absolute -left-6 top-1 w-3.5 h-3.5 rounded-full bg-teal" />
              <Card className="p-4">
                <div className="flex items-center justify-between mb-2">
                  <p className="text-sm font-medium text-ink">{r.role}</p>
                  <span className="font-mono text-xs text-teal-dark">{r.readiness}% ready</span>
                </div>
                <div className="w-full h-1.5 bg-line rounded-full overflow-hidden mb-2">
                  <div className="h-full bg-teal rounded-full" style={{ width: `${r.readiness}%` }} />
                </div>
                <p className="text-xs text-muted">Needs: {r.required.join(', ')}</p>
              </Card>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
