import { ArrowRight, Code2, Compass, Handshake, Sparkles, Users } from 'lucide-react';
import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import studentCelebrating from '../../assets/student-celebrating-3d.jpg';
import studentCollaborating from '../../assets/student-collaborating-3d.jpg';
import studentExploring from '../../assets/student-exploring-3d.jpg';
import { Reveal } from '../../components/common/Reveal';
import { useAuth } from '../../context/AuthContext';
import { CATALOG_FALLBACK_SKILLS, getCategoryMeta } from '../../data/skillTaxonomy';
import api from '../../services/api';
import { DeferredHomeStoryScene } from './DeferredHomeStoryScene';

const STEPS = [
  { number: '01', title: 'Share your Skill DNA', description: 'Add what you can teach and what you want to learn.' },
  { number: '02', title: 'Find your people', description: 'Discover students with skills and goals that complement yours.' },
  { number: '03', title: 'Learn together', description: 'Send an exchange request and start building something real.' }
];

const BENEFITS = [
  { icon: Handshake, title: 'Learning goes both ways', text: 'Every student brings something worth sharing.' },
  { icon: Users, title: 'Made for student communities', text: 'Discover peers by course, college, and shared skills.' },
  { icon: Sparkles, title: 'Progress with purpose', text: 'Turn learning goals into a clear, collaborative next step.' }
];

export function HomePage() {
  const { user } = useAuth();
  const [featuredSkills, setFeaturedSkills] = useState(
    CATALOG_FALLBACK_SKILLS.filter((skill) => skill.isFeatured).slice(0, 3)
  );
  const [liveStats, setLiveStats] = useState(null);

  useEffect(() => {
    let active = true;

    Promise.allSettled([
      api.get('/community/overview'),
      api.get('/skills?featured=true')
    ]).then(([overviewResult, skillsResult]) => {
      if (!active) return;

      if (overviewResult.status === 'fulfilled') {
        setLiveStats(overviewResult.value.data?.data?.stats ?? null);
      }
      if (skillsResult.status === 'fulfilled' && skillsResult.value.data?.data?.skills?.length) {
        setFeaturedSkills(skillsResult.value.data.data.skills.slice(0, 3));
      }
    });

    return () => {
      active = false;
    };
  }, []);

  return (
    <div className="page-enter">
      <section className="home-hero overflow-hidden bg-white">
        <div className="mx-auto grid max-w-7xl items-center gap-8 px-5 py-12 sm:px-8 sm:py-16 lg:min-h-[590px] lg:grid-cols-[1fr_0.95fr] lg:gap-8 lg:px-10 lg:py-16">
          <div className="relative z-10 max-w-2xl">
            <p className="hero-stagger-1 inline-flex items-center gap-2 text-xs font-bold uppercase tracking-[0.16em] text-[#6d4aff]">
              <span className="h-1.5 w-1.5 rounded-full bg-[#0ea5b7]" />
              A better way to learn together
            </p>
            <h1 className="hero-stagger-2 mt-5 text-4xl font-bold leading-[1.08] tracking-[-0.045em] text-[#1e1b2e] sm:text-5xl lg:text-[3.7rem]">
              Learn from peers.
              <br />
              <span className="text-[#6d4aff]">Share what you know.</span>
            </h1>
            <p className="hero-stagger-3 mt-5 max-w-xl text-base leading-7 text-[#5e5873] sm:text-lg">
              SkillOrbit connects students who want to learn with students ready to teach—so good
              ideas grow into real skills, together.
            </p>
            <div className="hero-stagger-4 mt-8 flex flex-wrap items-center gap-3">
              <Link
                to={user ? '/dashboard' : '/register'}
                className="home-button-primary inline-flex min-h-12 items-center gap-2 rounded-xl bg-[#6d4aff] px-5 py-3 text-sm font-semibold text-white"
              >
                {user ? 'Go to your workspace' : 'Create your profile'}
                <ArrowRight size={16} />
              </Link>
              <Link
                to="/explore"
                className="home-button-secondary inline-flex min-h-12 items-center gap-2 rounded-xl px-4 py-3 text-sm font-semibold text-[#1e1b2e]"
              >
                <Compass size={16} className="text-[#6d4aff]" />
                Explore skills
              </Link>
            </div>
            <p className="hero-stagger-4 mt-6 text-xs font-medium text-[#7e7794]">
              A student-first space for sharing knowledge and finding your next collaborator.
            </p>
          </div>

          <div className="hero-art-stage relative mx-auto w-full max-w-[500px]">
            <div className="hero-art-canvas">
              <div className="hero-art-halo" />
              <img
                src={studentExploring}
                alt="A student learning new skills with headphones and a laptop"
                width="1024"
                height="1024"
                fetchPriority="high"
                className="hero-art-image relative z-10 mx-auto w-full object-contain"
              />
            </div>
            <div className="hero-art-note absolute bottom-5 left-2 z-20 hidden items-center gap-3 rounded-2xl bg-white px-4 py-3 shadow-lg sm:flex">
              <span className="grid h-10 w-10 place-items-center rounded-xl bg-[#f2eeff] text-[#6d4aff]">
                <Code2 size={19} />
              </span>
              <span>
                <span className="block text-xs font-bold text-[#1e1b2e]">Learn by sharing</span>
                <span className="mt-0.5 block text-[11px] text-[#7e7794]">Skills grow in good company</span>
              </span>
            </div>
          </div>
        </div>
      </section>

      <Reveal as="section" className="bg-[#f7f6fb]" aria-labelledby="what-is-skillorbit">
        <div className="mx-auto grid max-w-7xl items-center gap-10 px-5 py-16 sm:px-8 sm:py-20 lg:grid-cols-2 lg:gap-20 lg:px-10">
          <div className="order-2 lg:order-1">
            <p className="text-xs font-bold uppercase tracking-[0.15em] text-[#6d4aff]">What is SkillOrbit?</p>
            <h2 id="what-is-skillorbit" className="mt-3 max-w-xl text-3xl font-bold leading-tight tracking-[-0.035em] text-[#1e1b2e] sm:text-4xl">
              Everyone has a skill worth sharing.
            </h2>
            <p className="mt-4 max-w-xl text-sm leading-7 text-[#5e5873] sm:text-base">
              Map what you know, find a student whose goals meet yours, and trade knowledge through
              focused peer-to-peer learning.
            </p>
            {liveStats?.students > 0 && (
              <p className="mt-6 inline-flex items-center gap-2 text-sm font-semibold text-[#1e1b2e]">
                <span className="grid h-8 w-8 place-items-center rounded-full bg-white text-[#6d4aff] shadow-sm">
                  <Users size={16} />
                </span>
                {liveStats.students.toLocaleString()} student{liveStats.students === 1 ? '' : 's'} on SkillOrbit
              </p>
            )}
          </div>
          <DeferredHomeStoryScene />
        </div>
      </Reveal>

      <Reveal as="section" className="bg-white" aria-labelledby="how-it-works">
        <div className="mx-auto max-w-7xl px-5 py-16 sm:px-8 sm:py-20 lg:px-10">
          <div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-end">
            <div>
              <p className="text-xs font-bold uppercase tracking-[0.15em] text-[#6d4aff]">How it works</p>
              <h2 id="how-it-works" className="mt-3 max-w-2xl text-3xl font-bold leading-tight tracking-[-0.035em] text-[#1e1b2e] sm:text-4xl">
                Three steps. One shared orbit.
              </h2>
            </div>
            <Link to="/how-it-works" className="home-text-link inline-flex items-center gap-1.5 pb-1 text-sm font-semibold text-[#6d4aff]">
              See how it works <ArrowRight size={15} />
            </Link>
          </div>
          <div className="mt-10 grid gap-8 border-t border-[#eae6f5] pt-7 sm:grid-cols-3 sm:gap-6">
            {STEPS.map((step) => (
              <article key={step.number} className="home-step">
                <span className="text-xs font-bold tracking-[0.12em] text-[#0e8d9d]">{step.number}</span>
                <h3 className="mt-3 text-base font-bold text-[#1e1b2e]">{step.title}</h3>
                <p className="mt-2 max-w-xs text-sm leading-6 text-[#5e5873]">{step.description}</p>
              </article>
            ))}
          </div>
        </div>
      </Reveal>

      <Reveal as="section" className="bg-[#f7f6fb]" aria-labelledby="featured-skills">
        <div className="mx-auto max-w-7xl px-5 py-16 sm:px-8 sm:py-20 lg:px-10">
          <div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-end">
            <div>
              <p className="text-xs font-bold uppercase tracking-[0.15em] text-[#6d4aff]">Find your next skill</p>
              <h2 id="featured-skills" className="mt-3 text-3xl font-bold tracking-[-0.035em] text-[#1e1b2e] sm:text-4xl">
                A few places to start.
              </h2>
            </div>
            <Link to="/explore" className="home-text-link inline-flex items-center gap-1.5 pb-1 text-sm font-semibold text-[#6d4aff]">
              Explore all skills <ArrowRight size={15} />
            </Link>
          </div>
          <div className="mt-9 divide-y divide-[#e7e2f1] border-y border-[#e7e2f1]">
            {featuredSkills.slice(0, 3).map((skill) => {
              const meta = getCategoryMeta(skill.category);
              const Icon = meta.icon;
              return (
                <Link
                  key={skill.id || skill.slug}
                  to={`/explore?category=${encodeURIComponent(skill.category)}&q=${encodeURIComponent(skill.name)}`}
                  className="home-skill-row group flex items-center gap-4 py-5 sm:gap-6"
                >
                  <span className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-white text-[#6d4aff] shadow-sm transition group-hover:-translate-y-0.5 group-hover:shadow-md">
                    <Icon size={20} />
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block font-semibold text-[#1e1b2e] transition group-hover:text-[#6d4aff]">{skill.name}</span>
                    <span className="mt-1 block truncate text-sm text-[#7e7794]">{skill.category}</span>
                  </span>
                  <ArrowRight size={17} className="shrink-0 text-[#9a93ac] transition group-hover:translate-x-1 group-hover:text-[#6d4aff]" />
                </Link>
              );
            })}
          </div>
        </div>
      </Reveal>

      <Reveal as="section" className="overflow-hidden bg-white" aria-labelledby="why-skillorbit">
        <div className="mx-auto grid max-w-7xl items-center gap-10 px-5 py-16 sm:px-8 sm:py-20 lg:grid-cols-[0.9fr_1.1fr] lg:gap-20 lg:px-10">
          <div className="relative mx-auto w-full max-w-[410px]">
            <div className="home-story-image">
              <img
                src={studentCollaborating}
                alt="Two students collaborating on a project together"
                width="1024"
                height="1024"
                loading="lazy"
                decoding="async"
                className="w-full"
              />
            </div>
            <span className="absolute bottom-5 left-2 inline-flex items-center gap-2 rounded-full bg-white px-4 py-2 text-xs font-semibold text-[#1e1b2e] shadow-md">
              <Handshake size={15} className="text-[#6d4aff]" />
              Build something together
            </span>
          </div>
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.15em] text-[#6d4aff]">Why SkillOrbit</p>
            <h2 id="why-skillorbit" className="mt-3 max-w-xl text-3xl font-bold leading-tight tracking-[-0.035em] text-[#1e1b2e] sm:text-4xl">
              A little more human than learning alone.
            </h2>
            <div className="mt-8 space-y-6">
              {BENEFITS.map(({ icon: Icon, title, text }) => (
                <div key={title} className="flex gap-4">
                  <span className="mt-0.5 grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-[#f2eeff] text-[#6d4aff]">
                    <Icon size={17} />
                  </span>
                  <div>
                    <h3 className="text-sm font-bold text-[#1e1b2e]">{title}</h3>
                    <p className="mt-1 text-sm leading-6 text-[#5e5873]">{text}</p>
                  </div>
                </div>
              ))}
            </div>
            <Link to="/about" className="home-text-link mt-7 inline-flex items-center gap-1.5 text-sm font-semibold text-[#6d4aff]">
              Get to know SkillOrbit <ArrowRight size={15} />
            </Link>
          </div>
        </div>
      </Reveal>

      <Reveal as="section" className="bg-[#f7f6fb]" aria-labelledby="join-skillorbit">
        <div className="mx-auto max-w-7xl px-5 py-12 sm:px-8 sm:py-16 lg:px-10">
          <div className="home-cta-panel grid items-center gap-4 overflow-hidden rounded-[28px] bg-[#f1edfc] px-7 pt-8 text-[#1e1b2e] sm:px-10 lg:grid-cols-[1fr_0.72fr] lg:px-14 lg:pt-0">
            <div className="relative z-10 py-5 sm:py-8">
              <p className="text-xs font-bold uppercase tracking-[0.15em] text-[#6d4aff]">Your next skill starts here</p>
              <h2 id="join-skillorbit" className="mt-3 max-w-xl text-3xl font-bold leading-tight tracking-[-0.035em] sm:text-4xl">
                Bring what you know. Find what comes next.
              </h2>
              <p className="mt-3 max-w-lg text-sm leading-6 text-[#5e5873]">
                Make a student profile and discover what you can build together.
              </p>
              <Link
                to={user ? '/dashboard' : '/register'}
                className="home-button-cta mt-6 inline-flex min-h-11 items-center gap-2 rounded-xl bg-[#6d4aff] px-4 py-2.5 text-sm font-semibold text-white"
              >
                {user ? 'Open your workspace' : 'Get started for free'}
                <ArrowRight size={16} />
              </Link>
            </div>
            <img
              src={studentCelebrating}
              alt="A student celebrating a completed learning goal"
              width="1024"
              height="1024"
              loading="lazy"
              decoding="async"
              className="home-cta-art mx-auto w-full max-w-[330px] self-end object-contain"
            />
          </div>
        </div>
      </Reveal>
    </div>
  );
}
