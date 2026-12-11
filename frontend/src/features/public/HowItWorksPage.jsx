
import {
  ArrowLeftRight,
  ArrowRight,
  CheckCircle2,
  Compass,
  Handshake,
  Orbit,
  Sparkles,
  UserPlus
} from 'lucide-react';

import { Link } from 'react-router-dom';
import aanyaAvatar from '../../assets/partner-aanya.png';
import rohanAvatar from '../../assets/partner-rohan.png';
import { useAuth } from '../../context/AuthContext';

const STEPS = [
  {
    number: '01',
    icon: UserPlus,
    title: 'Create Your Student Profile',
    subtitle: 'Academic context & availability',
    description:
      'Register using your name, college, degree course, and current semester. Add a concise bio, your weekly study availability, and select a 3D avatar or profile photo.',
    points: [
      'Add your academic details',
      'Write a short personal bio',
      'Set your weekly availability',
      'Choose an avatar or profile photo'
    ]
  },
  {
    number: '02',
    icon: Sparkles,
    title: 'Map Your Skill DNA',
    subtitle: 'What you teach & what you want to learn',
    description:
      'Add skills under two clear tracks: "Skills I Can Teach" (with your proficiency and practical notes) and "Skills I Want to Learn". Choose from the catalog or add custom skills.',
    points: [
      'Add skills you can teach',
      'Select your proficiency level',
      'Add skills you want to learn',
      'Include practical learning goals'
    ]
  },
  {
    number: '03',
    icon: Compass,
    title: 'Discover Complementary Peers',
    subtitle: 'Reciprocal match scoring',
    description:
      'SkillOrbit compares your Skill DNA with active students in the database—highlighting peers who can teach what you want to learn and want to learn what you can teach.',
    points: [
      'Discover compatible students',
      'Find complementary skills',
      'Explore reciprocal matches',
      'Identify shared learning interests'
    ]
  },
  {
    number: '04',
    icon: Handshake,
    title: 'Send & Manage Exchange Requests',
    subtitle: 'Consent-based collaboration',
    description:
      'Send a structured skill exchange request specifying what you offer, what you hope to learn, and an intro message. Recipients can accept or decline directly in Connections.',
    points: [
      'Send skill exchange requests',
      'Explain what you can teach',
      'Describe what you want to learn',
      'Accept or decline collaboration requests'
    ]
  }
];

export function HowItWorksPage() {
  const { user } = useAuth();

  return (
    <div className="page-enter">

      {/* Header */}
      <section className="border-b border-[#e6e1f4] bg-white">
        <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">

          <p className="text-xs font-bold uppercase tracking-wider text-[#6d4aff]">
            How It Works
          </p>

          <h1 className="mt-2 max-w-3xl text-3xl font-extrabold tracking-tight text-[#1e1b2e] sm:text-4xl">
            Four transparent steps from registration to peer collaboration.
          </h1>

          <p className="mt-4 max-w-2xl text-base leading-relaxed text-[#5e5873]">
            SkillOrbit replaces unstructured group chats with a clear,
            reciprocal workflow so every student knows what they bring,
            what they seek, and who aligns best.
          </p>

        </div>
      </section>

      {/* Step-by-step workflow */}
      <section className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">

        <div className="grid gap-6 md:grid-cols-2">

          {STEPS.map(
            ({ number, icon: Icon, title, subtitle, description, points }) => (
              <article
                key={number}
                className="clay-surface flex flex-col justify-between rounded-2xl p-7 transition hover:-translate-y-1 hover:shadow-lg"
              >

                <div>

                  <div className="flex items-center justify-between gap-3">

                    <span className="clay-tile inline-flex items-center gap-2 rounded-xl bg-violet-100 px-3 py-1.5 text-xs font-extrabold text-[#6d4aff]">
                      <Icon size={15} />
                      STEP {number}
                    </span>

                    <span className="text-xs font-semibold text-[#7e7794]">
                      {subtitle}
                    </span>

                  </div>

                  <h2 className="mt-5 text-xl font-bold text-[#1e1b2e]">
                    {title}
                  </h2>

                  <p className="mt-2.5 text-sm leading-relaxed text-[#5e5873]">
                    {description}
                  </p>

                </div>

                <ul className="mt-6 space-y-2 border-t border-[#e6e1f4] pt-4">

                  {points.map((point) => (
                    <li
                      key={point}
                      className="flex items-center gap-2 text-xs font-medium text-[#3a344f]"
                    >
                      <CheckCircle2
                        size={14}
                        className="shrink-0 text-[#0ea5b7]"
                      />
                      {point}
                    </li>
                  ))}

                </ul>

              </article>
            )
          )}

        </div>

      </section>

      {/* Interactive 3D Character Reciprocal Matching Visual */}
      <section className="border-y border-[#e6e1f4] bg-white">

        <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">

          <div className="grid items-center gap-10 lg:grid-cols-12">

            {/* Matching Information */}
            <div className="space-y-4 lg:col-span-5">

              <p className="text-xs font-bold uppercase tracking-wider text-[#6d4aff]">
                Matching Logic
              </p>

              <h2 className="text-2xl font-extrabold text-[#1e1b2e] sm:text-3xl">
                How reciprocal skill matching works
              </h2>

              <p className="text-sm leading-relaxed text-[#5e5873]">
                Rather than random suggestions, SkillOrbit evaluates the
                intersection between Student A&apos;s teaching skills and
                Student B&apos;s learning goals—and vice versa—along with
                shared learning interests.
              </p>

              <div className="pt-2">

                <Link
                  to={user ? '/my-skills' : '/register'}
                  className="inline-flex items-center gap-2 rounded-xl bg-[#6d4aff] px-5 py-3 text-sm font-semibold text-white transition hover:bg-[#5835e8]"
                >
                  {user
                    ? 'Update Your Skill DNA'
                    : 'Start Mapping Your Skills'}

                  <ArrowRight size={16} />
                </Link>

              </div>

            </div>

            {/* 3D Matching Stage */}
            <div className="relative overflow-hidden rounded-3xl border border-[#e6e1f4] bg-gradient-to-br from-[#f4effe] via-white to-[#e8f9fc] p-6 sm:p-8 lg:col-span-7">

              <span
                className="orbit-ring orbit-ring-primary left-1/2 top-1/2 h-[220px] w-[420px] -translate-x-1/2 -translate-y-1/2"
                style={{
                  transform: 'translate(-50%, -50%) rotate(-8deg)'
                }}
              />

              <div className="relative z-10 grid items-center gap-4 sm:grid-cols-[1fr_auto_1fr]">

                {/* Student A */}
                <div className="clay-surface rounded-2xl p-5 transition hover:-translate-y-1">

                  <div className="flex items-center gap-3">

                    <div className="relative h-14 w-14 shrink-0 overflow-hidden rounded-full border-2 border-white bg-gradient-to-br from-[#fff0f5] to-[#f4b1cd] shadow-md">

                      <img
                        src={aanyaAvatar}
                        alt="Aanya 3D student avatar"
                        className="h-[115%] w-[115%] max-w-none -translate-x-[6%] translate-y-[2%] object-cover object-top"
                      />

                    </div>

                    <div>

                      <p className="text-[11px] font-bold uppercase tracking-wider text-[#6d4aff]">
                        Student A
                      </p>

                      <h3 className="text-sm font-bold text-[#1e1b2e]">
                        Aanya Mehta
                      </h3>

                    </div>

                  </div>

                  <div className="mt-4 space-y-2 text-xs">

                    <div className="rounded-xl bg-violet-50 px-3 py-2 font-semibold text-[#5835e8]">
                      Teaches: UI/UX &amp; Figma
                    </div>

                    <div className="rounded-xl bg-cyan-50 px-3 py-2 font-semibold text-[#0e7c8c]">
                      Learns: Python &amp; APIs
                    </div>

                  </div>

                </div>

                {/* Reciprocal Core */}
                <div className="flex flex-col items-center justify-center gap-2 py-2">

                  <div className="clay-sphere hero-chip-float grid h-16 w-16 place-items-center rounded-full border-2 border-white bg-gradient-to-br from-[#8b5cf6] to-[#6d4aff] text-white">
                    <Orbit size={26} />
                  </div>

                  <span className="inline-flex items-center gap-1 rounded-full bg-white px-3 py-1 text-[11px] font-bold text-[#6d4aff] shadow-xs">
                    <ArrowLeftRight size={12} />
                    2-Way Match
                  </span>

                </div>

                {/* Student B */}
                <div className="clay-surface rounded-2xl p-5 transition hover:-translate-y-1">

                  <div className="flex items-center gap-3">

                    <div className="relative h-14 w-14 shrink-0 overflow-hidden rounded-full border-2 border-white bg-gradient-to-br from-[#ecfdff] to-[#a2e1e8] shadow-md">

                      <img
                        src={rohanAvatar}
                        alt="Rohan 3D student avatar"
                        className="h-[115%] w-[115%] max-w-none -translate-x-[6%] translate-y-[2%] object-cover object-top"
                      />

                    </div>

                    <div>

                      <p className="text-[11px] font-bold uppercase tracking-wider text-[#0ea5b7]">
                        Student B
                      </p>

                      <h3 className="text-sm font-bold text-[#1e1b2e]">
                        Rohan Khanna
                      </h3>

                    </div>

                  </div>

                  <div className="mt-4 space-y-2 text-xs">

                    <div className="rounded-xl bg-cyan-50 px-3 py-2 font-semibold text-[#0e7c8c]">
                      Teaches: Python &amp; APIs
                    </div>

                    <div className="rounded-xl bg-violet-50 px-3 py-2 font-semibold text-[#5835e8]">
                      Learns: UI/UX &amp; Figma
                    </div>

                  </div>

                </div>

              </div>

            </div>

          </div>

        </div>

      </section>

    </div>
  );
}
