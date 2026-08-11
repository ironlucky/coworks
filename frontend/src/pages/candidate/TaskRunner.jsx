import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { api } from '../../lib/api';
import { Card, Button, Badge, Skeleton } from '../../components/ui/Primitives';

const PROMPTS = {
  code: (skill) => `Implement a small function that demonstrates practical ${skill} usage. We care about correctness and clarity more than cleverness.`,
  scenario: (skill) => `You're handed a messy real-world situation involving ${skill}. Walk through how you'd approach it, step by step.`,
  'case study': (skill) => `Read the brief below and respond with your recommended approach, using ${skill} as your primary lens.`,
};

export default function TaskRunner() {
  const { id, taskId } = useParams();
  const [tasks, setTasks] = useState(null);
  const [answer, setAnswer] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    api.get(`/candidates/${id}/tasks`).then(setTasks);
  }, [id, taskId]);

  if (!tasks) return <Skeleton className="h-64 w-full max-w-2xl" />;

  const idx = tasks.findIndex((t) => String(t.id) === taskId);
  const task = tasks[idx];
  if (!task) return null;

  async function submit() {
    setSubmitting(true);
    await api.post(`/tasks/${task.id}/complete`, {});
    navigate(`/candidate/apply/${id}/tasks`);
  }

  return (
    <div className="max-w-2xl">
      <div className="flex items-center justify-between mb-5">
        <Badge>Task {idx + 1} of {tasks.length}</Badge>
        <button onClick={() => navigate(`/candidate/apply/${id}/tasks`)} className="text-xs text-muted hover:text-ink">
          Exit and resume later
        </button>
      </div>
      <div className="w-full h-1 bg-line rounded-full mb-6 overflow-hidden">
        <div className="h-full bg-teal rounded-full transition-all" style={{ width: `${((idx) / tasks.length) * 100}%` }} />
      </div>

      <Card className="p-6">
        <p className="text-[11px] uppercase tracking-wide text-teal mb-1">{task.skill} · {task.type}</p>
        <h2 className="font-display text-xl text-ink mb-3">Task: {task.skill}</h2>
        <p className="text-sm text-muted leading-relaxed mb-5">{(PROMPTS[task.type] || PROMPTS.scenario)(task.skill)}</p>

        <textarea
          value={answer}
          onChange={(e) => setAnswer(e.target.value)}
          rows={8}
          placeholder="Type your response here…"
          className="w-full border border-line rounded-md2 px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-teal/30 resize-none"
        />

        <div className="flex items-center justify-between mt-4">
          <p className="text-xs text-muted">~{task.est_minutes} min · auto-saved</p>
          <Button onClick={submit} disabled={submitting}>{submitting ? 'Submitting…' : 'Submit task'}</Button>
        </div>
      </Card>
    </div>
  );
}
