export const NAV = {
  candidate: {
    base: '/candidate',
    label: 'Candidate Portal',
    items: [
      { to: '', label: 'Jobs', end: true },
      { to: 'applications', label: 'My Applications' },
    ],
  },
  employee: {
    base: '/employee',
    label: 'Employee Hub',
    items: [
      { to: '', label: 'Dashboard', end: true },
      { to: 'skills', label: 'My Skills' },
      { to: 'career', label: 'Career Roadmap' },
      { to: 'learning', label: 'Learning Paths' },
      { to: 'mentorship', label: 'Mentorship' },
      { to: 'wellbeing', label: 'Wellbeing Check-in' },
      { to: 'profile', label: 'Profile' },
    ],
  },
  manager: {
    base: '/manager',
    label: 'Manager Console',
    items: [
      { to: '', label: 'Dashboard', end: true },
      { to: 'composition', label: 'Team Composition' },
      { to: 'formation', label: 'AI Team Formation' },
      { to: 'intelligence', label: 'Team Intelligence' },
      { to: 'hiring', label: 'Hiring' },
      { to: 'reports', label: 'Reports' },
    ],
  },
  executive: {
    base: '/executive',
    label: 'Executive Command Center',
    items: [
      { to: '', label: 'Dashboard', end: true },
      { to: 'org-health', label: 'Org Health' },
      { to: 'skill-readiness', label: 'Skill Readiness' },
      { to: 'risk', label: 'Workforce Risk' },
      { to: 'simulator', label: 'What-If Simulator' },
      { to: 'pipeline', label: 'Leadership Pipeline' },
    ],
  },
};
