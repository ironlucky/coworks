import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { api } from '../../lib/api';
import { Card, PageHeader, Button, Badge, Skeleton } from '../../components/ui/Primitives';

const OPEN_ROLES = [
  { role: 'Software Engineer', dept: 'Engineering', location: 'Remote', blurb: 'Build the services behind the skill graph and assessment engine.' },
  { role: 'Senior Software Engineer', dept: 'Engineering', location: 'Remote', blurb: 'Own the compatibility model that powers AI Team Formation.' },
  { role: 'Product Manager', dept: 'Product', location: 'Bengaluru', blurb: 'Shape the Manager Console roadmap with customer research.' },
  { role: 'Product Designer', dept: 'Design', location: 'Remote', blurb: 'Design calm, explainable visualizations for sensitive HR data.' },
  { role: 'Account Executive', dept: 'Sales', location: 'New York', blurb: 'Bring workforce intelligence to mid-market HR teams.' },
  { role: 'Data Analyst', dept: 'Product', location: 'Remote', blurb: 'Turn skill-graph data into org-level readiness insight.' },
];

export default function JobsLanding() {
  const [roleSkills, setRoleSkills] = useState(null);
  const navigate = useNavigate();

  useEffect(() => {
    api.get('/role-library').then((d) => setRoleSkills(d.ROLE_SKILLS)).catch(() => {});
  }, []);

  return (
    <div>
      <PageHeader
        eyebrow="Candidate Portal"
        title="Open roles at CoWorks"
        description="Every role lists the skills we'll actually test for, upfront — no guessing what the assessment covers."
      />
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {OPEN_ROLES.map((job) => (
          <Card key={job.role} className="p-5 flex flex-col">
            <div className="flex items-start justify-between mb-2">
              <div>
                <h3 className="font-display text-lg text-ink">{job.role}</h3>
                <p className="text-xs text-muted mt-0.5">{job.dept} · {job.location}</p>
              </div>
              <Badge tone="teal">Hiring</Badge>
            </div>
            <p className="text-sm text-muted mb-4">{job.blurb}</p>
            <div className="mb-4">
              <p className="text-[11px] uppercase tracking-wide text-muted mb-1.5">Skills we'll test</p>
              <div className="flex flex-wrap gap-1.5">
                {roleSkills ? (
                  roleSkills[job.role]?.map((s) => <Badge key={s}>{s}</Badge>)
                ) : (
                  <Skeleton className="h-5 w-40" />
                )}
              </div>
            </div>
            <Button className="mt-auto w-fit" onClick={() => navigate(`/candidate/apply?role=${encodeURIComponent(job.role)}`)}>
              Apply now
            </Button>
          </Card>
        ))}
      </div>
    </div>
  );
}
