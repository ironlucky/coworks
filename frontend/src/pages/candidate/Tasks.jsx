import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { api } from '../../lib/api';
import { Card, PageHeader, Button, Badge, Skeleton } from '../../components/ui/Primitives';

const TYPE_ICON = { code: '</>', scenario: '◈', 'case study': '▤' };

export default function Tasks() {
  const { id } = useParams();
  const [tasks, setTasks] = useState(null);
  const navigate = useNavigate();

  function load() {
    api.get(`/candidates/${id}/tasks`).then(setTasks);
  }
  useEffect(load, [id]);

  if (!tasks) return <Skeleton className="h-64 w-full max-w-2xl" />;

  const totalMinutes = tasks.reduce((a, t) => a + t.est_minutes, 0);
  const completed = tasks.filter((t) => t.status === 'completed').length;
  const allDone = tasks.length > 0 && completed === tasks.length;

  return (
    <div className="max-w-2xl">
      <PageHeader
        eyebrow="Task assignment"
        title="Your assessment tasks"
        description={`${tasks.length} tasks · about ${totalMinutes} minutes total. Complete them in any order — progress saves automatically.`}
      />
      <div className="flex flex-col gap-3">
        {tasks.map((t) => (
          <Card key={t.id} className="p-4 flex items-center gap-4">
            <div className="w-9 h-9 rounded-md2 bg-teal-soft text-teal-dark flex items-center justify-center font-mono text-sm shrink-0">
              {TYPE_ICON[t.type] || '•'}
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium text-ink">{t.skill}</p>
              <p className="text-xs text-muted capitalize">{t.type} task · ~{t.est_minutes} min</p>
            </div>
            {t.status === 'completed' ? (
              <Badge tone="sage">Completed · {t.score}/100</Badge>
            ) : (
              <Button variant="secondary" onClick={() => navigate(`/candidate/apply/${id}/task/${t.id}`)}>Start</Button>
            )}
          </Card>
        ))}
      </div>

      <div className="flex items-center justify-between mt-5">
        <p className="text-xs text-muted">{completed} of {tasks.length} complete</p>
        <Button disabled={!allDone} onClick={() => navigate(`/candidate/apply/${id}/results`)}>
          View my Skill Confidence Score
        </Button>
      </div>
    </div>
  );
}
