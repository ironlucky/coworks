import { useEffect, useState } from 'react';
import { api } from '../../lib/api';
import { Card, PageHeader, Button, Badge, Skeleton } from '../../components/ui/Primitives';
import RingGauge from '../../components/ui/RingGauge';

export default function TeamFormation() {
  const [skillsTaxonomy, setSkillsTaxonomy] = useState([]);
  const [departments, setDepartments] = useState([]);
  const [brief, setBrief] = useState('');
  const [department, setDepartment] = useState('Any');
  const [teamSize, setTeamSize] = useState(3);
  const [selectedSkills, setSelectedSkills] = useState([]);
  const [suggestions, setSuggestions] = useState(null);
  const [loading, setLoading] = useState(false);
  const [selectedOption, setSelectedOption] = useState(0);

  useEffect(() => {
    api.get('/skills').then((s) => setSkillsTaxonomy(s));
    api.get('/departments').then(setDepartments);
  }, []);

  function toggleSkill(name) {
    setSelectedSkills((s) => (s.includes(name) ? s.filter((x) => x !== name) : [...s, name]));
  }

  async function runFormation() {
    setLoading(true);
    setSuggestions(null);
    try {
      const result = await api.post('/team-formation', { requiredSkills: selectedSkills, department, teamSize });
      setSuggestions(result);
      setSelectedOption(0);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div>
      <PageHeader eyebrow="Manager Console" title="AI Team Formation" description="Describe the project, pick required skills, and compare suggested team combinations." />

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card className="p-5 h-fit sticky top-0">
          <p className="text-sm font-medium text-ink mb-3">Project brief</p>
          <textarea
            value={brief}
            onChange={(e) => setBrief(e.target.value)}
            rows={3}
            placeholder="e.g. Rebuild the onboarding flow for enterprise customers, launch in 6 weeks…"
            className="w-full border border-line rounded-md2 px-3 py-2 text-sm mb-4 focus:outline-none focus:ring-2 focus:ring-teal/30"
          />

          <div className="grid grid-cols-2 gap-3 mb-4">
            <label className="text-xs text-muted">
              Department pool
              <select value={department} onChange={(e) => setDepartment(e.target.value)} className="w-full mt-1 border border-line rounded-md2 px-2 py-2 text-sm bg-white">
                <option>Any</option>
                {departments.map((d) => <option key={d}>{d}</option>)}
              </select>
            </label>
            <label className="text-xs text-muted">
              Team size
              <input type="number" min={2} max={6} value={teamSize} onChange={(e) => setTeamSize(+e.target.value)}
                className="w-full mt-1 border border-line rounded-md2 px-2 py-2 text-sm" />
            </label>
          </div>

          <p className="text-xs text-muted mb-2">Required skills</p>
          <div className="flex flex-wrap gap-1.5 mb-4 max-h-40 overflow-y-auto scrollbar-thin">
            {skillsTaxonomy.map((s) => (
              <button
                key={s.name}
                onClick={() => toggleSkill(s.name)}
                className={`px-2.5 py-1 rounded-full text-xs border transition-colors ${
                  selectedSkills.includes(s.name) ? 'bg-teal text-white border-teal' : 'border-line text-muted hover:border-teal/40'
                }`}
              >
                {s.name}
              </button>
            ))}
          </div>

          <Button onClick={runFormation} disabled={!selectedSkills.length || loading}>
            {loading ? 'Finding combinations…' : 'Suggest teams'}
          </Button>
        </Card>

        <div>
          {!suggestions && !loading && (
            <Card className="p-8 text-center text-sm text-muted">Pick required skills and run the suggestion engine to see team options here.</Card>
          )}
          {loading && <Skeleton className="h-96 w-full" />}
          {suggestions && (
            <>
              <div className="flex gap-2 mb-4">
                {suggestions.map((opt, i) => (
                  <button key={opt.label} onClick={() => setSelectedOption(i)}
                    className={`flex-1 text-left px-3 py-2.5 rounded-md2 border text-xs ${
                      selectedOption === i ? 'border-teal bg-teal-soft' : 'border-line bg-white'
                    }`}>
                    <p className="font-medium text-ink">{opt.label}</p>
                    <p className="text-muted mt-0.5">{opt.compatibilityScore}% compatibility</p>
                  </button>
                ))}
              </div>

              {(() => {
                const opt = suggestions[selectedOption];
                return (
                  <Card className="p-5">
                    <div className="flex items-center gap-4 mb-4">
                      <RingGauge value={opt.compatibilityScore} tone="teal" sublabel="compat." />
                      <div>
                        <p className="text-sm font-medium text-ink">{opt.label}</p>
                        <p className="text-xs text-muted mt-1">{opt.tradeoff}</p>
                        <div className="flex gap-3 mt-2">
                          <Badge tone="indigo">{opt.teamCoverage}% skill coverage</Badge>
                          <Badge tone="sage">{opt.avgAvailability}% availability</Badge>
                        </div>
                      </div>
                    </div>

                    <div className="flex flex-col gap-2 mb-3">
                      {opt.members.map((m) => (
                        <div key={m.id} className="border border-line rounded-md2 px-3 py-2.5">
                          <div className="flex items-center justify-between">
                            <p className="text-sm text-ink font-medium">{m.name}</p>
                            <span className="font-mono text-xs text-teal-dark">{m.score}% match</span>
                          </div>
                          <p className="text-xs text-muted mt-1">
                            Covers: {m.matched.length ? m.matched.join(', ') : 'none'}
                            {m.missing.length ? ` · Missing: ${m.missing.join(', ')}` : ''}
                          </p>
                        </div>
                      ))}
                    </div>

                    {opt.missingSkills.length > 0 && (
                      <p className="text-xs text-clay">Not yet covered by this team: {opt.missingSkills.join(', ')}</p>
                    )}
                  </Card>
                );
              })()}
            </>
          )}
        </div>
      </div>
    </div>
  );
}
