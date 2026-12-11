import {
  ArrowRight,
  BookOpen,
  Compass,
  Handshake,
  Layers,
  Search,
  Target,
  UserRound,
  Users
} from 'lucide-react';
import { Link } from 'react-router-dom';
import studentReading from '../../assets/student-reading-3d.jpg';
import { PeerTrio3D } from '../../components/common/PeerTrio3D';

const OBJECTIVES = [
  {
    title: 'Structured Skill Identity (Skill DNA)',
    description:
      'Give students a clean way to articulate both teaching strengths and active learning goals beyond static resume bullet points.'
  },
  {
    title: 'Reciprocal Peer Matching',
    description:
      'Connect learners whose teaching abilities and learning interests complement one another across colleges and semesters.'
  },
  {
    title: 'Actionable Collaboration',
    description:
    'Replace passive content feeds with direct skill-exchange requests and purposeful project partnerships.'
  },
  {
    title: 'Production-Grade Full-Stack Engineering',
    description:
      'Demonstrate clean separation of concerns across React 19, Express 5, MongoDB/Mongoose, Zod validation, and JWT authentication.'
  }
];

const DIFFERENTIATORS = [
  {
    icon: Users,
    title: 'Two-way exchange, not one-way broadcasting',
    body: 'Traditional networks reward self-promotion. SkillOrbit pairs what you can share with what you want to master next.'
  },
  {
    icon: Target,
    title: 'Academic context built in',
    body: 'Every profile captures college, degree program, semester, and study availability so peers can coordinate realistically.'
  },
  {
    icon: Layers,
    title: 'Unified multi-page architecture',
    body: 'Dedicated routes for discovery, methodology, community profiles, contact, and authenticated workspace management.'
  }
];

const ABOUT_FEATURES = [
  {
    icon: UserRound,
    title: 'Student Profiles',
    description: 'Share your academic details, bio, and availability so peers understand your learning context.'
  },
  {
    icon: Search,
    title: 'Skill Discovery',
    description: 'Browse skills by topic and explore students who teach or want to learn each skill.'
  },
  {
    icon: Handshake,
    title: 'Peer Connections',
    description: 'Send skill-exchange requests, respond to invitations, and manage your connections.'
  },
  {
    icon: BookOpen,
    title: 'Collaborative Learning',
    description: 'Accepted exchanges include private messages, online sessions, and learning progress tracking.'
  }
];

export function AboutPage() {
  return (
    <div className="page-enter">
      {/* Page Header with 3D Orbit Artwork */}
      <section className="border-b border-[#e6e1f4] bg-white">
        <div className="mx-auto grid max-w-7xl items-center gap-10 px-4 py-14 sm:px-6 lg:grid-cols-12 lg:px-8">
          <div className="lg:col-span-6">
            <p className="text-xs font-bold uppercase tracking-wider text-[#6d4aff]">About SkillOrbit</p>
            <h1 className="mt-2 text-3xl font-extrabold tracking-tight text-[#1e1b2e] sm:text-4xl">
              Bridging the campus skill gap through structured peer-to-peer learning.
            </h1>
            <p className="mt-4 text-base leading-relaxed text-[#5e5873]">
              SkillOrbit is an EdTech collaboration platform designed for university and postgraduate
              students to discover complementary peers, exchange technical knowledge, and build real
              academic and portfolio momentum together.
            </p>
            <div className="mt-6 flex flex-wrap gap-3">
              <Link
                to="/how-it-works"
                className="inline-flex items-center gap-2 rounded-xl bg-[#6d4aff] px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-[#5835e8]"
              >
                See How It Works
                <ArrowRight size={15} />
              </Link>
              <Link
                to="/community"
                className="inline-flex items-center gap-2 rounded-xl border border-[#e6e1f4] bg-[#f7f6fb] px-4 py-2.5 text-sm font-semibold text-[#1e1b2e] transition hover:bg-violet-50"
              >
                Explore Community
              </Link>
            </div>
          </div>

          <figure className="about-art-stage mx-auto w-full max-w-[500px] lg:col-span-6">
            <img
              src={studentReading}
              alt="A student reading and learning independently"
              width="1024"
              height="1024"
              loading="lazy"
              decoding="async"
            />
          </figure>
        </div>
      </section>

      {/* Problem Statement + Vision & Mission */}
      <section className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="grid gap-6 lg:grid-cols-3">
          <article className="clay-surface rounded-2xl p-7">
            <span className="inline-flex rounded-lg bg-rose-50 px-2.5 py-1 text-xs font-bold text-rose-700">
              Problem Statement
            </span>
            <h2 className="mt-4 text-xl font-bold text-[#1e1b2e]">Why students struggle to collaborate</h2>
            <p className="mt-3 text-sm leading-relaxed text-[#5e5873]">
              Students often learn complex technical topics in isolation—watching tutorials alone
              while peers on the very same campus already know those skills or need teammates for
              projects. General chat groups lack structured skill search, clarity on proficiency, or
              visibility into mutual learning goals.
            </p>
          </article>

          <article className="clay-surface rounded-2xl p-7">
            <span className="inline-flex rounded-lg bg-violet-50 px-2.5 py-1 text-xs font-bold text-[#6d4aff]">
              Our Vision
            </span>
            <h2 className="mt-4 text-xl font-bold text-[#1e1b2e]">Every learner is also a mentor</h2>
            <p className="mt-3 text-sm leading-relaxed text-[#5e5873]">
              We envision student ecosystems where knowledge flows horizontally: a UI/UX designer
              helps a backend developer polish product usability while learning React or API design in
              return.
            </p>
          </article>

          <article className="clay-surface rounded-2xl p-7">
            <span className="inline-flex rounded-lg bg-cyan-50 px-2.5 py-1 text-xs font-bold text-[#0ea5b7]">
              Our Mission
            </span>
            <h2 className="mt-4 text-xl font-bold text-[#1e1b2e]">Make peer skill discovery effortless</h2>
            <p className="mt-3 text-sm leading-relaxed text-[#5e5873]">
              Provide a focused, privacy-conscious web application where students maintain a living
              Skill DNA, explore curated skill tracks, and initiate meaningful skill exchanges.
            </p>
          </article>
        </div>
      </section>

      {/* Core Objectives + 3D Student Characters */}
      <section className="border-y border-[#e6e1f4] bg-white">
        <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
          <div className="grid items-center gap-10 lg:grid-cols-12">
            <div className="space-y-4 lg:col-span-5">
              <p className="text-xs font-bold uppercase tracking-wider text-[#6d4aff]">
                Human-Centered Peer Learning
              </p>
              <h2 className="text-2xl font-extrabold text-[#1e1b2e] sm:text-3xl">
                Designed around real students and complementary skills
              </h2>
              <p className="text-sm leading-relaxed text-[#5e5873]">
                Whether you specialize in design systems, Python algorithms, or full-stack APIs,
                SkillOrbit connects your strengths with peers eager to learn alongside you.
              </p>
              <div className="pt-2">
                <PeerTrio3D />
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-2 lg:col-span-7">
              {OBJECTIVES.map((obj, index) => (
                <div
                  key={obj.title}
                  className="clay-surface flex flex-col gap-3 rounded-2xl p-6"
                >
                  <span className="clay-tile grid h-9 w-9 place-items-center rounded-xl bg-[#6d4aff] text-xs font-extrabold text-white">
                    0{index + 1}
                  </span>
                  <h3 className="text-base font-bold text-[#1e1b2e]">{obj.title}</h3>
                  <p className="text-sm leading-relaxed text-[#5e5873]">{obj.description}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* What Makes SkillOrbit Different */}
      <section className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="max-w-2xl">
          <p className="text-xs font-bold uppercase tracking-wider text-[#6d4aff]">Differentiation</p>
          <h2 className="mt-2 text-2xl font-extrabold text-[#1e1b2e] sm:text-3xl">
            Why SkillOrbit is useful for students &amp; teams
          </h2>
        </div>

        <div className="mt-8 grid gap-5 md:grid-cols-3">
          {DIFFERENTIATORS.map(({ icon: Icon, title, body }) => (
            <article key={title} className="clay-surface rounded-2xl p-6">
              <div className="clay-tile grid h-10 w-10 place-items-center rounded-xl bg-violet-100 text-[#6d4aff]">
                <Icon size={20} />
              </div>
              <h3 className="mt-4 text-base font-bold text-[#1e1b2e]">{title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-[#5e5873]">{body}</p>
            </article>
          ))}
        </div>
      </section>

      {/* SkillOrbit platform features */}
      <section className="border-t border-[#e6e1f4] bg-white">
        <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
          <div className="grid items-start gap-8 lg:grid-cols-12">
            <div className="space-y-4 lg:col-span-5">
              <p className="text-xs font-bold uppercase tracking-wider text-[#6d4aff]">
                SkillOrbit Platform
              </p>
              <h2 className="text-2xl font-extrabold text-[#1e1b2e] sm:text-3xl">
                A smarter way to discover, exchange and grow skills
              </h2>
              <p className="text-sm leading-relaxed text-[#5e5873]">
                SkillOrbit helps students discover skills, exchange knowledge with peers, and
                collaborate through shared learning spaces.
              </p>
              <div className="flex flex-wrap gap-3 pt-2">
                <Link
                  to="/how-it-works"
                  className="inline-flex items-center gap-2 rounded-xl bg-[#6d4aff] px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-[#5835e8]"
                >
                  See Platform Workflow
                  <ArrowRight size={15} />
                </Link>
                <Link
                  to="/explore"
                  className="inline-flex items-center gap-2 rounded-xl border border-[#e6e1f4] bg-[#f7f6fb] px-4 py-2.5 text-sm font-semibold text-[#1e1b2e] transition hover:bg-violet-50"
                >
                  <Compass size={15} className="text-[#6d4aff]" />
                  Explore Skills
                </Link>
              </div>
            </div>

            <div className="grid gap-3.5 sm:grid-cols-2 lg:col-span-7">
              {ABOUT_FEATURES.map(({ icon: Icon, title, description }) => {
                return (
                  <div key={title} className="clay-surface rounded-2xl p-5">
                    <div className="flex items-center gap-2.5">
                      <span className="clay-tile grid h-8 w-8 place-items-center rounded-lg bg-violet-100 text-[#6d4aff]">
                        <Icon size={16} />
                      </span>
                      <h3 className="text-sm font-bold text-[#1e1b2e]">{title}</h3>
                    </div>
                    <p className="mt-2.5 text-xs leading-relaxed text-[#5e5873]">{description}</p>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
