// Deterministic mock data generator for CoWorks
// Seeded PRNG so data is stable across restarts
function mulberry32(a) {
  return function () {
    a |= 0; a = (a + 0x6D2B79F5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
const rand = mulberry32(42);
const pick = (arr) => arr[Math.floor(rand() * arr.length)];
const pickN = (arr, n) => {
  const copy = [...arr];
  const out = [];
  for (let i = 0; i < n && copy.length; i++) {
    out.push(copy.splice(Math.floor(rand() * copy.length), 1)[0]);
  }
  return out;
};
const int = (min, max) => Math.floor(rand() * (max - min + 1)) + min;

const SKILL_TAXONOMY = [
  // technical
  { name: 'JavaScript', category: 'technical' },
  { name: 'TypeScript', category: 'technical' },
  { name: 'Python', category: 'technical' },
  { name: 'SQL', category: 'technical' },
  { name: 'React', category: 'technical' },
  { name: 'Node.js', category: 'technical' },
  { name: 'Data Modeling', category: 'technical' },
  { name: 'Machine Learning', category: 'technical' },
  { name: 'Cloud Infrastructure', category: 'technical' },
  { name: 'API Design', category: 'technical' },
  // tools
  { name: 'Figma', category: 'tools' },
  { name: 'Salesforce', category: 'tools' },
  { name: 'Jira', category: 'tools' },
  { name: 'Tableau', category: 'tools' },
  { name: 'Excel / Sheets', category: 'tools' },
  { name: 'Git', category: 'tools' },
  // soft skills
  { name: 'Stakeholder Communication', category: 'soft' },
  { name: 'Project Management', category: 'soft' },
  { name: 'Mentorship', category: 'soft' },
  { name: 'Negotiation', category: 'soft' },
  { name: 'Public Speaking', category: 'soft' },
  { name: 'Cross-team Collaboration', category: 'soft' },
];

const DEPARTMENTS = ['Engineering', 'Product', 'Design', 'Sales', 'Customer Success', 'People Ops'];

const ROLE_LIBRARY = {
  Engineering: ['Software Engineer', 'Senior Software Engineer', 'Engineering Manager', 'Staff Engineer'],
  Product: ['Product Manager', 'Senior Product Manager', 'Product Analyst'],
  Design: ['Product Designer', 'Senior Product Designer', 'Design Lead'],
  Sales: ['Account Executive', 'Sales Manager', 'SDR'],
  'Customer Success': ['CS Manager', 'Support Specialist'],
  'People Ops': ['HR Business Partner', 'Recruiter', 'People Ops Lead'],
};

const ROLE_SKILLS = {
  'Software Engineer': ['JavaScript', 'TypeScript', 'React', 'Node.js', 'Git', 'API Design'],
  'Senior Software Engineer': ['TypeScript', 'React', 'Node.js', 'Cloud Infrastructure', 'API Design', 'Mentorship'],
  'Engineering Manager': ['Project Management', 'Stakeholder Communication', 'Mentorship', 'Cross-team Collaboration', 'API Design'],
  'Staff Engineer': ['Cloud Infrastructure', 'Data Modeling', 'API Design', 'Mentorship', 'TypeScript'],
  'Product Manager': ['Project Management', 'Stakeholder Communication', 'Excel / Sheets', 'Jira', 'Cross-team Collaboration'],
  'Senior Product Manager': ['Project Management', 'Stakeholder Communication', 'Negotiation', 'Data Modeling', 'Public Speaking'],
  'Product Analyst': ['SQL', 'Tableau', 'Excel / Sheets', 'Data Modeling'],
  'Product Designer': ['Figma', 'Cross-team Collaboration', 'Stakeholder Communication'],
  'Senior Product Designer': ['Figma', 'Mentorship', 'Stakeholder Communication', 'Public Speaking'],
  'Design Lead': ['Figma', 'Mentorship', 'Project Management', 'Public Speaking'],
  'Account Executive': ['Salesforce', 'Negotiation', 'Public Speaking', 'Stakeholder Communication'],
  'Sales Manager': ['Salesforce', 'Negotiation', 'Mentorship', 'Project Management'],
  SDR: ['Salesforce', 'Public Speaking', 'Stakeholder Communication'],
  'CS Manager': ['Salesforce', 'Stakeholder Communication', 'Project Management', 'Mentorship'],
  'Support Specialist': ['Salesforce', 'Stakeholder Communication', 'Jira'],
  'HR Business Partner': ['Stakeholder Communication', 'Negotiation', 'Project Management'],
  Recruiter: ['Stakeholder Communication', 'Public Speaking', 'Excel / Sheets'],
  'People Ops Lead': ['Project Management', 'Stakeholder Communication', 'Mentorship'],
};

const FIRST_NAMES = ['Amara', 'Kenji', 'Priya', 'Diego', 'Fatima', 'Liam', 'Sofia', 'Noah', 'Yuki', 'Elena', 'Malik', 'Ingrid', 'Rafael', 'Chidi', 'Mei', 'Owen', 'Zara', 'Tomas', 'Aisha', 'Leo', 'Nadia', 'Sam', 'Ravi', 'Clara', 'Jonas', 'Ines', 'Kwame', 'Petra'];
const LAST_NAMES = ['Okafor', 'Tanaka', 'Sharma', 'Alvarez', 'Haddad', 'Byrne', 'Costa', 'Bergström', 'Nakamura', 'Petrova', 'Diallo', 'Larsen', 'Silva', 'Mensah', 'Chen', 'Doyle', 'Hassan', 'Novak', 'Khan', 'Murphy'];

function fullName() {
  return `${pick(FIRST_NAMES)} ${pick(LAST_NAMES)}`;
}

function buildSkillSet(role, coverage = 0.75) {
  const required = ROLE_SKILLS[role] || [];
  const owned = required.filter(() => rand() < coverage + 0.2);
  const extras = pickN(SKILL_TAXONOMY.map((s) => s.name).filter((s) => !required.includes(s)), int(1, 3));
  const all = [...new Set([...owned, ...extras])];
  return all.map((name) => {
    const tax = SKILL_TAXONOMY.find((s) => s.name === name);
    return {
      name,
      category: tax ? tax.category : 'technical',
      verified: rand() < 0.7 ? 1 : 0,
      level: pick(['emerging', 'moderate', 'strong']),
    };
  });
}

function seed(db) {
  db.exec(`
    CREATE TABLE IF NOT EXISTS skills (id INTEGER PRIMARY KEY, name TEXT UNIQUE, category TEXT);
    CREATE TABLE IF NOT EXISTS employees (
      id INTEGER PRIMARY KEY, name TEXT, email TEXT, title TEXT, department TEXT,
      manager_id INTEGER, is_manager INTEGER DEFAULT 0, tenure_months INTEGER,
      workload_hours INTEGER, target_role TEXT, avatar_seed TEXT
    );
    CREATE TABLE IF NOT EXISTS employee_skills (
      id INTEGER PRIMARY KEY, employee_id INTEGER, name TEXT, category TEXT, verified INTEGER, level TEXT
    );
    CREATE TABLE IF NOT EXISTS teams (id INTEGER PRIMARY KEY, name TEXT, manager_id INTEGER, department TEXT);
    CREATE TABLE IF NOT EXISTS team_members (id INTEGER PRIMARY KEY, team_id INTEGER, employee_id INTEGER);
    CREATE TABLE IF NOT EXISTS wellbeing_checkins (
      id INTEGER PRIMARY KEY, employee_id INTEGER, date TEXT, mood INTEGER, workload INTEGER, note TEXT
    );
    CREATE TABLE IF NOT EXISTS mentors (
      id INTEGER PRIMARY KEY, employee_id INTEGER, mentor_id INTEGER, status TEXT, reason TEXT
    );
    CREATE TABLE IF NOT EXISTS learning_resources (
      id INTEGER PRIMARY KEY, skill TEXT, title TEXT, provider TEXT, hours INTEGER
    );
    CREATE TABLE IF NOT EXISTS learning_progress (
      id INTEGER PRIMARY KEY, employee_id INTEGER, resource_id INTEGER, progress INTEGER
    );
    CREATE TABLE IF NOT EXISTS candidates (
      id INTEGER PRIMARY KEY, name TEXT, email TEXT, role_applied TEXT, status TEXT,
      resume_filename TEXT, applied_at TEXT
    );
    CREATE TABLE IF NOT EXISTS candidate_skills (
      id INTEGER PRIMARY KEY, candidate_id INTEGER, name TEXT, category TEXT, confidence TEXT, included INTEGER DEFAULT 1
    );
    CREATE TABLE IF NOT EXISTS tasks (
      id INTEGER PRIMARY KEY, candidate_id INTEGER, skill TEXT, type TEXT, est_minutes INTEGER,
      status TEXT DEFAULT 'pending', score INTEGER
    );
    CREATE TABLE IF NOT EXISTS risk_flags (
      id INTEGER PRIMARY KEY, employee_id INTEGER, team_id INTEGER, type TEXT, severity TEXT, reason TEXT, created_at TEXT
    );
  `);

  const already = db.prepare('SELECT COUNT(*) c FROM employees').get().c;
  if (already > 0) return; // already seeded

  const insSkill = db.prepare('INSERT OR IGNORE INTO skills (name, category) VALUES (?, ?)');
  SKILL_TAXONOMY.forEach((s) => insSkill.run(s.name, s.category));

  const insEmp = db.prepare(`INSERT INTO employees
    (name, email, title, department, manager_id, is_manager, tenure_months, workload_hours, target_role, avatar_seed)
    VALUES (@name, @email, @title, @department, @manager_id, @is_manager, @tenure_months, @workload_hours, @target_role, @avatar_seed)`);
  const insEmpSkill = db.prepare('INSERT INTO employee_skills (employee_id, name, category, verified, level) VALUES (?, ?, ?, ?, ?)');
  const insTeam = db.prepare('INSERT INTO teams (name, manager_id, department) VALUES (?, ?, ?)');
  const insTeamMember = db.prepare('INSERT INTO team_members (team_id, employee_id) VALUES (?, ?)');
  const insCheckin = db.prepare('INSERT INTO wellbeing_checkins (employee_id, date, mood, workload, note) VALUES (?, ?, ?, ?, ?)');
  const insLearning = db.prepare('INSERT INTO learning_resources (skill, title, provider, hours) VALUES (?, ?, ?, ?)');
  const insCandidate = db.prepare(`INSERT INTO candidates (name, email, role_applied, status, resume_filename, applied_at)
    VALUES (@name, @email, @role_applied, @status, @resume_filename, @applied_at)`);
  const insCandSkill = db.prepare('INSERT INTO candidate_skills (candidate_id, name, category, confidence, included) VALUES (?, ?, ?, ?, 1)');
  const insTask = db.prepare('INSERT INTO tasks (candidate_id, skill, type, est_minutes, status, score) VALUES (?, ?, ?, ?, ?, ?)');

  // --- Managers + org structure: create teams per department, then employees ---
  const teamIds = {};
  const managerIdByDept = {};

  DEPARTMENTS.forEach((dept) => {
    const roles = ROLE_LIBRARY[dept];
    const managerTitle = roles[roles.length - 1]; // most senior title acts as manager-ish
    const managerId = insEmp.run({
      name: fullName(),
      email: `manager.${dept.toLowerCase().replace(/\s/g, '')}@coworks.io`,
      title: dept === 'Engineering' ? 'Engineering Manager' : `${dept} Lead`,
      department: dept,
      manager_id: null,
      is_manager: 1,
      tenure_months: int(24, 96),
      workload_hours: int(38, 46),
      target_role: null,
      avatar_seed: fullName(),
    }).lastInsertRowid;
    buildSkillSet('Engineering Manager', 0.8).forEach((s) => insEmpSkill.run(managerId, s.name, s.category, s.verified, s.level));
    managerIdByDept[dept] = managerId;
    const teamId = insTeam.run(`${dept} Team`, managerId, dept).lastInsertRowid;
    teamIds[dept] = teamId;
    insTeamMember.run(teamId, managerId);
  });

  DEPARTMENTS.forEach((dept) => {
    const roles = ROLE_LIBRARY[dept];
    const count = int(4, 6);
    for (let i = 0; i < count; i++) {
      const title = pick(roles);
      const tenure = int(2, 60);
      const workload = int(28, 52);
      const wantsPromotion = rand() < 0.4;
      const nextRoles = roles.filter((r) => r !== title);
      const empId = insEmp.run({
        name: fullName(),
        email: `employee${teamIds[dept]}${i}@coworks.io`,
        title,
        department: dept,
        manager_id: managerIdByDept[dept],
        is_manager: 0,
        tenure_months: tenure,
        workload_hours: workload,
        target_role: wantsPromotion && nextRoles.length ? pick(nextRoles) : null,
        avatar_seed: fullName(),
      }).lastInsertRowid;
      buildSkillSet(title).forEach((s) => insEmpSkill.run(empId, s.name, s.category, s.verified, s.level));
      insTeamMember.run(teamIds[dept], empId);

      // wellbeing check-ins, last 6 periods
      let mood = int(5, 9);
      for (let p = 5; p >= 0; p--) {
        mood = Math.max(1, Math.min(10, mood + int(-2, 2)));
        const wl = Math.max(1, Math.min(10, Math.round(workload / 5) + int(-1, 1)));
        insCheckin.run(empId, `2026-${String(8 - p > 0 ? 8 - p : 12 + (8 - p)).padStart(2, '0')}-01`, mood, wl, null);
      }
    }
  });

  // learning resources per skill
  const providers = ['Internal Academy', 'Coursera', 'LinkedIn Learning', 'O\'Reilly', 'Pluralsight'];
  SKILL_TAXONOMY.forEach((s) => {
    const n = int(1, 2);
    for (let i = 0; i < n; i++) {
      insLearning.run(s.name, `${s.name} ${pick(['Fundamentals', 'in Practice', 'for Teams', 'Deep Dive'])}`, pick(providers), int(2, 12));
    }
  });

  // --- Candidates ---
  const CANDIDATE_ROLES = ['Software Engineer', 'Senior Software Engineer', 'Product Manager', 'Product Designer', 'Account Executive', 'Data Analyst'];
  ROLE_SKILLS['Data Analyst'] = ['SQL', 'Tableau', 'Excel / Sheets', 'Data Modeling'];
  const statuses = ['Applied', 'Assessed', 'Under review', 'Interview', 'Decision'];
  for (let i = 0; i < 14; i++) {
    const roleApplied = pick(CANDIDATE_ROLES);
    const status = pick(statuses);
    const candId = insCandidate.run({
      name: fullName(),
      email: `candidate${i}@example.com`,
      role_applied: roleApplied,
      status,
      resume_filename: `resume_${i}.pdf`,
      applied_at: `2026-0${int(6, 8)}-${String(int(1, 28)).padStart(2, '0')}`,
    }).lastInsertRowid;
    const skillSet = buildSkillSet(roleApplied, 0.7);
    skillSet.forEach((s) => {
      const confidence = pick(['high', 'medium', 'low']);
      insCandSkill.run(candId, s.name, s.category, confidence);
    });
    skillSet.slice(0, Math.min(5, skillSet.length)).forEach((s) => {
      const taken = status !== 'Applied';
      insTask.run(
        candId,
        s.name,
        pick(['code', 'scenario', 'case study']),
        int(15, 45),
        taken ? 'completed' : 'pending',
        taken ? int(45, 98) : null
      );
    });
  }
}

module.exports = { seed, SKILL_TAXONOMY, DEPARTMENTS, ROLE_LIBRARY, ROLE_SKILLS };
