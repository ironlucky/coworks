import { Routes, Route, Navigate } from 'react-router-dom';
import { AppProvider, useApp } from './context/AppContext';
import TopBar from './components/shell/TopBar';
import Sidebar from './components/shell/Sidebar';

import JobsLanding from './pages/candidate/JobsLanding';
import Upload from './pages/candidate/Upload';
import SkillsReview from './pages/candidate/SkillsReview';
import Tasks from './pages/candidate/Tasks';
import TaskRunner from './pages/candidate/TaskRunner';
import Results from './pages/candidate/Results';
import Applications from './pages/candidate/Applications';

import EmployeeDashboard from './pages/employee/Dashboard';
import MySkills from './pages/employee/MySkills';
import Career from './pages/employee/Career';
import Learning from './pages/employee/Learning';
import Mentorship from './pages/employee/Mentorship';
import Wellbeing from './pages/employee/Wellbeing';
import Profile from './pages/employee/Profile';

import ManagerDashboard from './pages/manager/Dashboard';
import TeamComposition from './pages/manager/TeamComposition';
import TeamFormation from './pages/manager/TeamFormation';
import TeamIntelligence from './pages/manager/TeamIntelligence';
import Hiring from './pages/manager/Hiring';
import Reports from './pages/manager/Reports';

import ExecDashboard from './pages/executive/Dashboard';
import OrgHealth from './pages/executive/OrgHealth';
import SkillReadiness from './pages/executive/SkillReadiness';
import Risk from './pages/executive/Risk';
import Simulator from './pages/executive/Simulator';
import Pipeline from './pages/executive/Pipeline';

function Shell() {
  const { loading, error } = useApp();
  if (loading) {
    return <div className="h-screen flex items-center justify-center text-muted text-sm">Loading CoWorks…</div>;
  }
  if (error) {
    return (
      <div className="h-screen flex items-center justify-center text-center px-6">
        <div>
          <p className="font-display text-lg mb-2">Can't reach the CoWorks API</p>
          <p className="text-sm text-muted max-w-sm">
            Make sure the backend is running on <code className="font-mono">localhost:4000</code> (see the README), then reload this page.
          </p>
        </div>
      </div>
    );
  }
  return (
    <div className="h-screen flex flex-col">
      <TopBar />
      <div className="flex flex-1 min-h-0">
        <Sidebar />
        <main className="flex-1 min-w-0 overflow-y-auto scrollbar-thin">
          <div className="max-w-6xl mx-auto px-8 py-8">
            <Routes>
              <Route path="/" element={<Navigate to="/candidate" replace />} />

              <Route path="/candidate" element={<JobsLanding />} />
              <Route path="/candidate/apply" element={<Upload />} />
              <Route path="/candidate/apply/:id/skills" element={<SkillsReview />} />
              <Route path="/candidate/apply/:id/tasks" element={<Tasks />} />
              <Route path="/candidate/apply/:id/task/:taskId" element={<TaskRunner />} />
              <Route path="/candidate/apply/:id/results" element={<Results />} />
              <Route path="/candidate/applications" element={<Applications />} />

              <Route path="/employee" element={<EmployeeDashboard />} />
              <Route path="/employee/skills" element={<MySkills />} />
              <Route path="/employee/career" element={<Career />} />
              <Route path="/employee/learning" element={<Learning />} />
              <Route path="/employee/mentorship" element={<Mentorship />} />
              <Route path="/employee/wellbeing" element={<Wellbeing />} />
              <Route path="/employee/profile" element={<Profile />} />

              <Route path="/manager" element={<ManagerDashboard />} />
              <Route path="/manager/composition" element={<TeamComposition />} />
              <Route path="/manager/formation" element={<TeamFormation />} />
              <Route path="/manager/intelligence" element={<TeamIntelligence />} />
              <Route path="/manager/hiring" element={<Hiring />} />
              <Route path="/manager/reports" element={<Reports />} />

              <Route path="/executive" element={<ExecDashboard />} />
              <Route path="/executive/org-health" element={<OrgHealth />} />
              <Route path="/executive/skill-readiness" element={<SkillReadiness />} />
              <Route path="/executive/risk" element={<Risk />} />
              <Route path="/executive/simulator" element={<Simulator />} />
              <Route path="/executive/pipeline" element={<Pipeline />} />

              <Route path="*" element={<Navigate to="/candidate" replace />} />
            </Routes>
          </div>
        </main>
      </div>
    </div>
  );
}

export default function App() {
  return (
    <AppProvider>
      <Shell />
    </AppProvider>
  );
}
