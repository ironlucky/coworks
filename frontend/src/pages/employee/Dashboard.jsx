import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../../lib/api';
import { useApp } from '../../context/AppContext';
import { Card, PageHeader, Badge, Skeleton } from '../../components/ui/Primitives';
import RingGauge from '../../components/ui/RingGauge';

export default function Dashboard() {
  const { currentEmployeeId } = useApp();
  const [emp, setEmp] = useState(null);
  const [mentors, setMentors] = useState(null);

  useEffect(() => {
    if (!currentEmployeeId) return;
    api.get(`/employees/${currentEmployeeId}`).then(setEmp);
    api.get(`/employees/${currentEmployeeId}/mentors`).then(setMentors);
  }, [currentEmployeeId]);

  if (!emp) return <Skeleton className="h-96 w-full" />;

  const verified = emp.skills.filter((s) => s.verified).length;

  return (
    <div>
      <PageHeader eyebrow="Employee Hub" title={`Welcome back, ${emp.name.split(' ')[0]}`} description={`${emp.title} · ${emp.department}`} />

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4">
        <Card className="p-5 flex items-center gap-4">
          <RingGauge value={emp.skills.length ? Math.round((verified / emp.skills.length) * 100) : 0} tone="teal" sublabel="verified" />
          <div>
            <p className="text-sm font-medium text-ink">Skill snapshot</p>
            <p className="text-xs text-muted mt-1">{verified} of {emp.skills.length} skills verified</p>
            <Link to="/employee/skills" className="text-xs text-teal border-b border-dashed border-teal/50">View skill graph</Link>
          </div>
        </Card>

        <Card className="p-5">
          <p className="text-sm font-medium text-ink mb-2">Current projects</p>
          <p className="text-xs text-muted">Logging ~{emp.workload_hours}h/week · {emp.tenure_months} months on the team</p>
          <div className="mt-3">
            <Badge tone={emp.workload_hours >= 48 ? 'clay' : 'sage'}>
              {emp.workload_hours >= 48 ? 'Heavier load than usual' : 'Workload on track'}
            </Badge>
          </div>
        </Card>

        <Card className="p-5">
          <p className="text-sm font-medium text-ink mb-2">Nudge</p>
          {mentors && mentors[0] ? (
            <>
              <p className="text-xs text-muted mb-2">New mentor match: <span className="text-ink font-medium">{mentors[0].name}</span></p>
              <Link to="/employee/mentorship" className="text-xs text-teal border-b border-dashed border-teal/50">See why</Link>
            </>
          ) : <Skeleton className="h-4 w-32" />}
        </Card>
      </div>

      {emp.target_role && emp.gap && (
        <Card className="p-5">
          <div className="flex items-center justify-between mb-3">
            <p className="text-sm font-medium text-ink">Toward {emp.target_role}</p>
            <Badge tone="indigo">{emp.gap.readiness}% ready</Badge>
          </div>
          <div className="w-full h-2 bg-line rounded-full overflow-hidden mb-2">
            <div className="h-full bg-indigo rounded-full" style={{ width: `${emp.gap.readiness}%` }} />
          </div>
          <p className="text-xs text-muted">
            {emp.gap.gap.length ? `Still building: ${emp.gap.gap.join(', ')}` : 'All required skills covered.'}
          </p>
        </Card>
      )}
    </div>
  );
}
