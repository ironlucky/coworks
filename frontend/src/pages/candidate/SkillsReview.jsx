import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { api } from '../../lib/api';
import { Card, PageHeader, Button, Badge, Skeleton } from '../../components/ui/Primitives';

const CATEGORY_LABEL = { technical: 'Technical', tools: 'Tools', soft: 'Soft skills' };
const CONF_TONE = { high: 'teal', medium: 'amber', low: 'clay', 'self-added': 'indigo' };

export default function SkillsReview() {
  const { id } = useParams();
  const [candidate, setCandidate] = useState(null);
  const [newSkill, setNewSkill] = useState('');
  const [generating, setGenerating] = useState(false);
  const navigate = useNavigate();

  function load() {
    api.get(`/candidates/${id}`).then(setCandidate);
  }
  useEffect(load, [id]);

  async function toggle(skill) {
    await api.patch(`/candidates/${id}/skills/${skill.id}`, { included: skill.included ? 0 : 1 });
    load();
  }

  async function addSkill(e) {
    e.preventDefault();
    if (!newSkill.trim()) return;
    await api.post(`/candidates/${id}/skills`, { name: newSkill.trim(), category: 'technical' });
    setNewSkill('');
    load();
  }

  async function continueToTasks() {
    setGenerating(true);
    await api.post(`/candidates/${id}/generate-tasks`);
    navigate(`/candidate/apply/${id}/tasks`);
  }

  if (!candidate) {
    return <div className="max-w-2xl space-y-2"><Skeleton className="h-8 w-64" /><Skeleton className="h-40 w-full" /></div>;
  }

  const grouped = ['technical', 'tools', 'soft'].map((cat) => ({
    cat,
    skills: candidate.skills.filter((s) => s.category === cat),
  })).filter((g) => g.skills.length);

  const includedCount = candidate.skills.filter((s) => s.included).length;

  return (
    <div className="max-w-2xl">
      <PageHeader
        eyebrow={`Applying · ${candidate.role_applied}`}
        title="Confirm your skills"
        description="We parsed these from your resume with a confidence tag. Uncheck anything that's not accurate, or add something we missed."
      />
      <Card className="p-6">
        <div className="flex flex-col gap-6">
          {grouped.map((g) => (
            <div key={g.cat}>
              <p className="text-[11px] uppercase tracking-wide text-muted mb-2">{CATEGORY_LABEL[g.cat]}</p>
              <div className="flex flex-col gap-2">
                {g.skills.map((s) => (
                  <label key={s.id} className="flex items-center justify-between gap-3 border border-line rounded-md2 px-3 py-2.5 cursor-pointer hover:border-teal/40">
                    <span className="flex items-center gap-2.5">
                      <input type="checkbox" checked={!!s.included} onChange={() => toggle(s)} className="accent-teal w-4 h-4" />
                      <span className="text-sm text-ink">{s.name}</span>
                    </span>
                    <Badge tone={CONF_TONE[s.confidence] || 'neutral'}>{s.confidence} confidence</Badge>
                  </label>
                ))}
              </div>
            </div>
          ))}

          <form onSubmit={addSkill} className="flex gap-2">
            <input
              value={newSkill}
              onChange={(e) => setNewSkill(e.target.value)}
              placeholder="Add a skill we missed…"
              className="flex-1 border border-line rounded-md2 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-teal/30"
            />
            <Button variant="secondary" type="submit">Add</Button>
          </form>
        </div>
      </Card>

      <div className="flex items-center justify-between mt-5">
        <p className="text-xs text-muted">{includedCount} skill{includedCount === 1 ? '' : 's'} selected for assessment</p>
        <Button onClick={continueToTasks} disabled={generating || includedCount === 0}>
          {generating ? 'Generating tasks…' : 'Generate my tasks'}
        </Button>
      </div>
    </div>
  );
}
