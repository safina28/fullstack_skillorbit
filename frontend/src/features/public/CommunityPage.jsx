import {
  ArrowRight,
  CalendarClock,
  GraduationCap,
  Handshake,
  Search,
  Sparkles,
  X
} from 'lucide-react';
import { useEffect, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import aanyaAvatar from '../../assets/partner-aanya.png';
import { ExchangeRequestModal } from '../../components/common/ExchangeRequestModal';
import { PeerTrio3D } from '../../components/common/PeerTrio3D';
import { Spinner } from '../../components/common/Spinner';
import { StudentAvatar } from '../../components/common/StudentAvatar';
import { useAuth } from '../../context/AuthContext';
import api from '../../services/api';

export function CommunityPage() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const [students, setStudents] = useState([]);
  const [query, setQuery] = useState('');
  const [semester, setSemester] = useState('');
  const [isLoading, setIsLoading] = useState(true);
  const [apiError, setApiError] = useState('');
  const [exchangeTarget, setExchangeTarget] = useState(null);
  const [notice, setNotice] = useState('');

  useEffect(() => {
    let active = true;
    const loadStudents = async () => {
      setIsLoading(true);
      setApiError('');
      try {
        const params = new URLSearchParams();
        if (query.trim()) params.set('q', query.trim());
        if (semester) params.set('semester', semester);
        const response = await api.get(`/community/students?${params.toString()}`);
        if (!active) return;
        setStudents(response.data?.data?.students ?? []);
      } catch {
        if (!active) return;
        setApiError(
          'Unable to load live community profiles right now. Ensure the SkillOrbit backend API is running.'
        );
        setStudents([]);
      } finally {
        if (active) setIsLoading(false);
      }
    };

    const timer = setTimeout(loadStudents, 200);
    return () => {
      active = false;
      clearTimeout(timer);
    };
  }, [query, semester]);

  const handleRequestClick = (student) => {
    if (!user) {
      navigate('/login', { state: { from: location } });
      return;
    }
    setExchangeTarget(student);
  };

  return (
    <div className="page-enter">
      {/* Header */}
      <section className="border-b border-[#e6e1f4] bg-white">
        <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
          <div className="flex flex-col justify-between gap-8 lg:flex-row lg:items-center">
            <div>
              <p className="text-xs font-bold uppercase tracking-wider text-[#6d4aff]">
                Student Community
              </p>
              <h1 className="mt-2 text-3xl font-extrabold tracking-tight text-[#1e1b2e] sm:text-4xl">
                Connect with peers across campuses &amp; courses.
              </h1>
              <p className="mt-3 max-w-2xl text-sm leading-relaxed text-[#5e5873] sm:text-base">
                Browse active student profiles, explore what peers can mentor or want to learn, and
                initiate structured skill exchanges.
              </p>
              <div className="mt-5 flex flex-wrap gap-3">
                <Link
                  to={user ? '/connections' : '/register'}
                  className="inline-flex items-center gap-2 rounded-xl bg-[#6d4aff] px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-[#5835e8]"
                >
                  <Handshake size={16} />
                  {user ? 'My Connections' : 'Join the Community'}
                </Link>
              </div>
            </div>

            <div className="shrink-0">
              <PeerTrio3D compact />
            </div>
          </div>

          {/* Search & Filters */}
          <div className="mt-8 grid gap-3 sm:grid-cols-12">
            <label className="relative sm:col-span-8">
              <span className="sr-only">Search students or skills</span>
              <Search
                size={17}
                className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-[#7e7794]"
              />
              <input
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search by student name, college, course (MCA, B.Tech), or skill..."
                className="w-full rounded-xl border border-[#d9d3eb] bg-[#f7f6fb] py-2.5 pl-10 pr-4 text-sm text-[#1e1b2e] outline-none transition focus:border-[#6d4aff] focus:bg-white focus:ring-4 focus:ring-[#6d4aff]/10"
              />
            </label>

            <select
              aria-label="Filter by semester"
              value={semester}
              onChange={(e) => setSemester(e.target.value)}
              className="rounded-xl border border-[#d9d3eb] bg-white px-3.5 py-2.5 text-sm text-[#1e1b2e] outline-none focus:border-[#6d4aff] sm:col-span-4"
            >
              <option value="">All semesters</option>
              {[1, 2, 3, 4, 5, 6, 7, 8].map((sem) => (
                <option key={sem} value={String(sem)}>
                  Semester {sem}
                </option>
              ))}
            </select>
          </div>
        </div>
      </section>

      {/* Directory */}
      <section className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
        {notice && (
          <div className="mb-6 flex items-center justify-between rounded-2xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-800">
            <span>{notice}</span>
            <button type="button" onClick={() => setNotice('')} aria-label="Dismiss notice">
              <X size={16} />
            </button>
          </div>
        )}

        {apiError && (
          <div className="mb-6 rounded-2xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-900">
            {apiError}
          </div>
        )}

        {isLoading ? (
          <div className="grid min-h-[260px] place-items-center">
            <Spinner />
          </div>
        ) : students.length === 0 ? (
          <div className="clay-surface rounded-2xl p-12 text-center">
            <div className="mx-auto h-20 w-20 overflow-hidden rounded-full border-2 border-white bg-gradient-to-br from-[#fff0f5] to-[#f4b1cd] shadow-md">
              <img
                src={aanyaAvatar}
                alt="3D student character illustration"
                className="h-[115%] w-[115%] max-w-none -translate-x-[6%] translate-y-[2%] object-cover object-top"
              />
            </div>
            <h2 className="mt-4 text-lg font-bold text-[#1e1b2e]">No student profiles found</h2>
            <p className="mx-auto mt-1.5 max-w-md text-sm text-[#5e5873]">
              {query || semester
                ? 'No profiles match the current search or semester filter.'
                : 'No student accounts have registered in this database yet. Create an account to be the first!'}
            </p>
            <div className="mt-5 flex justify-center gap-3">
              {(query || semester) && (
                <button
                  type="button"
                  onClick={() => {
                    setQuery('');
                    setSemester('');
                  }}
                  className="rounded-xl border border-[#e6e1f4] px-4 py-2 text-sm font-semibold text-[#1e1b2e] hover:bg-slate-50"
                >
                  Clear filters
                </button>
              )}
              <Link
                to={user ? '/my-skills' : '/register'}
                className="inline-flex items-center gap-1.5 rounded-xl bg-[#6d4aff] px-4 py-2 text-sm font-semibold text-white hover:bg-[#5835e8]"
              >
                {user ? 'Update Skill DNA' : 'Create Student Profile'}
                <ArrowRight size={15} />
              </Link>
            </div>
          </div>
        ) : (
          <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
            {students.map((student) => {
              const currentUserId = user?.id || user?._id;
              const isMe = Boolean(currentUserId && currentUserId === student.id);
              return (
                <article
                  key={student.id}
                  className="clay-surface flex flex-col justify-between rounded-2xl p-6 transition hover:-translate-y-1 hover:shadow-lg"
                >
                  <div>
                    <div className="flex items-start gap-3.5">
                      <StudentAvatar
                        name={student.name}
                        profileImageUrl={student.profileImageUrl}
                        avatarPreset={student.avatarPreset}
                        size="lg"
                      />
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center gap-2">
                          <h2 className="truncate text-base font-bold text-[#1e1b2e]">
                            {student.name}
                          </h2>
                          {isMe && (
                            <span className="rounded-full bg-violet-100 px-2 py-0.5 text-[10px] font-bold text-[#6d4aff]">
                              You
                            </span>
                          )}
                        </div>
                        <p className="mt-0.5 inline-flex items-center gap-1 text-xs font-medium text-[#5e5873]">
                          <GraduationCap size={13} className="text-[#6d4aff]" />
                          {student.course} · Semester {student.semester}
                        </p>
                        <p className="truncate text-xs text-[#7e7794]">{student.college}</p>
                      </div>
                    </div>

                    {student.bio && (
                      <p className="mt-4 line-clamp-2 text-xs leading-relaxed text-[#5e5873]">
                        {student.bio}
                      </p>
                    )}

                    <div className="mt-4 space-y-3 border-t border-[#e6e1f4] pt-4">
                      <div>
                        <p className="text-[11px] font-bold uppercase tracking-wider text-[#6d4aff]">
                          Can Teach
                        </p>
                        <div className="mt-1.5 flex flex-wrap gap-1.5">
                          {student.teachSkills.length > 0 ? (
                            student.teachSkills.map((s) => (
                              <span
                                key={s.id}
                                className="rounded-lg bg-violet-50 px-2.5 py-1 text-[11px] font-semibold text-[#5835e8]"
                              >
                                {s.name}
                              </span>
                            ))
                          ) : (
                            <span className="text-xs text-[#7e7794]">Not added yet</span>
                          )}
                        </div>
                      </div>

                      <div>
                        <p className="text-[11px] font-bold uppercase tracking-wider text-[#0ea5b7]">
                          Wants to Learn
                        </p>
                        <div className="mt-1.5 flex flex-wrap gap-1.5">
                          {student.learnSkills.length > 0 ? (
                            student.learnSkills.map((s) => (
                              <span
                                key={s.id}
                                className="rounded-lg bg-cyan-50 px-2.5 py-1 text-[11px] font-semibold text-[#0e7c8c]"
                              >
                                {s.name}
                              </span>
                            ))
                          ) : (
                            <span className="text-xs text-[#7e7794]">Not added yet</span>
                          )}
                        </div>
                      </div>
                    </div>
                  </div>

                  <div className="mt-5 flex items-center justify-between gap-2 border-t border-[#e6e1f4] pt-4">
                    <span className="inline-flex items-center gap-1.5 text-[11px] text-[#5e5873]">
                      <CalendarClock size={13} className="text-[#7e7794]" />
                      {student.availability || 'Availability flexible'}
                    </span>

                    {isMe ? (
                      <Link
                        to="/profile"
                        className="inline-flex items-center gap-1 rounded-xl border border-[#e6e1f4] px-3 py-1.5 text-xs font-semibold text-[#1e1b2e] hover:bg-slate-50"
                      >
                        <Sparkles size={13} className="text-[#6d4aff]" />
                        Edit Profile
                      </Link>
                    ) : (
                      <button
                        type="button"
                        onClick={() => handleRequestClick(student)}
                        className="inline-flex items-center gap-1.5 rounded-xl bg-[#6d4aff] px-3.5 py-1.5 text-xs font-semibold text-white transition hover:bg-[#5835e8]"
                      >
                        Request Exchange
                      </button>
                    )}
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </section>

      {exchangeTarget && (
        <ExchangeRequestModal
          student={exchangeTarget}
          onClose={() => setExchangeTarget(null)}
          onSuccess={() => {
            setNotice(`Skill exchange request sent to ${exchangeTarget.name}.`);
          }}
        />
      )}
    </div>
  );
}
