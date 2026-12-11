import {
  ArrowUpRight,
  Compass,
  Handshake,
  LayoutDashboard,
  LogOut,
  Orbit,
  Sparkles,
  UserRound,
  Users
} from 'lucide-react';
import { Link, NavLink, Outlet } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { SkillOrbitLogo } from '../common/SkillOrbitLogo';
import { StudentAvatar } from '../common/StudentAvatar';
import { NotificationBell } from './NotificationBell';
import { ThemeToggle } from '../common/ThemeToggle';

const workspaceNav = [
  { to: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { to: '/my-skills', label: 'Skill DNA', icon: Sparkles },
  { to: '/connections', label: 'Connections', icon: Handshake },
  { to: '/exchanges', label: 'My Exchanges', icon: Orbit },
  { to: '/profile', label: 'Profile', icon: UserRound }
];

const discoverNav = [
  { to: '/explore', label: 'Explore Skills', icon: Compass },
  { to: '/community', label: 'Community', icon: Users }
];

const navClass = ({ isActive }) =>
  `flex items-center gap-2.5 rounded-xl px-3 py-2.5 text-sm font-semibold transition ${
    isActive
      ? 'bg-violet-50 text-[#6d4aff] ring-1 ring-[#6d4aff]/15'
      : 'text-[#5e5873] hover:bg-slate-100/80 hover:text-[#1e1b2e]'
  }`;

export function AppShell() {
  const { user, logout } = useAuth();

  return (
    <div className="flex min-h-screen flex-col bg-[#f7f6fb] text-[#1e1b2e]">
      <header className="sticky top-0 z-30 border-b border-[#e6e1f4] bg-white/95 backdrop-blur-md">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3.5 sm:px-6 lg:px-8">
          <div className="flex items-center gap-6">
            <Link
              to="/dashboard"
              aria-label="SkillOrbit dashboard"
              className="inline-flex items-center gap-2.5 text-lg font-extrabold tracking-tight"
            >
              <SkillOrbitLogo compactOnMobile />
            </Link>
            <span className="hidden rounded-full border border-violet-200 bg-violet-50 px-2.5 py-0.5 text-xs font-semibold text-[#6d4aff] sm:inline-flex">
              Student Workspace
            </span>
          </div>

          <div className="flex items-center gap-3">
            <ThemeToggle />
            <NotificationBell />
            <div className="flex items-center gap-2.5 rounded-xl border border-[#e6e1f4] bg-[#f7f6fb] px-2.5 py-1.5">
              <StudentAvatar
                name={user?.name}
                profileImageUrl={user?.profileImageUrl}
                avatarPreset={user?.avatarPreset}
                size="xs"
              />
              <div className="hidden text-left sm:block">
                <p className="text-xs font-semibold leading-tight text-[#1e1b2e]">{user?.name}</p>
                <p className="text-[11px] leading-tight text-[#5e5873]">
                  {user?.course} · Sem {user?.semester}
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={logout}
              className="inline-flex items-center gap-1.5 rounded-xl border border-[#e6e1f4] bg-white px-3 py-2 text-xs font-semibold text-[#5e5873] transition hover:border-rose-200 hover:bg-rose-50 hover:text-rose-700"
            >
              <LogOut size={15} />
              <span className="hidden sm:inline">Sign out</span>
            </button>
          </div>
        </div>
      </header>

      <div className="mx-auto grid w-full max-w-7xl flex-1 gap-6 px-4 py-7 sm:px-6 md:grid-cols-[235px_minmax(0,1fr)] lg:px-8">
        <aside className="h-fit space-y-5 rounded-2xl border border-[#e6e1f4] bg-white p-3.5 shadow-sm">
          <div>
            <p className="px-3 pb-2 pt-1 text-[11px] font-bold uppercase tracking-wider text-[#6d4aff]">
              My Workspace
            </p>
            <nav className="grid grid-cols-2 gap-1.5 md:grid-cols-1" aria-label="Workspace navigation">
              {workspaceNav.map(({ to, label, icon: Icon }) => (
                <NavLink key={to} to={to} className={navClass}>
                  <Icon size={17} />
                  {label}
                </NavLink>
              ))}
            </nav>
          </div>

          <div className="border-t border-[#e6e1f4] pt-4">
            <p className="px-3 pb-2 text-[11px] font-bold uppercase tracking-wider text-[#7e7794]">
              Discover
            </p>
            <nav className="grid grid-cols-2 gap-1.5 md:grid-cols-1" aria-label="Discover navigation">
              {discoverNav.map(({ to, label, icon: Icon }) => (
                <NavLink key={to} to={to} className={navClass}>
                  <Icon size={17} />
                  {label}
                </NavLink>
              ))}
            </nav>
          </div>

          <Link
            to="/"
            className="flex items-center justify-between rounded-xl bg-violet-50 px-3 py-2.5 text-xs font-bold text-[#6d4aff] transition hover:bg-violet-100"
          >
            Public Home
            <ArrowUpRight size={15} />
          </Link>
        </aside>

        <main className="min-w-0 page-enter">
          <Outlet />
        </main>
      </div>

      <footer className="border-t border-[#e6e1f4] bg-white">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-2 px-4 py-4 text-xs text-[#7e7794] sm:flex-row sm:px-6 lg:px-8">
          <span>© {new Date().getFullYear()} SkillOrbit</span>
          <span>Peer-to-peer student skill discovery & collaboration</span>
        </div>
      </footer>
    </div>
  );
}
