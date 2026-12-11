import {
  ArrowRight,
  Search,
  Sparkles,
  Users,
  X
} from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import { Link, useLocation, useNavigate, useSearchParams } from 'react-router-dom';
import priyaAvatar from '../../assets/partner-priya.png';
import { ExchangeRequestModal } from '../../components/common/ExchangeRequestModal';
import { Spinner } from '../../components/common/Spinner';
import { StudentAvatar } from '../../components/common/StudentAvatar';
import { useAuth } from '../../context/AuthContext';
import {
  CATALOG_FALLBACK_SKILLS,
  SKILL_CATEGORIES,
  getCategoryMeta
} from '../../data/skillTaxonomy';
import api, { apiErrorMessage } from '../../services/api';

export function ExploreSkillsPage() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [searchParams, setSearchParams] = useSearchParams();

  const [query, setQuery] = useState(searchParams.get('q') ?? '');
  const [category, setCategory] = useState(searchParams.get('category') ?? 'All');
  const [mode, setMode] = useState('all');
  const [sort, setSort] = useState('popular');

  const [skills, setSkills] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [apiOffline, setApiOffline] = useState(false);

  const [selectedSlug, setSelectedSlug] = useState(null);
  const [skillDetail, setSkillDetail] = useState(null);
  const [detailLoading, setDetailLoading] = useState(false);
  const [detailError, setDetailError] = useState('');
  const [exchangeTarget, setExchangeTarget] = useState(null);
  const [notice, setNotice] = useState('');

  useEffect(() => {
    const nextParams = {};
    if (query.trim()) nextParams.q = query.trim();
    if (category !== 'All') nextParams.category = category;
    setSearchParams(nextParams, { replace: true });
  }, [query, category, setSearchParams]);

  useEffect(() => {
    let active = true;
    const fetchSkills = async () => {
      setIsLoading(true);
      setApiOffline(false);
      try {
        const params = new URLSearchParams();
        if (query.trim()) params.set('q', query.trim());
        if (category !== 'All') params.set('category', category);
        if (mode !== 'all') params.set('mode', mode);
        params.set('sort', sort);

        const response = await api.get(`/skills?${params.toString()}`);
        if (!active) return;
        setSkills(response.data?.data?.skills ?? []);
      } catch {
        if (!active) return;
        setApiOffline(true);
        const term = query.trim().toLowerCase();
        const filtered = CATALOG_FALLBACK_SKILLS.filter((item) => {
          const catMatch = category === 'All' || item.category === category;
          const qMatch =
            !term ||
            item.name.toLowerCase().includes(term) ||
            item.description.toLowerCase().includes(term) ||
            item.topics.some((t) => t.toLowerCase().includes(term));
          return catMatch && qMatch;
        });
        setSkills(filtered);
      } finally {
        if (active) setIsLoading(false);
      }
    };

    const timer = setTimeout(fetchSkills, 180);
    return () => {
      active = false;
      clearTimeout(timer);
    };
  }, [query, category, mode, sort]);

  const openDetail = async (skill) => {
    setSelectedSlug(skill.slug);
    setSkillDetail(null);
    setDetailError('');
    if (apiOffline) {
      setSkillDetail({ skill, teachers: [], learners: [] });
      return;
    }

    setDetailLoading(true);
    try {
      const response = await api.get(`/skills/${skill.slug}`);
      const detail = response.data?.data;
      if (!detail?.skill || !Array.isArray(detail.teachers) || !Array.isArray(detail.learners)) {
        setDetailError('The SkillOrbit API returned incomplete skill details. Please try again.');
        return;
      }
      setSkillDetail(detail);
    } catch (err) {
      setDetailError(apiErrorMessage(err));
    } finally {
      setDetailLoading(false);
    }
  };

  const handleConnectClick = (student) => {
    if (!user) {
      navigate('/login', { state: { from: location } });
      return;
    }
    setExchangeTarget(student);
  };

  const categories = useMemo(() => SKILL_CATEGORIES, []);
  const selectedSkill = skills.find((skill) => skill.slug === selectedSlug);

  return (
    <div className="page-enter">
      {/* Header & Search */}
      <section className="border-b border-[#e6e1f4] bg-white">
        <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
          <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-center">
            <div>
              <p className="text-xs font-bold uppercase tracking-wider text-[#6d4aff]">
                Skill Catalog &amp; Discovery
              </p>
              <h1 className="mt-2 text-3xl font-extrabold tracking-tight text-[#1e1b2e] sm:text-4xl">
                Explore Skills
              </h1>
              <p className="mt-3 max-w-2xl text-sm leading-relaxed text-[#5e5873] sm:text-base">
                Browse core technical and academic skill tracks, see how many students can teach or
                want to learn each skill, and connect directly with peers.
              </p>
            </div>

            <div className="clay-surface flex items-center gap-4 rounded-2xl p-3.5">
              <div className="relative h-14 w-14 shrink-0 overflow-hidden rounded-full border-2 border-white bg-gradient-to-br from-[#fff9e0] to-[#f4d981] shadow-sm">
                <img
                  src={priyaAvatar}
                  alt="3D student mentor avatar"
                  className="h-[115%] w-[115%] max-w-none -translate-x-[6%] translate-y-[2%] object-cover object-top"
                />
              </div>
              <div>
                <p className="text-xs font-bold text-[#1e1b2e]">Share your strengths</p>
                <Link
                  to={user ? '/my-skills' : '/register'}
                  className="mt-1 inline-flex items-center gap-1.5 text-xs font-bold text-[#6d4aff] hover:underline"
                >
                  <Sparkles size={13} />
                  {user ? 'Add Skills to My DNA' : 'Publish Your Skills'}
                </Link>
              </div>
            </div>
          </div>

          {/* Search & Filters */}
          <div className="mt-8 grid gap-3 sm:grid-cols-12">
            <label className="relative sm:col-span-6">
              <span className="sr-only">Search skills</span>
              <Search
                size={17}
                className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-[#7e7794]"
              />
              <input
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search React, Python, Figma, MongoDB, DSA..."
                className="w-full rounded-xl border border-[#d9d3eb] bg-[#f7f6fb] py-2.5 pl-10 pr-4 text-sm text-[#1e1b2e] outline-none transition focus:border-[#6d4aff] focus:bg-white focus:ring-4 focus:ring-[#6d4aff]/10"
              />
            </label>

            <select
              aria-label="Filter by activity mode"
              value={mode}
              onChange={(e) => setMode(e.target.value)}
              className="rounded-xl border border-[#d9d3eb] bg-white px-3.5 py-2.5 text-sm text-[#1e1b2e] outline-none focus:border-[#6d4aff] sm:col-span-3"
            >
              <option value="all">All catalog skills</option>
              <option value="teach">Has peer mentors</option>
              <option value="learn">Has active learners</option>
            </select>

            <select
              aria-label="Sort skills"
              value={sort}
              onChange={(e) => setSort(e.target.value)}
              className="rounded-xl border border-[#d9d3eb] bg-white px-3.5 py-2.5 text-sm text-[#1e1b2e] outline-none focus:border-[#6d4aff] sm:col-span-3"
            >
              <option value="popular">Sort: Most active</option>
              <option value="alpha">Sort: Alphabetical (A–Z)</option>
            </select>
          </div>

          {/* Category Chips */}
          <div className="mt-5 flex flex-wrap gap-2" role="tablist" aria-label="Skill categories">
            {categories.map((cat) => {
              const active = category === cat;
              return (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setCategory(cat)}
                  className={`rounded-full border px-3.5 py-1.5 text-xs font-semibold transition ${
                    active
                      ? 'border-[#6d4aff] bg-[#6d4aff] text-white shadow-2xs'
                      : 'border-[#e6e1f4] bg-[#f7f6fb] text-[#5e5873] hover:border-[#6d4aff]/40 hover:text-[#1e1b2e]'
                  }`}
                >
                  {cat}
                </button>
              );
            })}
          </div>
        </div>
      </section>

      {/* Main Content */}
      <section className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
        {apiOffline && (
          <div className="mb-6 rounded-2xl border border-amber-200 bg-amber-50 px-4 py-3 text-xs text-amber-900">
            Showing the core SkillOrbit skill taxonomy. Start the backend API and MongoDB to view
            live student mentor counts and peer listings.
          </div>
        )}

        {notice && (
          <div className="mb-6 flex items-center justify-between rounded-2xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-800">
            <span>{notice}</span>
            <button type="button" onClick={() => setNotice('')} aria-label="Dismiss notice">
              <X size={16} />
            </button>
          </div>
        )}

        {isLoading ? (
          <div className="grid min-h-[260px] place-items-center">
            <Spinner />
          </div>
        ) : skills.length === 0 ? (
          <div className="clay-surface rounded-2xl p-12 text-center">
            <div className="mx-auto h-20 w-20 overflow-hidden rounded-full border-2 border-white bg-gradient-to-br from-[#fff9e0] to-[#f4d981] shadow-md">
              <img
                src={priyaAvatar}
                alt="3D student illustration"
                className="h-[115%] w-[115%] max-w-none -translate-x-[6%] translate-y-[2%] object-cover object-top"
              />
            </div>
            <h2 className="mt-4 text-lg font-bold text-[#1e1b2e]">No matching skills found</h2>
            <p className="mx-auto mt-1.5 max-w-md text-sm text-[#5e5873]">
              Try clearing your filters or sign in to add a new skill directly to your Skill DNA.
            </p>
            <button
              type="button"
              onClick={() => {
                setQuery('');
                setCategory('All');
                setMode('all');
              }}
              className="mt-5 rounded-xl border border-[#e6e1f4] bg-[#f7f6fb] px-4 py-2 text-sm font-semibold text-[#1e1b2e] hover:bg-violet-50"
            >
              Reset filters
            </button>
          </div>
        ) : (
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {skills.map((skill) => {
              const meta = getCategoryMeta(skill.category);
              const Icon = meta.icon;
              return (
                <article
                  key={skill.id || skill.slug}
                  className="clay-surface flex flex-col justify-between rounded-2xl p-6 transition hover:-translate-y-1 hover:border-[#6d4aff]/40 hover:shadow-lg"
                >
                  <div>
                    <div className="flex items-start justify-between gap-3">
                      <span className={`clay-tile grid h-11 w-11 place-items-center rounded-xl ${meta.iconWrap}`}>
                        <Icon size={20} />
                      </span>
                      <span className={`rounded-full border px-2.5 py-0.5 text-[11px] font-semibold ${meta.badgeBg}`}>
                        {skill.category}
                      </span>
                    </div>

                    <h2 className="mt-4 text-lg font-bold text-[#1e1b2e]">{skill.name}</h2>
                    <p className="mt-2 text-sm leading-relaxed text-[#5e5873]">{skill.description}</p>

                    {skill.topics?.length > 0 && (
                      <div className="mt-4 flex flex-wrap gap-1.5">
                        {skill.topics.slice(0, 4).map((topic) => (
                          <span
                            key={topic}
                            className="rounded-lg bg-[#f7f6fb] px-2.5 py-1 text-[11px] font-medium text-[#5e5873]"
                          >
                            {topic}
                          </span>
                        ))}
                      </div>
                    )}
                  </div>

                  <div className="mt-6 flex items-center justify-between border-t border-[#e6e1f4] pt-4">
                    <div className="flex items-center gap-3 text-xs font-medium text-[#5e5873]">
                      <span className="inline-flex items-center gap-1">
                        <Users size={14} className="text-[#6d4aff]" />
                        {skill.teachCount ?? 0} mentors
                      </span>
                      <span>·</span>
                      <span>{skill.learnCount ?? 0} learners</span>
                    </div>

                    <button
                      type="button"
                      onClick={() => openDetail(skill)}
                      className="inline-flex items-center gap-1 text-xs font-bold text-[#6d4aff] hover:underline"
                    >
                      View details
                      <ArrowRight size={13} />
                    </button>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </section>

      {/* Skill Detail Drawer / Modal */}
      {selectedSlug && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#1e1b2e]/50 p-4 backdrop-blur-xs"
          role="dialog"
          aria-modal="true"
        >
          <div className="max-h-[88vh] w-full max-w-2xl overflow-y-auto rounded-2xl border border-[#e6e1f4] bg-white p-6 shadow-2xl">
            <div className="flex items-start justify-between gap-4 border-b border-[#e6e1f4] pb-4">
              <div>
                <p className="text-xs font-bold uppercase tracking-wider text-[#6d4aff]">
                  {skillDetail?.skill?.category || 'Skill Details'}
                </p>
                <h2 className="mt-1 text-2xl font-extrabold text-[#1e1b2e]">
                  {skillDetail?.skill?.name || selectedSkill?.name || 'Loading…'}
                </h2>
              </div>
              <button
                type="button"
                onClick={() => {
                  setSelectedSlug(null);
                  setSkillDetail(null);
                }}
                aria-label="Close skill details"
                className="rounded-lg p-1.5 text-[#5e5873] hover:bg-slate-100"
              >
                <X size={18} />
              </button>
            </div>

            {detailLoading ? (
              <div className="grid min-h-[180px] place-items-center">
                <Spinner />
              </div>
            ) : detailError ? (
              <div role="alert" className="mt-5 rounded-xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-700">
                <p>{detailError}</p>
                {selectedSkill && (
                  <button
                    type="button"
                    onClick={() => openDetail(selectedSkill)}
                    className="mt-3 rounded-lg bg-white px-3 py-2 text-xs font-semibold text-rose-700 shadow-sm transition hover:bg-rose-100"
                  >
                    Retry
                  </button>
                )}
              </div>
            ) : (
              <div className="mt-5 space-y-6">
                <p className="text-sm leading-relaxed text-[#5e5873]">
                  {skillDetail?.skill?.description}
                </p>

                <div>
                  <h3 className="text-sm font-bold text-[#1e1b2e]">
                    Students offering to teach ({skillDetail?.teachers?.length ?? 0})
                  </h3>
                  {skillDetail?.teachers?.length > 0 ? (
                    <div className="mt-3 grid gap-3">
                      {skillDetail.teachers.map((entry) => (
                        <div
                          key={entry.id}
                          className="flex flex-col justify-between gap-3 rounded-xl border border-[#e6e1f4] bg-[#f7f6fb] p-3.5 sm:flex-row sm:items-center"
                        >
                          <div className="flex items-center gap-3">
                            <StudentAvatar
                              name={entry.student.name}
                              profileImageUrl={entry.student.profileImageUrl}
                              avatarPreset={entry.student.avatarPreset}
                              size="sm"
                            />
                            <div>
                              <p className="text-sm font-bold text-[#1e1b2e]">{entry.student.name}</p>
                              <p className="text-xs text-[#5e5873]">
                                {entry.student.course} · Sem {entry.student.semester} · Level:{' '}
                                <span className="capitalize">{entry.proficiency}</span>
                              </p>
                              {entry.notes && (
                                <p className="mt-1 text-xs text-[#5e5873]">{entry.notes}</p>
                              )}
                            </div>
                          </div>

                          {(user?.id || user?._id) !== entry.student.id && (
                            <button
                              type="button"
                              onClick={() => handleConnectClick(entry.student)}
                              className="shrink-0 rounded-xl bg-[#6d4aff] px-3.5 py-2 text-xs font-semibold text-white transition hover:bg-[#5835e8]"
                            >
                              Request Exchange
                            </button>
                          )}
                        </div>
                      ))}
                    </div>
                  ) : (
                    <p className="mt-2 rounded-xl border border-dashed border-[#d9d3eb] p-4 text-xs text-[#5e5873]">
                      No student mentors listed yet for this skill. Know this topic? Add it to your
                      Skill DNA!
                    </p>
                  )}
                </div>

                <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[#e6e1f4] pt-4">
                  <Link
                    to={user ? '/my-skills' : '/register'}
                    className="inline-flex items-center gap-2 rounded-xl bg-[#1e1b2e] px-4 py-2.5 text-xs font-semibold text-white hover:bg-[#312c47]"
                  >
                    {user ? 'Add to My Skill DNA' : 'Sign up to Teach or Learn'}
                    <ArrowRight size={14} />
                  </Link>
                  <button
                    type="button"
                    onClick={() => {
                      setSelectedSlug(null);
                      setSkillDetail(null);
                    }}
                    className="rounded-xl border border-[#e6e1f4] px-4 py-2 text-xs font-semibold text-[#5e5873] hover:bg-slate-50"
                  >
                    Close
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {exchangeTarget && (
        <ExchangeRequestModal
          student={exchangeTarget}
          defaultRequestedSkill={skillDetail?.skill?.name}
          onClose={() => setExchangeTarget(null)}
          onSuccess={() => {
            setNotice(`Skill exchange request sent to ${exchangeTarget.name}.`);
            setSelectedSlug(null);
          }}
        />
      )}
    </div>
  );
}
