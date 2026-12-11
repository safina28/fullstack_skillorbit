import { ArrowUpRight, Mail } from 'lucide-react';
import { Link } from 'react-router-dom';
import { SkillOrbitLogo } from '../common/SkillOrbitLogo';
import { useAuth } from '../../context/AuthContext';

export function PublicFooter() {
  const { user } = useAuth();

  return (
    <footer className="border-t border-[#e6e1f4] bg-[#1e1b2e] text-slate-200">
      <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="grid gap-10 md:grid-cols-2 lg:grid-cols-4">
          <div className="space-y-4">
            <Link to="/" className="inline-flex items-center gap-2.5 text-lg font-extrabold text-white" aria-label="SkillOrbit home">
              <SkillOrbitLogo inverse />
            </Link>
            <p className="max-w-xs text-sm leading-relaxed text-slate-400">
              A structured student skill-exchange and peer collaboration platform built for academic
              communities and emerging developers.
            </p>
            <Link
              to={user ? '/dashboard' : '/register'}
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#7ee8f5] hover:text-white"
            >
              {user ? 'Open your workspace' : 'Create student profile'}
              <ArrowUpRight size={15} />
            </Link>
          </div>

          <div>
            <h3 className="text-xs font-bold uppercase tracking-wider text-violet-300">Platform</h3>
            <ul className="mt-4 space-y-2.5 text-sm">
              <li>
                <Link to="/" className="text-slate-300 transition hover:text-white">
                  Home
                </Link>
              </li>
              <li>
                <Link to="/about" className="text-slate-300 transition hover:text-white">
                  About SkillOrbit
                </Link>
              </li>
              <li>
                <Link to="/explore" className="text-slate-300 transition hover:text-white">
                  Explore Skills
                </Link>
              </li>
              <li>
                <Link to="/how-it-works" className="text-slate-300 transition hover:text-white">
                  How It Works
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="text-xs font-bold uppercase tracking-wider text-violet-300">Community</h3>
            <ul className="mt-4 space-y-2.5 text-sm">
              <li>
                <Link to="/community" className="text-slate-300 transition hover:text-white">
                  Student Directory
                </Link>
              </li>
              <li>
                <Link to={user ? '/my-skills' : '/register'} className="text-slate-300 transition hover:text-white">
                  Build Skill DNA
                </Link>
              </li>
              <li>
                <Link to={user ? '/connections' : '/login'} className="text-slate-300 transition hover:text-white">
                  Skill Exchange Requests
                </Link>
              </li>
              <li>
                <Link to="/contact" className="text-slate-300 transition hover:text-white">
                  Contact & Feedback
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="text-xs font-bold uppercase tracking-wider text-violet-300">Your account</h3>
            <ul className="mt-4 space-y-2.5 text-sm">
              <li>
                <Link to="/login" className="text-slate-300 transition hover:text-white">
                  Student Sign In
                </Link>
              </li>
              <li>
                <Link to="/register" className="text-slate-300 transition hover:text-white">
                  Student Registration
                </Link>
              </li>
              <li className="pt-1 text-slate-400">
                <span className="inline-flex items-center gap-1.5">
                  <Mail size={14} className="text-[#7ee8f5]" />
                  <Link to="/contact" className="hover:text-white">
                    Send an inquiry
                  </Link>
                </span>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-12 flex flex-col items-start justify-between gap-3 border-t border-white/10 pt-6 text-xs text-slate-400 sm:flex-row sm:items-center">
          <p>© {new Date().getFullYear()} SkillOrbit</p>
        </div>
      </div>
    </footer>
  );
}
