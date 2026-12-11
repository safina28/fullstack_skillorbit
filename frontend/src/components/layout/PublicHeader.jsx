import { ArrowRight, LayoutDashboard, Menu, X } from 'lucide-react';
import { useState } from 'react';
import { Link, NavLink } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { StudentAvatar } from '../common/StudentAvatar';
import { SkillOrbitLogo } from '../common/SkillOrbitLogo';
import { ThemeToggle } from '../common/ThemeToggle';

const NAV_ITEMS = [
  { label: 'Home', to: '/', end: true },
  { label: 'Explore Skills', to: '/explore' },
  { label: 'How It Works', to: '/how-it-works' },
  { label: 'Community', to: '/community' }
];

const desktopNavClass = ({ isActive }) =>
  `relative rounded-lg px-3 py-2 text-sm font-medium transition-colors duration-200 ${
    isActive
      ? 'text-[#6d4aff] font-semibold after:absolute after:inset-x-3 after:bottom-0.5 after:h-0.5 after:rounded-full after:bg-[#6d4aff]'
      : 'text-[#5e5873] hover:text-[#1e1b2e]'
  }`;

const mobileNavClass = ({ isActive }) =>
  `flex items-center justify-between rounded-xl px-3.5 py-2.5 text-sm font-semibold transition-colors ${
    isActive ? 'bg-violet-50 text-[#6d4aff]' : 'text-[#1e1b2e] hover:bg-slate-50'
  }`;

export function PublicHeader() {
  const { user } = useAuth();
  const [isOpen, setIsOpen] = useState(false);

  const closeMenu = () => setIsOpen(false);

  return (
    <header className="sticky top-0 z-40 border-b border-[#ece8f6] bg-white/90 backdrop-blur-md">
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-3.5 sm:px-6 lg:px-8">
        <Link
          to="/"
          onClick={closeMenu}
          className="inline-flex items-center gap-2.5 text-lg font-extrabold tracking-tight text-[#1e1b2e] transition-opacity hover:opacity-90"
          aria-label="SkillOrbit home"
        >
          <SkillOrbitLogo compactOnMobile />
        </Link>

        <nav className="hidden items-center gap-1 lg:flex" aria-label="Primary navigation">
          {NAV_ITEMS.map((item) => (
            <NavLink key={item.to} to={item.to} end={item.end} className={desktopNavClass}>
              {item.label}
            </NavLink>
          ))}
        </nav>

        <div className="flex items-center gap-2.5">
          {user ? (
            <Link
              to="/dashboard"
              className="inline-flex items-center gap-2.5 rounded-xl border border-[#eae6f5] bg-[#faf9fd] px-3 py-1.5 text-sm font-semibold text-[#1e1b2e] transition hover:border-[#6d4aff]/35 hover:bg-violet-50/70"
            >
              <StudentAvatar
                name={user.name}
                profileImageUrl={user.profileImageUrl}
                avatarPreset={user.avatarPreset}
                size="xs"
              />
              <span className="hidden sm:inline">{user.name?.split(' ')[0]}</span>
              <LayoutDashboard size={15} className="text-[#6d4aff]" />
            </Link>
          ) : (
            <>
              <Link
                to="/login"
                className="hidden rounded-xl px-3.5 py-2 text-sm font-semibold text-[#5e5873] transition hover:text-[#1e1b2e] sm:inline-flex"
              >
                Log in
              </Link>
              <Link
                to="/register"
                className="inline-flex items-center gap-1.5 rounded-xl bg-[#6d4aff] px-4 py-2 text-sm font-semibold text-white shadow-xs transition duration-200 hover:-translate-y-0.5 hover:bg-[#5835e8] hover:shadow-md"
              >
                Get Started
                <ArrowRight size={15} />
              </Link>
            </>
          )}

          <ThemeToggle />

          <button
            type="button"
            aria-label={isOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={isOpen}
            onClick={() => setIsOpen((prev) => !prev)}
            className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-[#eae6f5] bg-white text-[#1e1b2e] transition hover:bg-slate-50 lg:hidden"
          >
            {isOpen ? <X size={20} /> : <Menu size={20} />}
          </button>
        </div>
      </div>

      {/* Smooth Mobile Drawer */}
      <div
        aria-hidden={!isOpen}
        inert={!isOpen}
        className={`overflow-hidden border-t border-[#ece8f6] bg-white transition-all duration-300 ease-out lg:hidden ${
          isOpen ? 'max-h-[420px] opacity-100' : 'pointer-events-none max-h-0 border-t-0 opacity-0'
        }`}
      >
        <div className="px-4 py-4">
          <nav className="grid gap-1" aria-label="Mobile navigation">
            {NAV_ITEMS.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.end}
                onClick={closeMenu}
                className={mobileNavClass}
              >
                {item.label}
              </NavLink>
            ))}
          </nav>

          {!user && (
            <div className="mt-4 grid grid-cols-2 gap-2.5 border-t border-[#ece8f6] pt-4">
              <Link
                to="/login"
                onClick={closeMenu}
                className="inline-flex items-center justify-center rounded-xl border border-[#eae6f5] px-4 py-2.5 text-sm font-semibold text-[#1e1b2e]"
              >
                Log in
              </Link>
              <Link
                to="/register"
                onClick={closeMenu}
                className="inline-flex items-center justify-center rounded-xl bg-[#6d4aff] px-4 py-2.5 text-sm font-semibold text-white"
              >
                Register
              </Link>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
