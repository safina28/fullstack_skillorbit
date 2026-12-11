gitimport { ArrowUpRight, BadgeCheck, Sparkles } from 'lucide-react';
import { Link, Outlet } from 'react-router-dom';
import heroArtwork from '../../assets/skillorbit-hero.png';
import { SkillOrbitLogo } from '../../components/common/SkillOrbitLogo';
import { ThemeToggle } from '../../components/common/ThemeToggle';

export function AuthLayout() {
  return (
    <div className="auth-page">
      <section className="auth-showcase">
        <div className="auth-showcase-glow auth-glow-top" />
        <div className="auth-showcase-glow auth-glow-bottom" />

        <Link to="/" className="auth-brand">
          <SkillOrbitLogo inverse />
        </Link>

        <div className="auth-showcase-copy">
          <p className="auth-kicker">
            <Sparkles size={14} /> LEARN. SHARE. GROW.
          </p>
          <h1>
            Make your next <em>connection</em> count.
          </h1>
          <p>
            Build your Skill DNA, connect with complementary students across campuses, and turn
            shared curiosity into real capability.
          </p>
        </div>

        <div className="auth-art-wrap">
          <span className="auth-orbit auth-orbit-one" />
          <span className="auth-orbit auth-orbit-two" />
          <span className="auth-stat-card">
            <BadgeCheck size={17} />
            <span>
              <b>Skill DNA</b> Reciprocal peer matching
            </span>
          </span>
          <span className="auth-float-star">
            <Sparkles size={18} />
          </span>
          <img src={heroArtwork} alt="Student developing skills through SkillOrbit" />
        </div>

        <div className="auth-showcase-footer">
          <span>Peer-to-peer student learning platform</span>
          <Link to="/explore">
            Explore Skills <ArrowUpRight size={14} />
          </Link>
        </div>
      </section>

      <section className="auth-form-area">
        <div className="auth-form-topbar">
          <Link to="/" className="auth-mobile-brand">
            <SkillOrbitLogo />
          </Link>
          <ThemeToggle />
        </div>
        <div className="auth-form-wrap">
          <Outlet />
        </div>
        <p className="auth-legal">
          SkillOrbit · Structured student skill discovery and collaboration.
        </p>
      </section>
    </div>
  );
}
