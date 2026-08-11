import { useNavigate } from 'react-router-dom';
import { useApp } from '../../context/AppContext';
import { NAV } from './navConfig';

export default function TopBar() {
  const { role, setRole, myRoles, roleLabels, session } = useApp();
  const navigate = useNavigate();

  function switchRole(next) {
    setRole(next);
    navigate(NAV[next].base);
  }

  return (
    <header className="h-16 shrink-0 border-b border-line bg-surface flex items-center gap-4 px-5">
      <div className="flex items-center gap-2 shrink-0">
        <div className="w-7 h-7 rounded-md2 bg-teal flex items-center justify-center">
          <svg width="15" height="15" viewBox="0 0 24 24" fill="none">
            <circle cx="12" cy="12" r="9" stroke="white" strokeWidth="2" />
            <path d="M12 3a9 9 0 0 1 0 18" stroke="white" strokeWidth="2" fill="none" opacity="0.5" />
          </svg>
        </div>
        <span className="font-display text-[17px] tracking-tight">CoWorks</span>
      </div>

      <div className="flex-1 max-w-md">
        <div className="relative">
          <svg className="absolute left-3 top-1/2 -translate-y-1/2 text-muted" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <circle cx="11" cy="11" r="8" /><path d="m21 21-4.3-4.3" />
          </svg>
          <input
            placeholder="Search people, skills, teams…"
            className="w-full bg-paper border border-line rounded-md2 pl-9 pr-3 py-2 text-sm placeholder:text-muted focus:outline-none focus:ring-2 focus:ring-teal/30"
          />
        </div>
      </div>

      <div className="flex items-center gap-3 shrink-0">
        <button className="relative w-9 h-9 rounded-full hover:bg-paper flex items-center justify-center" aria-label="Notifications">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <path d="M18 8a6 6 0 0 0-12 0c0 7-3 9-3 9h18s-3-2-3-9" />
            <path d="M13.7 21a2 2 0 0 1-3.4 0" />
          </svg>
          <span className="absolute top-2 right-2 w-1.5 h-1.5 rounded-full bg-clay" />
        </button>

        <div className="relative group">
          <button className="flex items-center gap-2 pl-1 pr-2 py-1 rounded-full border border-line hover:border-teal/40 text-sm">
            <span className="w-7 h-7 rounded-full bg-indigo-soft text-indigo font-medium flex items-center justify-center text-xs">
              {roleLabels[role][0]}
            </span>
            <span className="text-ink">{roleLabels[role]}</span>
            <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="m6 9 6 6 6-6" /></svg>
          </button>
          <div className="absolute right-0 mt-1 w-52 bg-surface border border-line rounded-md2 shadow-card py-1 opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-opacity z-20">
            <div className="px-3 py-1.5 text-[11px] uppercase tracking-wide text-muted">Switch portal</div>
            {myRoles.map((r) => (
              <button
                key={r}
                onClick={() => switchRole(r)}
                className={`w-full text-left px-3 py-2 text-sm hover:bg-paper flex items-center justify-between ${r === role ? 'text-teal font-medium' : 'text-ink'}`}
              >
                {roleLabels[r]}
                {r === role && <span>•</span>}
              </button>
            ))}
          </div>
        </div>
      </div>
    </header>
  );
}
