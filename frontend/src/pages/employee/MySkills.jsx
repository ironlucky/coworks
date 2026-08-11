import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../../lib/api';
import { useApp } from '../../context/AppContext';
import { Card, PageHeader, Badge, Skeleton } from '../../components/ui/Primitives';

const CAT_LABEL = { technical: 'Technical', tools: 'Tools', soft: 'Soft skills' };
const LEVEL_TONE = { strong: 'teal', moderate: 'amber', emerging: 'clay' };

export default function MySkills() {
  const { currentEmployeeId } = useApp();
  const [emp, setEmp] = useState(null);

  useEffect(() => {
    if (!currentEmployeeId) return;
    api.get(`/employees/${currentEmployeeId}`).then(setEmp);
  }, [currentEmployeeId]);

  if (!emp) return <Skeleton className="h-96 w-full" />;

  const grouped = ['technical', 'tools', 'soft'].map((cat) => ({
    cat, skills: emp.skills.filter((s) => s.category === cat),
  })).filter((g) => g.skills.length);

  return (
    <div>
      <PageHeader eyebrow="Employee Hub" title="My Skills" description="Verified skills come from completed assessments or manager sign-off; self-claimed skills are still being validated." />

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        <div className="lg:col-span-2 flex flex-col gap-5">
          {grouped.map((g) => (
            <Card key={g.cat} className="p-5">
              <p className="text-[11px] uppercase tracking-wide text-muted mb-3">{CAT_LABEL[g.cat]}</p>
              <div className="flex flex-wrap gap-2">
                {g.skills.map((s) => (
                  <span key={s.name} className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs border ${
                    s.verified ? 'border-teal/30 bg-teal-soft text-teal-dark' : 'border-line bg-paper text-muted'
                  }`}>
                    {s.name}
                    {s.verified ? <span title="Verified">✓</span> : <span title="Self-claimed" className="opacity-60">·</span>}
                  </span>
                ))}
              </div>
            </Card>
          ))}
        </div>

        <Card className="p-5 h-fit">
          <p className="text-sm font-medium text-ink mb-1">Skill gap vs. target role</p>
          {emp.target_role ? (
            <>
              <p className="text-xs text-muted mb-3">{emp.target_role}</p>
              <div className="flex flex-col gap-2 mb-3">
                {emp.gap.gap.map((g) => (
                  <div key={g} className="flex items-center justify-between text-sm">
                    <span className="text-ink">{g}</span>
                    <Badge tone="amber">Gap</Badge>
                  </div>
                ))}
                {!emp.gap.gap.length && <p className="text-xs text-sage">No gaps — fully ready.</p>}
              </div>
              <Link to="/employee/learning" className="text-xs text-teal border-b border-dashed border-teal/50">Close gaps with a learning path</Link>
            </>
          ) : (
            <p className="text-xs text-muted">Set a target role on your Career Roadmap to see a gap analysis here.</p>
          )}
        </Card>
      </div>
    </div>
  );
}
