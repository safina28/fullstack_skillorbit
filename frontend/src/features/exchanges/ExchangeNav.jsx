import { NavLink } from 'react-router-dom';

const links = [
  { path: '', label: 'Overview', end: true },
  { path: '/messages', label: 'Messages' },
  { path: '/progress', label: 'Learning progress' }
];

export function ExchangeNav({ exchangeId }) {
  return (
    <nav className="flex flex-wrap gap-2 border-b border-[#e6e1f4] pb-3" aria-label="Exchange workspace">
      {links.map(({ path, label, end }) => (
        <NavLink
          key={label}
          to={`/exchanges/${exchangeId}${path}`}
          end={end}
          className={({ isActive }) =>
            `rounded-xl px-3 py-2 text-sm font-semibold transition ${
              isActive
                ? 'bg-violet-50 text-[#6d4aff]'
                : 'text-[#5e5873] hover:bg-slate-100 hover:text-[#1e1b2e]'
            }`
          }
        >
          {label}
        </NavLink>
      ))}
    </nav>
  );
}
