import { NavLink } from 'react-router-dom';
import { NAV } from './navConfig';
import { useApp } from '../../context/AppContext';

export default function Sidebar() {
  const { role } = useApp();
  const nav = NAV[role];

  return (
    <aside className="w-56 shrink-0 border-r border-line bg-surface flex flex-col py-4">
      <div className="px-4 mb-3">
        <p className="text-[11px] uppercase tracking-wide text-muted font-medium">{nav.label}</p>
      </div>
      <nav className="flex flex-col gap-0.5 px-2">
        {nav.items.map((item) => (
          <NavLink
            key={item.to}
            to={`${nav.base}/${item.to}`}
            end={item.end}
            className={({ isActive }) =>
              `px-3 py-2 rounded-md2 text-sm transition-colors ${
                isActive ? 'bg-teal-soft text-teal-dark font-medium' : 'text-ink/80 hover:bg-paper'
              }`
            }
          >
            {item.label}
          </NavLink>
        ))}
      </nav>
    </aside>
  );
}
