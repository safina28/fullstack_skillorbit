import { ArrowRight, CalendarDays, MessageCircle, Plus, Sparkles } from 'lucide-react';
import { useCallback, useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { Spinner } from '../../components/common/Spinner';
import api, { apiErrorMessage } from '../../services/api';
import { ExchangeNav } from './ExchangeNav';

export function ExchangeWorkspacePage() {
  const { exchangeId } = useParams();
  const [exchange, setExchange] = useState(null);
  const [sessions, setSessions] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');

  const loadWorkspace = useCallback(async () => {
    setIsLoading(true);
    setError('');
    try {
      const [exchangeResponse, sessionsResponse] = await Promise.all([
        api.get(`/exchanges/${exchangeId}`),
        api.get(`/exchanges/${exchangeId}/sessions`)
      ]);
      setExchange(exchangeResponse.data?.data?.exchange ?? null);
      setSessions(sessionsResponse.data?.data?.sessions ?? []);
    } catch (requestError) {
      setError(apiErrorMessage(requestError));
    } finally {
      setIsLoading(false);
    }
  }, [exchangeId]);

  useEffect(() => {
    loadWorkspace();
  }, [loadWorkspace]);

  if (isLoading) return <div className="grid min-h-64 place-items-center"><Spinner /></div>;
  if (error || !exchange) {
    return (
      <div role="alert" className="rounded-xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-700">
        {error || 'Exchange workspace not found.'}
        <button type="button" onClick={loadWorkspace} className="ml-3 font-semibold underline">Retry</button>
      </div>
    );
  }

  const upcomingSessions = sessions.filter(
    (session) =>
      ['scheduled', 'rescheduled'].includes(session.status) &&
      new Date(session.startsAt).getTime() + session.durationMinutes * 60 * 1000 > Date.now()
  );

  return (
    <div className="space-y-6">
      <header className="space-y-4">
        <Link to="/exchanges" className="text-xs font-semibold text-[#6d4aff] hover:text-[#5835e8]">← My Exchanges</Link>
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <p className="text-xs font-bold uppercase tracking-wider text-[#6d4aff]">Exchange workspace</p>
            <h1 className="mt-1 text-2xl font-extrabold text-[#1e1b2e] sm:text-3xl">
              {exchange.requester?.name} &amp; {exchange.recipient?.name}
            </h1>
            <p className="mt-2 text-sm text-[#5e5873]">A private place to learn from each other.</p>
          </div>
          <span className={`w-fit rounded-full px-3 py-1.5 text-xs font-bold ${exchange.status === 'active' ? 'bg-emerald-50 text-emerald-700' : 'bg-slate-100 text-slate-600'}`}>
            {exchange.status === 'active' ? 'Active exchange' : 'Archived history'}
          </span>
        </div>
        <ExchangeNav exchangeId={exchangeId} />
      </header>

      <section className="grid gap-3 sm:grid-cols-2">
        <div className="rounded-2xl border border-[#e6e1f4] bg-white p-5">
          <p className="text-xs font-bold uppercase tracking-wide text-[#7e7794]">Skill offered</p>
          <h2 className="mt-2 text-lg font-bold">{exchange.skills?.offeredByRequester || 'Skill to be agreed'}</h2>
          <p className="mt-1 text-sm text-[#5e5873]">{exchange.requester?.name} shares this skill.</p>
        </div>
        <div className="rounded-2xl border border-[#e6e1f4] bg-white p-5">
          <p className="text-xs font-bold uppercase tracking-wide text-[#7e7794]">Skill requested</p>
          <h2 className="mt-2 text-lg font-bold">{exchange.skills?.requestedByRequester || 'Skill to be agreed'}</h2>
          <p className="mt-1 text-sm text-[#5e5873]">{exchange.recipient?.name} shares this skill.</p>
        </div>
      </section>

      <section className="rounded-2xl border border-[#e6e1f4] bg-white p-5 sm:p-6">
        <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
          <div>
            <div className="flex items-center gap-2">
              <CalendarDays size={18} className="text-[#6d4aff]" />
              <h2 className="font-bold">Upcoming online classes</h2>
            </div>
            <p className="mt-1 text-sm text-[#5e5873]">Your next steps, scheduled by either partner.</p>
          </div>
          {exchange.status === 'active' && (
            <Link to={`/exchanges/${exchangeId}/sessions/new`} className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#6d4aff] px-3.5 py-2.5 text-sm font-semibold text-white hover:bg-[#5835e8]">
              <Plus size={16} /> Schedule a class
            </Link>
          )}
        </div>
        {upcomingSessions.length === 0 ? (
          <p className="mt-5 rounded-xl bg-[#f7f6fb] px-4 py-5 text-sm text-[#5e5873]">
            No upcoming classes yet. Schedule an online session when you are ready to learn together.
          </p>
        ) : (
          <div className="mt-4 divide-y divide-[#eeeaf6]">
            {upcomingSessions.slice(0, 4).map((session) => (
              <Link key={session.id} to={`/exchanges/${exchangeId}/sessions/${session.id}`} className="flex flex-col justify-between gap-2 py-3 first:pt-0 last:pb-0 sm:flex-row sm:items-center">
                <span>
                  <strong className="block text-sm">{session.title}</strong>
                  <span className="mt-0.5 block text-xs text-[#5e5873]">
                    {session.skill} · {new Date(session.startsAt).toLocaleString()} · {session.durationMinutes} min
                  </span>
                </span>
                <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#6d4aff]">
                  Session details <ArrowRight size={14} />
                </span>
              </Link>
            ))}
          </div>
        )}
      </section>

      <section className="grid gap-3 sm:grid-cols-2">
        <Link to={`/exchanges/${exchangeId}/messages`} className="group rounded-2xl border border-[#e6e1f4] bg-white p-5 transition hover:border-violet-200 hover:shadow-sm">
          <MessageCircle size={19} className="text-[#6d4aff]" />
          <h2 className="mt-3 font-bold">Private messages</h2>
          <p className="mt-1 text-sm text-[#5e5873]">Share a question, resource, or meeting link.</p>
          <span className="mt-3 inline-flex items-center gap-1 text-xs font-semibold text-[#6d4aff]">Open messages <ArrowRight size={14} className="transition group-hover:translate-x-1" /></span>
        </Link>
        <Link to={`/exchanges/${exchangeId}/progress`} className="group rounded-2xl border border-[#e6e1f4] bg-white p-5 transition hover:border-violet-200 hover:shadow-sm">
          <Sparkles size={19} className="text-[#0ea5b7]" />
          <h2 className="mt-3 font-bold">Learning progress</h2>
          <p className="mt-1 text-sm text-[#5e5873]">Keep track of what each partner is teaching and learning.</p>
          <span className="mt-3 inline-flex items-center gap-1 text-xs font-semibold text-[#6d4aff]">View progress <ArrowRight size={14} className="transition group-hover:translate-x-1" /></span>
        </Link>
      </section>
    </div>
  );
}
