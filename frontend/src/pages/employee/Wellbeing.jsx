import { useEffect, useState } from 'react';
import { api } from '../../lib/api';
import { useApp } from '../../context/AppContext';
import { Card, PageHeader, Button, Skeleton } from '../../components/ui/Primitives';

export default function Wellbeing() {
  const { currentEmployeeId } = useApp();
  const [emp, setEmp] = useState(null);
  const [mood, setMood] = useState(7);
  const [workload, setWorkload] = useState(5);
  const [note, setNote] = useState('');
  const [saved, setSaved] = useState(false);

  function load() {
    api.get(`/employees/${currentEmployeeId}`).then(setEmp);
  }
  useEffect(() => { if (currentEmployeeId) load(); }, [currentEmployeeId]);

  if (!emp) return <Skeleton className="h-80 w-full" />;

  async function submit() {
    await api.post(`/employees/${currentEmployeeId}/checkins`, { mood, workload, note });
    setNote('');
    setSaved(true);
    load();
    setTimeout(() => setSaved(false), 2500);
  }

  const trend = emp.checkins.slice(-6);
  const maxMood = 10;

  return (
    <div className="max-w-2xl">
      <PageHeader eyebrow="Employee Hub" title="Wellbeing check-in" description="Private by default. Only you see the trend below — this never appears on your manager's dashboard by name." />

      <Card className="p-5 mb-5">
        <p className="text-sm font-medium text-ink mb-4">How's it going this week?</p>
        <div className="flex flex-col gap-4">
          <label className="block">
            <span className="text-xs text-muted flex justify-between mb-1"><span>Mood</span><span className="font-mono">{mood}/10</span></span>
            <input type="range" min="1" max="10" value={mood} onChange={(e) => setMood(+e.target.value)} className="w-full accent-teal" />
          </label>
          <label className="block">
            <span className="text-xs text-muted flex justify-between mb-1"><span>Workload feels…</span><span className="font-mono">{workload}/10</span></span>
            <input type="range" min="1" max="10" value={workload} onChange={(e) => setWorkload(+e.target.value)} className="w-full accent-teal" />
          </label>
          <label className="block">
            <span className="text-xs text-muted mb-1 block">Anything you want to note? (optional, private)</span>
            <textarea value={note} onChange={(e) => setNote(e.target.value)} rows={2}
              className="w-full border border-line rounded-md2 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-teal/30" />
          </label>
          <Button onClick={submit} className="w-fit">{saved ? 'Saved ✓' : 'Submit check-in'}</Button>
        </div>
      </Card>

      <Card className="p-5">
        <p className="text-sm font-medium text-ink mb-4">Your mood trend</p>
        <div className="flex items-end gap-2 h-32">
          {trend.map((c, i) => (
            <div key={i} className="flex-1 flex flex-col items-center gap-1">
              <div className="w-full bg-teal-soft rounded-t-md2 flex items-end" style={{ height: '100%' }}>
                <div className="w-full bg-teal rounded-t-md2" style={{ height: `${(c.mood / maxMood) * 100}%` }} />
              </div>
              <span className="text-[10px] text-muted">{c.date.slice(5)}</span>
            </div>
          ))}
        </div>
      </Card>
    </div>
  );
}
