// Lightweight, explainable heuristic models standing in for CoWorks' AI engine.
// Every function returns a score AND a `why` breakdown so the UI can show reasoning
// (per design rule: "Every AI score needs a why").

function skillConfidenceScore(taskRows) {
  // taskRows: [{skill, status, score, est_minutes}]
  return taskRows.map((t) => {
    if (t.status !== 'completed' || t.score == null) {
      return { skill: t.skill, band: 'pending', score: null, why: 'Task not yet completed.' };
    }
    let band = 'emerging';
    if (t.score >= 80) band = 'strong';
    else if (t.score >= 55) band = 'moderate';
    return {
      skill: t.skill,
      band,
      score: t.score,
      why: `Scored ${t.score}/100 on a ${t.est_minutes}-minute ${t.type || 'practical'} task assessing ${t.skill}.`,
    };
  });
}

function overallConfidence(bands) {
  const scored = bands.filter((b) => b.score != null);
  if (!scored.length) return { score: null, label: 'Not yet assessed' };
  const avg = Math.round(scored.reduce((a, b) => a + b.score, 0) / scored.length);
  let label = 'Emerging fit';
  if (avg >= 80) label = 'Strong fit';
  else if (avg >= 55) label = 'Moderate fit';
  return { score: avg, label };
}

// Compatibility between a set of employees and a project's required skills.
// Returns 0-100 with a breakdown of matched / missing skills.
function teamCompatibility(requiredSkills, members) {
  // members: [{id, name, skills: [{name, level, verified}], workload_hours}]
  const memberScores = members.map((m) => {
    const ownedNames = new Set(m.skills.map((s) => s.name));
    const matched = requiredSkills.filter((s) => ownedNames.has(s));
    const coverage = requiredSkills.length ? matched.length / requiredSkills.length : 0;
    const verifiedBonus = matched.filter((s) => m.skills.find((x) => x.name === s && x.verified)).length;
    const availability = Math.max(0, Math.min(1, (48 - m.workload_hours) / 20)); // more free hours = more available
    const raw = coverage * 0.7 + (verifiedBonus / Math.max(1, requiredSkills.length)) * 0.15 + availability * 0.15;
    return {
      id: m.id,
      name: m.name,
      matched,
      missing: requiredSkills.filter((s) => !ownedNames.has(s)),
      coverage: Math.round(coverage * 100),
      availability: Math.round(availability * 100),
      score: Math.round(raw * 100),
    };
  });
  const teamCoverageSet = new Set();
  memberScores.forEach((m) => m.matched.forEach((s) => teamCoverageSet.add(s)));
  const teamCoverage = requiredSkills.length ? Math.round((teamCoverageSet.size / requiredSkills.length) * 100) : 0;
  const avgAvailability = Math.round(memberScores.reduce((a, m) => a + m.availability, 0) / (memberScores.length || 1));
  const compatibilityScore = Math.round(teamCoverage * 0.75 + avgAvailability * 0.25);
  return {
    compatibilityScore,
    teamCoverage,
    avgAvailability,
    members: memberScores.sort((a, b) => b.score - a.score),
    missingSkills: requiredSkills.filter((s) => !teamCoverageSet.has(s)),
  };
}

// Suggest N team combinations from a candidate pool of employees for a project brief.
function suggestTeamFormations(requiredSkills, pool, teamSize = 3) {
  // Greedy set-cover style pick for "best skill match" option
  const bySkillMatch = greedyPick(requiredSkills, pool, teamSize, 'skillFirst');
  const byAvailability = greedyPick(requiredSkills, pool, teamSize, 'availabilityFirst');
  const balanced = greedyPick(requiredSkills, pool, teamSize, 'balanced');

  const label = (members, tag) => {
    const compat = teamCompatibility(requiredSkills, members);
    return {
      label: tag,
      members: compat.members,
      compatibilityScore: compat.compatibilityScore,
      teamCoverage: compat.teamCoverage,
      avgAvailability: compat.avgAvailability,
      missingSkills: compat.missingSkills,
    };
  };

  return [
    { ...label(bySkillMatch, 'Best skill match'), tradeoff: 'Highest coverage of required skills; may include busier members.' },
    { ...label(byAvailability, 'Fastest to start'), tradeoff: 'Prioritizes people with the most free capacity; some skill gaps possible.' },
    { ...label(balanced, 'Balanced'), tradeoff: 'Trades a little coverage for a healthier workload spread.' },
  ];
}

function greedyPick(requiredSkills, pool, teamSize, strategy) {
  const remaining = [...pool];
  const picked = [];
  const covered = new Set();
  for (let i = 0; i < teamSize && remaining.length; i++) {
    remaining.sort((a, b) => {
      const aNew = a.skills.filter((s) => requiredSkills.includes(s.name) && !covered.has(s.name)).length;
      const bNew = b.skills.filter((s) => requiredSkills.includes(s.name) && !covered.has(s.name)).length;
      const aAvail = 48 - a.workload_hours;
      const bAvail = 48 - b.workload_hours;
      if (strategy === 'skillFirst') return bNew - aNew || bAvail - aAvail;
      if (strategy === 'availabilityFirst') return bAvail - aAvail || bNew - aNew;
      // balanced
      const aScore = aNew * 2 + aAvail * 0.1;
      const bScore = bNew * 2 + bAvail * 0.1;
      return bScore - aScore;
    });
    const chosen = remaining.shift();
    chosen.skills.forEach((s) => { if (requiredSkills.includes(s.name)) covered.add(s.name); });
    picked.push(chosen);
  }
  return picked;
}

// Risk flags: workload imbalance, disengagement trend, conflict-risk proxy
function computeRiskFlags(team) {
  // team: {members: [{id,name,workload_hours, checkins:[{mood,workload}], tenure_months}]}
  const flags = [];
  const workloads = team.members.map((m) => m.workload_hours);
  const avgWorkload = workloads.reduce((a, b) => a + b, 0) / (workloads.length || 1);

  team.members.forEach((m) => {
    if (m.workload_hours >= 48) {
      flags.push({
        employee_id: m.id,
        name: m.name,
        type: 'workload_imbalance',
        severity: m.workload_hours >= 52 ? 'high' : 'medium',
        reason: `Logging ~${m.workload_hours}h/week, ${Math.round(m.workload_hours - avgWorkload)}h above the team average of ${Math.round(avgWorkload)}h.`,
      });
    }
    if (m.checkins && m.checkins.length >= 3) {
      const recent = m.checkins.slice(-3);
      const trend = recent[2].mood - recent[0].mood;
      if (trend <= -3) {
        flags.push({
          employee_id: m.id,
          name: m.name,
          type: 'disengagement_trend',
          severity: trend <= -5 ? 'high' : 'medium',
          reason: `Self-reported mood dropped ${Math.abs(trend)} points over the last 3 check-ins — worth a check-in.`,
        });
      }
    }
    if (m.tenure_months <= 3 && m.workload_hours >= 45) {
      flags.push({
        employee_id: m.id,
        name: m.name,
        type: 'conflict_risk',
        severity: 'low',
        reason: `New to the team (${m.tenure_months} mo) and already carrying a heavy load — onboarding support may help.`,
      });
    }
  });
  return flags;
}

// What-if simulator: adjust hiring/attrition/restructuring and project impact
function simulateScenario(baseline, changes) {
  // baseline: {headcount, avgSkillCoverage, avgCost, teamHealth}
  // changes: {hires, attritionPct, restructurePct, targetDept}
  const hires = changes.hires || 0;
  const attritionPct = (changes.attritionPct || 0) / 100;
  const restructurePct = (changes.restructurePct || 0) / 100;

  const newHeadcount = Math.max(1, Math.round(baseline.headcount * (1 - attritionPct) + hires));
  const netChangeRatio = newHeadcount / baseline.headcount;

  // more hires -> more skill coverage but diminishing returns; attrition hurts coverage disproportionately
  const coverageDelta = hires * 1.8 - attritionPct * 100 * 1.3 + restructurePct * 100 * 0.4;
  const newCoverage = Math.max(10, Math.min(100, Math.round(baseline.avgSkillCoverage + coverageDelta)));

  const costPerHead = baseline.avgCost / baseline.headcount;
  const newCost = Math.round(costPerHead * newHeadcount);

  // health: hires + restructuring help distribute load, attrition burdens survivors short-term
  const healthDelta = hires * 1.2 - attritionPct * 100 * 1.6 - restructurePct * 100 * 0.3;
  const newHealth = Math.max(10, Math.min(100, Math.round(baseline.teamHealth + healthDelta)));

  return {
    before: baseline,
    after: {
      headcount: newHeadcount,
      avgSkillCoverage: newCoverage,
      avgCost: newCost,
      teamHealth: newHealth,
    },
    deltas: {
      headcount: newHeadcount - baseline.headcount,
      avgSkillCoverage: newCoverage - baseline.avgSkillCoverage,
      avgCost: newCost - baseline.avgCost,
      teamHealth: newHealth - baseline.teamHealth,
    },
  };
}

module.exports = {
  skillConfidenceScore,
  overallConfidence,
  teamCompatibility,
  suggestTeamFormations,
  computeRiskFlags,
  simulateScenario,
};
