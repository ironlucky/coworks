const express = require('express');
const cors = require('cors');
const db = require('./db');
const scoring = require('./scoring');
const { SKILL_TAXONOMY, DEPARTMENTS, ROLE_LIBRARY, ROLE_SKILLS } = require('./seedData');

const app = express();
// In production, set FRONTEND_URL to your deployed frontend's origin
// (e.g. https://coworks.vercel.app). Falls back to allowing all origins,
// which is fine for local dev but should be tightened for production.
const allowedOrigin = process.env.FRONTEND_URL || '*';
app.use(cors({ origin: allowedOrigin }));
app.use(express.json());

const ok = (res, data) => res.json(data);
const notFound = (res, msg = 'Not found') => res.status(404).json({ error: msg });

// ---------- helpers ----------
function getEmployeeSkills(employeeId) {
  return db.prepare('SELECT name, category, verified, level FROM employee_skills WHERE employee_id = ?').all(employeeId);
}
function getEmployee(id) {
  const emp = db.prepare('SELECT * FROM employees WHERE id = ?').get(id);
  if (!emp) return null;
  emp.skills = getEmployeeSkills(id);
  emp.checkins = db.prepare('SELECT * FROM wellbeing_checkins WHERE employee_id = ? ORDER BY date ASC').all(id);
  return emp;
}
function skillGapForTarget(currentSkills, targetRole) {
  const required = ROLE_SKILLS[targetRole] || [];
  const owned = new Set(currentSkills.map((s) => s.name));
  const have = required.filter((s) => owned.has(s));
  const gap = required.filter((s) => !owned.has(s));
  const readiness = required.length ? Math.round((have.length / required.length) * 100) : 0;
  return { required, have, gap, readiness };
}

// ============ AUTH / SESSION (mock) ============
app.post('/api/auth/login', (req, res) => {
  const { email } = req.body || {};
  const emp = email ? db.prepare('SELECT * FROM employees WHERE email = ?').get(email) : null;
  const anyManager = db.prepare('SELECT * FROM employees WHERE is_manager = 1 ORDER BY id LIMIT 1').get();
  const anyEmployee = db.prepare('SELECT * FROM employees WHERE is_manager = 0 ORDER BY id LIMIT 1').get();
  ok(res, {
    user: emp || anyEmployee,
    availableRoles: ['candidate', 'employee', 'manager', 'executive'],
    demoManager: anyManager,
    demoEmployee: anyEmployee,
  });
});

app.get('/api/skills', (req, res) => ok(res, SKILL_TAXONOMY));
app.get('/api/departments', (req, res) => ok(res, DEPARTMENTS));
app.get('/api/role-library', (req, res) => ok(res, { ROLE_LIBRARY, ROLE_SKILLS }));

// ============ CANDIDATE PORTAL ============
app.get('/api/candidates', (req, res) => {
  const rows = db.prepare('SELECT * FROM candidates ORDER BY applied_at DESC').all();
  const withScores = rows.map((c) => {
    const tasks = db.prepare('SELECT * FROM tasks WHERE candidate_id = ?').all(c.id);
    const bands = scoring.skillConfidenceScore(tasks);
    const overall = scoring.overallConfidence(bands);
    return { ...c, overall };
  });
  ok(res, withScores);
});

app.get('/api/candidates/:id', (req, res) => {
  const c = db.prepare('SELECT * FROM candidates WHERE id = ?').get(req.params.id);
  if (!c) return notFound(res);
  const skills = db.prepare('SELECT * FROM candidate_skills WHERE candidate_id = ?').all(c.id);
  const tasks = db.prepare('SELECT * FROM tasks WHERE candidate_id = ?').all(c.id);
  const bands = scoring.skillConfidenceScore(tasks);
  const overall = scoring.overallConfidence(bands);
  ok(res, { ...c, skills, tasks, bands, overall });
});

// simulate resume upload -> AI-extracted skills
app.post('/api/candidates', (req, res) => {
  const { name, email, role_applied, resume_filename } = req.body || {};
  if (!name || !role_applied) return res.status(400).json({ error: 'name and role_applied required' });
  const info = db.prepare(`INSERT INTO candidates (name, email, role_applied, status, resume_filename, applied_at)
    VALUES (?, ?, ?, 'Applied', ?, date('now'))`).run(name, email || '', role_applied, resume_filename || 'resume.pdf');
  const candId = info.lastInsertRowid;
  const required = ROLE_SKILLS[role_applied] || [];
  const insSkill = db.prepare('INSERT INTO candidate_skills (candidate_id, name, category, confidence, included) VALUES (?, ?, ?, ?, 1)');
  const pool = SKILL_TAXONOMY;
  const extracted = new Set(required.filter(() => Math.random() < 0.8));
  // add a couple plausible extras
  pool.forEach((s) => { if (!required.includes(s.name) && Math.random() < 0.12) extracted.add(s.name); });
  [...extracted].forEach((name2) => {
    const tax = pool.find((s) => s.name === name2);
    const confidence = Math.random() < 0.4 ? 'high' : Math.random() < 0.7 ? 'medium' : 'low';
    insSkill.run(candId, name2, tax ? tax.category : 'technical', confidence);
  });
  ok(res, { id: candId });
});

app.patch('/api/candidates/:id/skills/:skillId', (req, res) => {
  const { included } = req.body;
  db.prepare('UPDATE candidate_skills SET included = ? WHERE id = ? AND candidate_id = ?')
    .run(included ? 1 : 0, req.params.skillId, req.params.id);
  ok(res, { success: true });
});

app.post('/api/candidates/:id/skills', (req, res) => {
  const { name, category } = req.body;
  const info = db.prepare('INSERT INTO candidate_skills (candidate_id, name, category, confidence, included) VALUES (?, ?, ?, ?, 1)')
    .run(req.params.id, name, category || 'technical', 'self-added');
  ok(res, { id: info.lastInsertRowid });
});

// generate tasks from included skills
app.post('/api/candidates/:id/generate-tasks', (req, res) => {
  const skills = db.prepare('SELECT * FROM candidate_skills WHERE candidate_id = ? AND included = 1').all(req.params.id);
  const existing = db.prepare('SELECT skill FROM tasks WHERE candidate_id = ?').all(req.params.id).map((t) => t.skill);
  const insTask = db.prepare('INSERT INTO tasks (candidate_id, skill, type, est_minutes, status) VALUES (?, ?, ?, ?, ?)');
  const types = ['code', 'scenario', 'case study'];
  skills.forEach((s) => {
    if (existing.includes(s.name)) return;
    const type = s.category === 'technical' ? 'code' : s.category === 'tools' ? 'scenario' : 'case study';
    insTask.run(req.params.id, s.name, type, [15, 20, 30, 45][Math.floor(Math.random() * 4)], 'pending');
  });
  ok(res, { success: true });
});

app.get('/api/candidates/:id/tasks', (req, res) => {
  ok(res, db.prepare('SELECT * FROM tasks WHERE candidate_id = ?').all(req.params.id));
});

// simulate completing a task -> generates a score
app.post('/api/tasks/:taskId/complete', (req, res) => {
  const task = db.prepare('SELECT * FROM tasks WHERE id = ?').get(req.params.taskId);
  if (!task) return notFound(res);
  const base = 50 + Math.random() * 45;
  const score = Math.round(Math.min(98, Math.max(30, base)));
  db.prepare("UPDATE tasks SET status = 'completed', score = ? WHERE id = ?").run(score, req.params.taskId);
  const remaining = db.prepare("SELECT COUNT(*) c FROM tasks WHERE candidate_id = ? AND status != 'completed'").get(task.candidate_id).c;
  if (remaining === 0) {
    db.prepare("UPDATE candidates SET status = 'Assessed' WHERE id = ? AND status = 'Applied'").run(task.candidate_id);
  }
  ok(res, { score });
});

app.patch('/api/candidates/:id/status', (req, res) => {
  const { status } = req.body;
  db.prepare('UPDATE candidates SET status = ? WHERE id = ?').run(status, req.params.id);
  ok(res, { success: true });
});

// ============ EMPLOYEE HUB ============
app.get('/api/employees', (req, res) => {
  const rows = db.prepare('SELECT id, name, title, department, is_manager, workload_hours, tenure_months FROM employees ORDER BY department, name').all();
  ok(res, rows);
});

app.get('/api/employees/:id', (req, res) => {
  const emp = getEmployee(req.params.id);
  if (!emp) return notFound(res);
  const gap = emp.target_role ? skillGapForTarget(emp.skills, emp.target_role) : null;
  ok(res, { ...emp, gap });
});

app.post('/api/employees/:id/checkins', (req, res) => {
  const { mood, workload, note } = req.body;
  db.prepare("INSERT INTO wellbeing_checkins (employee_id, date, mood, workload, note) VALUES (?, date('now'), ?, ?, ?)")
    .run(req.params.id, mood, workload, note || null);
  ok(res, { success: true });
});

app.get('/api/employees/:id/mentors', (req, res) => {
  const emp = getEmployee(req.params.id);
  if (!emp) return notFound(res);
  const gap = emp.target_role ? skillGapForTarget(emp.skills, emp.target_role) : { gap: [] };
  const candidates = db.prepare('SELECT * FROM employees WHERE id != ? AND is_manager = 1').all(req.params.id);
  const suggestions = candidates.map((m) => {
    const mSkills = getEmployeeSkills(m.id).map((s) => s.name);
    const overlap = gap.gap.filter((g) => mSkills.includes(g));
    const relevance = overlap.length + (m.department === emp.department ? 1 : 0);
    return {
      id: m.id,
      name: m.name,
      title: m.title,
      department: m.department,
      matchedSkills: overlap,
      reason: overlap.length
        ? `Strong in ${overlap.slice(0, 2).join(' & ')} — directly closes gaps toward ${emp.target_role || 'your growth goals'}.`
        : `${m.department === emp.department ? 'Same department, ' : ''}broad experience as a ${m.title}.`,
      relevance,
    };
  }).sort((a, b) => b.relevance - a.relevance).slice(0, 4);
  ok(res, suggestions);
});

app.get('/api/learning-resources', (req, res) => {
  const { skill } = req.query;
  if (skill) return ok(res, db.prepare('SELECT * FROM learning_resources WHERE skill = ?').all(skill));
  ok(res, db.prepare('SELECT * FROM learning_resources').all());
});

// ============ MANAGER CONSOLE ============
app.get('/api/teams', (req, res) => {
  const teams = db.prepare('SELECT * FROM teams').all();
  ok(res, teams.map((t) => {
    const members = db.prepare(`SELECT e.* FROM team_members tm JOIN employees e ON e.id = tm.employee_id WHERE tm.team_id = ?`).all(t.id);
    return { ...t, memberCount: members.length, avgWorkload: Math.round(members.reduce((a, m) => a + m.workload_hours, 0) / (members.length || 1)) };
  }));
});

app.get('/api/teams/:id', (req, res) => {
  const team = db.prepare('SELECT * FROM teams WHERE id = ?').get(req.params.id);
  if (!team) return notFound(res);
  const members = db.prepare(`SELECT e.* FROM team_members tm JOIN employees e ON e.id = tm.employee_id WHERE tm.team_id = ?`).all(team.id)
    .map((m) => ({ ...m, skills: getEmployeeSkills(m.id) }));
  const allSkills = [...new Set(members.flatMap((m) => m.skills.map((s) => s.name)))];
  ok(res, { ...team, members, allSkills });
});

app.post('/api/team-formation', (req, res) => {
  const { requiredSkills, department, teamSize } = req.body;
  let pool = db.prepare('SELECT * FROM employees WHERE is_manager = 0').all();
  if (department && department !== 'Any') pool = pool.filter((e) => e.department === department);
  pool = pool.map((e) => ({ ...e, skills: getEmployeeSkills(e.id) }));
  const suggestions = scoring.suggestTeamFormations(requiredSkills || [], pool, teamSize || 3);
  ok(res, suggestions);
});

app.get('/api/teams/:id/risk-flags', (req, res) => {
  const team = db.prepare('SELECT * FROM teams WHERE id = ?').get(req.params.id);
  if (!team) return notFound(res);
  const members = db.prepare(`SELECT e.* FROM team_members tm JOIN employees e ON e.id = tm.employee_id WHERE tm.team_id = ?`).all(team.id)
    .map((m) => ({ ...m, checkins: db.prepare('SELECT * FROM wellbeing_checkins WHERE employee_id = ? ORDER BY date ASC').all(m.id) }));
  const flags = scoring.computeRiskFlags({ members });
  ok(res, flags);
});

app.get('/api/teams/:id/report', (req, res) => {
  const team = db.prepare('SELECT * FROM teams WHERE id = ?').get(req.params.id);
  if (!team) return notFound(res);
  const members = db.prepare(`SELECT e.* FROM team_members tm JOIN employees e ON e.id = tm.employee_id WHERE tm.team_id = ?`).all(team.id);
  const avgWorkload = Math.round(members.reduce((a, m) => a + m.workload_hours, 0) / (members.length || 1));
  const avgTenure = Math.round(members.reduce((a, m) => a + m.tenure_months, 0) / (members.length || 1));
  const flags = scoring.computeRiskFlags({ members: members.map((m) => ({ ...m, checkins: db.prepare('SELECT * FROM wellbeing_checkins WHERE employee_id = ? ORDER BY date ASC').all(m.id) })) });
  ok(res, { team, headcount: members.length, avgWorkload, avgTenure, flagCount: flags.length, flags });
});

app.get('/api/hiring', (req, res) => {
  const { role } = req.query;
  let candidates = db.prepare('SELECT * FROM candidates').all();
  if (role) candidates = candidates.filter((c) => c.role_applied === role);
  const ranked = candidates.map((c) => {
    const tasks = db.prepare('SELECT * FROM tasks WHERE candidate_id = ?').all(c.id);
    const bands = scoring.skillConfidenceScore(tasks);
    const overall = scoring.overallConfidence(bands);
    return { ...c, overall };
  }).sort((a, b) => (b.overall.score || 0) - (a.overall.score || 0));
  ok(res, ranked);
});

// ============ EXECUTIVE COMMAND CENTER ============
app.get('/api/org/health', (req, res) => {
  const depts = DEPARTMENTS.map((dept) => {
    const members = db.prepare('SELECT * FROM employees WHERE department = ?').all(dept);
    const avgWorkload = Math.round(members.reduce((a, m) => a + m.workload_hours, 0) / (members.length || 1));
    const checkinRows = members.flatMap((m) => db.prepare('SELECT mood FROM wellbeing_checkins WHERE employee_id = ? ORDER BY date DESC LIMIT 1').all(m.id));
    const avgMood = checkinRows.length ? Math.round((checkinRows.reduce((a, c) => a + c.mood, 0) / checkinRows.length) * 10) / 10 : null;
    const collaborationIndex = Math.max(40, Math.min(98, Math.round(100 - Math.abs(avgWorkload - 40) * 1.4)));
    return { department: dept, headcount: members.length, avgWorkload, avgMood, collaborationIndex };
  });
  const orgAvgMood = Math.round((depts.reduce((a, d) => a + (d.avgMood || 6), 0) / depts.length) * 10) / 10;
  const orgCollab = Math.round(depts.reduce((a, d) => a + d.collaborationIndex, 0) / depts.length);
  ok(res, { departments: depts, orgAvgMood, orgCollabIndex: orgCollab, trend: orgCollab >= 70 ? 'up' : 'down' });
});

app.get('/api/org/skill-readiness', (req, res) => {
  const matrix = DEPARTMENTS.map((dept) => {
    const members = db.prepare('SELECT id FROM employees WHERE department = ?').all(dept);
    const roles = ROLE_LIBRARY[dept] || [];
    const criticalSkills = [...new Set(roles.flatMap((r) => ROLE_SKILLS[r] || []))].slice(0, 6);
    const skillCoverage = criticalSkills.map((skill) => {
      const havers = members.filter((m) => getEmployeeSkills(m.id).some((s) => s.name === skill)).length;
      const pct = members.length ? Math.round((havers / members.length) * 100) : 0;
      let severity = 'low';
      if (pct < 40) severity = 'high';
      else if (pct < 70) severity = 'medium';
      return { skill, pct, severity };
    });
    return { department: dept, skillCoverage };
  });
  ok(res, matrix);
});

app.get('/api/org/risk', (req, res) => {
  const teams = db.prepare('SELECT * FROM teams').all();
  const byDept = teams.map((t) => {
    const members = db.prepare(`SELECT e.* FROM team_members tm JOIN employees e ON e.id = tm.employee_id WHERE tm.team_id = ?`).all(t.id)
      .map((m) => ({ ...m, checkins: db.prepare('SELECT * FROM wellbeing_checkins WHERE employee_id = ? ORDER BY date ASC').all(m.id) }));
    const flags = scoring.computeRiskFlags({ members });
    const high = flags.filter((f) => f.severity === 'high').length;
    const medium = flags.filter((f) => f.severity === 'medium').length;
    const low = flags.filter((f) => f.severity === 'low').length;
    const riskIndex = Math.min(100, high * 18 + medium * 9 + low * 3);
    return { department: t.department, headcount: members.length, high, medium, low, riskIndex };
  });
  ok(res, byDept.sort((a, b) => b.riskIndex - a.riskIndex));
});

app.post('/api/org/simulate', (req, res) => {
  const { department, hires = 0, attritionPct = 0, restructurePct = 0 } = req.body;
  const employees = department && department !== 'Org-wide'
    ? db.prepare('SELECT * FROM employees WHERE department = ?').all(department)
    : db.prepare('SELECT * FROM employees').all();
  const readiness = db.prepare('SELECT skillCoverage FROM (SELECT 1 skillCoverage)').get(); // placeholder unused
  // baseline coverage: reuse skill-readiness calc averaged
  let coverageSum = 0, coverageCount = 0;
  const depts = department && department !== 'Org-wide' ? [department] : DEPARTMENTS;
  depts.forEach((dept) => {
    const members = db.prepare('SELECT id FROM employees WHERE department = ?').all(dept);
    const roles = ROLE_LIBRARY[dept] || [];
    const criticalSkills = [...new Set(roles.flatMap((r) => ROLE_SKILLS[r] || []))].slice(0, 6);
    criticalSkills.forEach((skill) => {
      const havers = members.filter((m) => getEmployeeSkills(m.id).some((s) => s.name === skill)).length;
      coverageSum += members.length ? (havers / members.length) * 100 : 0;
      coverageCount += 1;
    });
  });
  const avgSkillCoverage = coverageCount ? Math.round(coverageSum / coverageCount) : 50;
  const avgCost = employees.length * 118000; // fully-loaded cost assumption
  const avgWorkload = Math.round(employees.reduce((a, m) => a + m.workload_hours, 0) / (employees.length || 1));
  const teamHealth = Math.max(10, Math.min(100, Math.round(100 - Math.abs(avgWorkload - 38) * 2)));

  const baseline = { headcount: employees.length, avgSkillCoverage, avgCost, teamHealth };
  const result = scoring.simulateScenario(baseline, { hires, attritionPct, restructurePct });
  ok(res, result);
});

app.get('/api/org/leadership-pipeline', (req, res) => {
  const managers = db.prepare('SELECT * FROM employees WHERE is_manager = 1').all();
  const pipeline = managers.map((m) => {
    const reports = db.prepare('SELECT * FROM employees WHERE manager_id = ?').all(m.id);
    const successors = reports.map((r) => {
      const skills = getEmployeeSkills(r.id);
      const gap = skillGapForTarget(skills, m.title);
      return { id: r.id, name: r.name, title: r.title, readiness: gap.readiness };
    }).sort((a, b) => b.readiness - a.readiness);
    return { roleId: m.id, role: m.title, department: m.department, incumbent: m.name, successors: successors.slice(0, 3) };
  });
  ok(res, pipeline);
});

const PORT = process.env.PORT || 4000;
app.listen(PORT, () => console.log(`CoWorks API listening on http://localhost:${PORT}`));
