import { useEffect, useState } from 'react';
import { api } from '../../lib/api';
import { Card, PageHeader, Button, Skeleton } from '../../components/ui/Primitives';

function Delta({ value, suffix = '', invert = false }) {
  const good = invert ? value < 0 : value > 0;
  const color = value === 0 ? 'text-muted' : good ? 'text-teal' : 'text-clay';
  const sign = value > 0 ? '+' : '';
  return <span className={`font-mono text-xs ${color}`}>{sign}{value}{suffix}</span>;
}

export default function Simulator() {
  const [departments, setDepartments] = useState([]);
  const [department, setDepartment] = useState('Org-wide');
  const [hires, setHires] = useState(0);
  const [attritionPct, setAttritionPct] = useState(0);
  const [restructurePct, setRestructurePct] = useState(0);
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    api.get('/departments').then(setDepartments);
  }, []);

  async function run() {
    setLoading(true);
    try {
      const r = await api.post('/org/simulate', { department, hires, attritionPct, restructurePct });
      setResult(r);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => { run(); /* eslint-disable-next-line */ }, [department]);

  return (
    <div>
      <PageHeader eyebrow="Executive Command Center" title="What-If Simulator" description="Model hiring, attrition, and restructuring scenarios before you commit to them." />

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card className="p-5 h-fit">
          <p className="text-sm font-medium text-ink mb-4">Scenario inputs</p>

          <label className="block mb-4">
            <span className="text-xs text-muted mb-1 block">Scope</span>
            <select value={department} onChange={(e) => setDepartment(e.target.value)} className="w-full border border-line rounded-md2 px-3 py-2 text-sm bg-white">
              <option>Org-wide</option>
              {departments.map((d) => <option key={d}>{d}</option>)}
            </select>
          </label>

          <label className="block mb-4">
            <span className="text-xs text-muted flex justify-between mb-1"><span>New hires</span><span className="font-mono">{hires}</span></span>
            <input type="range" min="0" max="20" value={hires} onChange={(e) => setHires(+e.target.value)} className="w-full accent-teal" />
          </label>

          <label className="block mb-4">
            <span className="text-xs text-muted flex justify-between mb-1"><span>Attrition</span><span className="font-mono">{attritionPct}%</span></span>
            <input type="range" min="0" max="30" value={attritionPct} onChange={(e) => setAttritionPct(+e.target.value)} className="w-full accent-clay" />
          </label>

          <label className="block mb-5">
            <span className="text-xs text-muted flex justify-between mb-1"><span>Restructuring</span><span className="font-mono">{restructurePct}%</span></span>
            <input type="range" min="0" max="40" value={restructurePct} onChange={(e) => setRestructurePct(+e.target.value)} className="w-full accent-indigo" />
          </label>

          <Button onClick={run} disabled={loading}>{loading ? 'Simulating…' : 'Run simulation'}</Button>
        </Card>

        <div>
          {!result ? <Skeleton className="h-80 w-full" /> : (
            <Card className="p-5">
              <p className="text-sm font-medium text-ink mb-4">Before → After</p>
              <div className="grid grid-cols-2 gap-4">
                {[
                  { key: 'headcount', label: 'Headcount', suffix: '' },
                  { key: 'avgSkillCoverage', label: 'Skill coverage', suffix: '%' },
                  { key: 'avgCost', label: 'Est. cost', suffix: '', money: true },
                  { key: 'teamHealth', label: 'Team health', suffix: '' },
                ].map((row) => (
                  <div key={row.key} className="border border-line rounded-md2 p-3">
                    <p className="text-xs text-muted mb-1">{row.label}</p>
                    <div className="flex items-baseline gap-2">
                      <span className="font-mono text-sm text-muted line-through">
                        {row.money ? `$${(result.before[row.key] / 1000).toFixed(0)}k` : result.before[row.key]}{row.suffix}
                      </span>
                      <span className="font-mono text-lg text-ink">
                        {row.money ? `$${(result.after[row.key] / 1000).toFixed(0)}k` : result.after[row.key]}{row.suffix}
                      </span>
                    </div>
                    <Delta
                      value={row.money ? Math.round(result.deltas[row.key] / 1000) : result.deltas[row.key]}
                      suffix={row.money ? 'k' : row.suffix}
                      invert={row.key === 'avgCost'}
                    />
                  </div>
                ))}
              </div>
              <p className="text-xs text-muted mt-4 leading-relaxed">
                Estimated impact on skill coverage, cost, and team health from adjusting headcount by this scenario, relative to current baseline for {department}.
              </p>
            </Card>
          )}
        </div>
      </div>
    </div>
  );
}
