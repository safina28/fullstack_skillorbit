import {
  ArrowRight,
  BookOpen,
  CheckCircle2,
  Compass,
  Handshake,
  Sparkles,
  UserRoundCheck
} from 'lucide-react';
import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import rohanAvatar from '../../assets/partner-rohan.png';
import { ExchangeRequestModal } from '../../components/common/ExchangeRequestModal';
import { Spinner } from '../../components/common/Spinner';
import { StudentAvatar } from '../../components/common/StudentAvatar';
import { useAuth } from '../../context/AuthContext';
import api, { apiErrorMessage } from '../../services/api';

export function DashboardPage() {
  const { user } = useAuth();
  const [metrics, setMetrics] = useState({
    teachCount: 0,
    learnCount: 0,
    activeConnections: 0,
    pendingIncoming: 0,
    pendingOutgoing: 0,
    readiness: 0
  });
  const [matches, setMatches] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');
  const [exchangeTarget, setExchangeTarget] = useState(null);
  const [notice, setNotice] = useState('');

  const loadDashboard = useCallback(async () => {
    setIsLoading(true);
    setError('');
    try {
      const response = await api.get('/community/matches');
      setMetrics(response.data?.data?.metrics ?? {});
      setMatches(response.data?.data?.matches ?? []);
    } catch (err) {
      setError(apiErrorMessage(err));
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    loadDashboard();
  }, [loadDashboard]);

  const statCards = [
    { label: 'Skills I Can Teach', value: metrics.teachCount ?? 0, icon: Sparkles, to: '/my-skills' },
    { label: 'Skills I Want to Learn', value: metrics.learnCount ?? 0, icon: BookOpen, to: '/my-skills' },
    { label: 'Active Connections', value: metrics.activeConnections ?? 0, icon: Handshake, to: '/connections' },
    { label: 'Profile Readiness', value: `${metrics.readiness ?? 0}%`, icon: UserRoundCheck, to: '/profile' }
  ];

  return (
    <div className="space-y-6">
      {/* Welcome Banner */}
      <section className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-[#271d4e] via-[#4b31a8] to-[#6d4aff] p-7 text-white shadow-sm">
        <div className="flex flex-col justify-between gap-6 md:flex-row md:items-center">
          <div className="flex items-start gap-4">
            <StudentAvatar
              name={user?.name}
              profileImageUrl={user?.profileImageUrl}
              avatarPreset={user?.avatarPreset}
              size="lg"
            />
            <div>
              <p className="text-xs font-bold uppercase tracking-wider text-[#99eef7]">
                Your Learning Space
              </p>
              <h1 className="mt-1 text-2xl font-extrabold sm:text-3xl">
                Welcome back, {user?.name?.split(' ')[0]}.
              </h1>
              <p className="mt-2 max-w-xl text-sm leading-relaxed text-violet-100">
                {metrics.teachCount === 0 && metrics.learnCount === 0
                  ? 'Add skills you can teach and want to learn to unlock personalized peer recommendations.'
                  : `You have ${metrics.teachCount} teaching skill(s), ${metrics.learnCount} learning goal(s), and ${metrics.pendingIncoming ?? 0} pending incoming request(s).`}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap gap-2.5">
            <Link
              to="/my-skills"
              className="inline-flex items-center gap-2 rounded-xl bg-white px-4 py-2.5 text-xs font-bold text-[#1e1b2e] transition hover:bg-violet-50"
            >
              Manage Skill DNA
              <ArrowRight size={14} />
            </Link>
            <Link
              to="/explore"
              className="inline-flex items-center gap-2 rounded-xl border border-white/25 bg-white/10 px-4 py-2.5 text-xs font-semibold text-white transition hover:bg-white/20"
            >
              <Compass size={14} />
              Explore Skills
            </Link>
          </div>
        </div>
      </section>

      {notice && (
        <div className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-800">
          {notice}
        </div>
      )}

      {error && (
        <div role="alert" className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">
          {error}
        </div>
      )}

      {/* Real Metrics */}
      <section className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {statCards.map(({ label, value, icon: Icon, to }) => (
          <Link
            key={label}
            to={to}
            className="clay-surface group rounded-2xl p-5 transition hover:-translate-y-0.5 hover:border-[#6d4aff]/40 hover:shadow-md"
          >
            <div className="flex items-center justify-between">
              <span className="clay-tile grid h-10 w-10 place-items-center rounded-xl bg-violet-100 text-[#6d4aff]">
                <Icon size={18} />
              </span>
              <ArrowRight size={14} className="text-[#7e7794] transition group-hover:translate-x-0.5 group-hover:text-[#6d4aff]" />
            </div>
            <p className="mt-4 font-display text-2xl font-extrabold text-[#1e1b2e] tabular-nums">
              {value}
            </p>
            <p className="mt-1 text-xs font-medium text-[#5e5873]">{label}</p>
          </Link>
        ))}
      </section>

      {/* Recommended Peer Matches */}
      <section className="rounded-2xl border border-[#e6e1f4] bg-white p-6 shadow-2xs">
        <div className="flex flex-col justify-between gap-3 border-b border-[#e6e1f4] pb-4 sm:flex-row sm:items-center">
          <div>
            <p className="text-xs font-bold uppercase tracking-wider text-[#6d4aff]">
              Skill-based matching
            </p>
            <h2 className="mt-1 text-lg font-bold text-[#1e1b2e]">
              Recommended Learning Peers
            </h2>
          </div>
          <Link
            to="/community"
            className="inline-flex items-center gap-1.5 text-xs font-bold text-[#6d4aff] hover:underline"
          >
            View full community directory
            <ArrowRight size={14} />
          </Link>
        </div>

        {isLoading ? (
          <div className="grid min-h-[180px] place-items-center">
            <Spinner />
          </div>
        ) : matches.length === 0 ? (
          <div className="mt-6 rounded-2xl border border-dashed border-[#d9d3eb] bg-[#f7f6fb] p-8 text-center">
            <div className="mx-auto h-16 w-16 overflow-hidden rounded-full border-2 border-white bg-gradient-to-br from-[#ecfdff] to-[#a2e1e8] shadow-md">
              <img
                src={rohanAvatar}
                alt="3D student match illustration"
                className="h-[115%] w-[115%] max-w-none -translate-x-[6%] translate-y-[2%] object-cover object-top"
              />
            </div>
            <h3 className="mt-3 text-base font-bold text-[#1e1b2e]">
              No peer matches available yet
            </h3>
            <p className="mx-auto mt-1.5 max-w-md text-xs leading-relaxed text-[#5e5873]">
              Update your Skill DNA with skills you teach and want to learn, or browse the
              Community directory as more students join.
            </p>
            <div className="mt-4 flex justify-center gap-3">
              <Link
                to="/my-skills"
                className="rounded-xl bg-[#6d4aff] px-4 py-2 text-xs font-semibold text-white hover:bg-[#5835e8]"
              >
                Build Skill DNA
              </Link>
              <Link
                to="/community"
                className="rounded-xl border border-[#e6e1f4] bg-white px-4 py-2 text-xs font-semibold text-[#1e1b2e] hover:bg-slate-50"
              >
                Browse Community
              </Link>
            </div>
          </div>
        ) : (
          <div className="mt-5 grid gap-4 md:grid-cols-2">
            {matches.map((match) => (
              <article
                key={match.student.id}
                className="flex flex-col justify-between rounded-2xl border border-[#e6e1f4] bg-[#f7f6fb]/65 p-5"
              >
                <div>
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-center gap-3">
                      <StudentAvatar
                        name={match.student.name}
                        profileImageUrl={match.student.profileImageUrl}
                        avatarPreset={match.student.avatarPreset}
                        size="md"
                      />
                      <div>
                        <h3 className="text-sm font-bold text-[#1e1b2e]">{match.student.name}</h3>
                        <p className="text-xs text-[#5e5873]">
                          {match.student.course} · Sem {match.student.semester}
                        </p>
                        <p className="text-[11px] text-[#7e7794]">{match.student.college}</p>
                      </div>
                    </div>

                    {match.matchScore > 0 && (
                      <span className="inline-flex items-center gap-1 rounded-full bg-violet-100 px-2.5 py-1 text-[11px] font-bold text-[#6d4aff]">
                        <Sparkles size={11} />
                        {match.matchScore}% match
                      </span>
                    )}
                  </div>

                  <div className="mt-4 space-y-2 text-xs">
                    {match.theyTeachMe.length > 0 && (
                      <p className="flex items-start gap-1.5 text-[#1e1b2e]">
                        <CheckCircle2 size={14} className="mt-0.5 shrink-0 text-[#0ea5b7]" />
                        <span>
                          <strong>Can teach you:</strong>{' '}
                          {match.theyTeachMe.map((s) => s.name).join(', ')}
                        </span>
                      </p>
                    )}
                    {match.iTeachThem.length > 0 && (
                      <p className="flex items-start gap-1.5 text-[#1e1b2e]">
                        <CheckCircle2 size={14} className="mt-0.5 shrink-0 text-[#6d4aff]" />
                        <span>
                          <strong>Wants to learn from you:</strong>{' '}
                          {match.iTeachThem.map((s) => s.name).join(', ')}
                        </span>
                      </p>
                    )}
                    {match.theyTeachMe.length === 0 && match.iTeachThem.length === 0 && (
                      <p className="text-[#5e5873]">
                        <strong>Teaches:</strong>{' '}
                        {match.teachSkills.map((s) => s.name).join(', ') || 'Setting up'}
                      </p>
                    )}
                  </div>
                </div>

                <div className="mt-4 flex items-center justify-between border-t border-[#e6e1f4] pt-3.5">
                  <span className="text-[11px] text-[#7e7794]">
                    {match.student.availability || 'Flexible schedule'}
                  </span>

                  {match.connectionStatus ? (
                    <span className="rounded-lg bg-slate-100 px-3 py-1.5 text-xs font-semibold capitalize text-[#5e5873]">
                      {match.connectionStatus}
                    </span>
                  ) : (
                    <button
                      type="button"
                      onClick={() => setExchangeTarget(match)}
                      className="rounded-xl bg-[#6d4aff] px-3.5 py-1.5 text-xs font-semibold text-white transition hover:bg-[#5835e8]"
                    >
                      Request Exchange
                    </button>
                  )}
                </div>
              </article>
            ))}
          </div>
        )}
      </section>

      {exchangeTarget && (
        <ExchangeRequestModal
          student={exchangeTarget.student}
          defaultRequestedSkill={exchangeTarget.theyTeachMe?.[0]?.name || exchangeTarget.teachSkills?.[0]?.name || ''}
          defaultOfferedSkill={exchangeTarget.iTeachThem?.[0]?.name || ''}
          onClose={() => setExchangeTarget(null)}
          onSuccess={() => {
            setNotice(`Skill exchange request sent to ${exchangeTarget.student.name}.`);
            loadDashboard();
          }}
        />
      )}
    </div>
  );
}
