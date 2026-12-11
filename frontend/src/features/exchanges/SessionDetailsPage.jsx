import { ArrowLeft, CalendarClock, CheckCircle2, ExternalLink, XCircle } from 'lucide-react';
import { useCallback, useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { Spinner } from '../../components/common/Spinner';
import api, { apiErrorMessage } from '../../services/api';

const toLocalInput = (value) => {
  const date = new Date(value);
  return new Date(date.getTime() - date.getTimezoneOffset() * 60000).toISOString().slice(0, 16);
};

export function SessionDetailsPage() {
  const { exchangeId, sessionId } = useParams();
  const [session, setSession] = useState(null);
  const [exchange, setExchange] = useState(null);
  const [rescheduleTime, setRescheduleTime] = useState('');
  const [durationMinutes, setDurationMinutes] = useState(60);
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');

  const loadSession = useCallback(async () => {
    setIsLoading(true);
    setError('');
    try {
      const [sessionResponse, exchangeResponse] = await Promise.all([
        api.get(`/exchanges/${exchangeId}/sessions/${sessionId}`),
        api.get(`/exchanges/${exchangeId}`)
      ]);
      const nextSession = sessionResponse.data?.data?.session ?? null;
      setSession(nextSession);
      setExchange(exchangeResponse.data?.data?.exchange ?? null);
      if (nextSession) {
        setRescheduleTime(toLocalInput(nextSession.startsAt));
        setDurationMinutes(nextSession.durationMinutes);
      }
    } catch (requestError) {
      setError(apiErrorMessage(requestError));
    } finally {
      setIsLoading(false);
    }
  }, [exchangeId, sessionId]);

  useEffect(() => {
    loadSession();
  }, [loadSession]);

  const runAction = async (action, payload = {}, successMessage) => {
    setIsSaving(true);
    setError('');
    setNotice('');
    try {
      await api.patch(`/exchanges/${exchangeId}/sessions/${sessionId}/${action}`, payload);
      setNotice(successMessage);
      await loadSession();
    } catch (requestError) {
      setError(apiErrorMessage(requestError));
    } finally {
      setIsSaving(false);
    }
  };

  const reschedule = (event) => {
    event.preventDefault();
    if (!rescheduleTime || new Date(rescheduleTime) <= new Date()) {
      setError('Choose a future date and time.');
      return;
    }
    runAction(
      'reschedule',
      { startsAt: new Date(rescheduleTime).toISOString(), durationMinutes: Number(durationMinutes) },
      'Session rescheduled.'
    );
  };

  if (isLoading) return <div className="grid min-h-64 place-items-center"><Spinner /></div>;
  if (error && !session) {
    return <p role="alert" className="rounded-xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-700">{error}</p>;
  }
  if (!session) return null;

  const canEdit = exchange?.status === 'active' && ['scheduled', 'rescheduled'].includes(session.status);
  const sessionStarted = new Date(session.startsAt).getTime() <= Date.now();

  return (
    <div className="mx-auto max-w-3xl space-y-5">
      <Link to={`/exchanges/${exchangeId}`} className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#6d4aff] hover:text-[#5835e8]">
        <ArrowLeft size={14} /> Exchange workspace
      </Link>
      <header>
        <p className="text-xs font-bold uppercase tracking-wider text-[#6d4aff]">Online session</p>
        <div className="mt-1 flex flex-wrap items-center gap-3">
          <h1 className="text-2xl font-extrabold sm:text-3xl">{session.title}</h1>
          <span className="rounded-full bg-violet-50 px-3 py-1 text-xs font-semibold capitalize text-[#6d4aff]">{session.status}</span>
        </div>
      </header>

      {error && <p role="alert" className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">{error}</p>}
      {notice && <p role="status" className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-800">{notice}</p>}

      <section className="rounded-2xl border border-[#e6e1f4] bg-white p-5 sm:p-7">
        <div className="grid gap-5 sm:grid-cols-2">
          <div>
            <p className="text-xs font-bold uppercase tracking-wide text-[#7e7794]">Skill</p>
            <p className="mt-1 font-semibold">{session.skill}</p>
          </div>
          <div>
            <p className="text-xs font-bold uppercase tracking-wide text-[#7e7794]">When</p>
            <p className="mt-1 font-semibold">{new Date(session.startsAt).toLocaleString()}</p>
            <p className="mt-1 text-xs text-[#7e7794]">{session.durationMinutes} minutes · your local timezone</p>
          </div>
          {session.description && (
            <div className="sm:col-span-2">
              <p className="text-xs font-bold uppercase tracking-wide text-[#7e7794]">About this class</p>
              <p className="mt-1 whitespace-pre-wrap text-sm leading-6 text-[#5e5873]">{session.description}</p>
            </div>
          )}
          <div>
            <p className="text-xs font-bold uppercase tracking-wide text-[#7e7794]">Platform</p>
            <p className="mt-1 text-sm font-semibold">{session.meetingPlatform.replaceAll('_', ' ')}</p>
          </div>
          <div>
            <p className="text-xs font-bold uppercase tracking-wide text-[#7e7794]">Participants</p>
            <p className="mt-1 text-sm text-[#5e5873]">Teacher and learner from this exchange</p>
          </div>
        </div>
        {canEdit && (
          <a href={session.meetingUrl} target="_blank" rel="noreferrer noopener" className="mt-6 inline-flex items-center gap-2 rounded-xl bg-[#6d4aff] px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-[#5835e8]">
            <ExternalLink size={16} /> Join meeting
          </a>
        )}
        {exchange?.status !== 'active' && <p className="mt-5 text-sm text-[#7e7794]">This exchange is archived. Session history is read-only.</p>}
      </section>

      {canEdit && (
        <div className="grid gap-4 md:grid-cols-2">
          <form onSubmit={reschedule} className="space-y-3 rounded-2xl border border-[#e6e1f4] bg-white p-5">
            <div className="flex items-center gap-2 font-bold"><CalendarClock size={17} className="text-[#6d4aff]" /> Reschedule</div>
            <label className="block text-xs font-semibold">
              New date and time
              <input type="datetime-local" required min={toLocalInput(new Date(Date.now() + 60_000))} value={rescheduleTime} onChange={(event) => setRescheduleTime(event.target.value)} className="mt-1.5 w-full rounded-xl border border-[#e6e1f4] px-3 py-2.5 text-sm font-normal outline-none focus:border-[#6d4aff]" />
            </label>
            <label className="block text-xs font-semibold">
              Duration
              <select value={durationMinutes} onChange={(event) => setDurationMinutes(event.target.value)} className="mt-1.5 w-full rounded-xl border border-[#e6e1f4] bg-white px-3 py-2.5 text-sm font-normal outline-none focus:border-[#6d4aff]">
                {[15, 30, 45, 60, 90, 120, 180, 240].map((minutes) => <option key={minutes} value={minutes}>{minutes} minutes</option>)}
              </select>
            </label>
            <button type="submit" disabled={isSaving} className="rounded-xl border border-[#e6e1f4] px-3.5 py-2 text-xs font-semibold text-[#5e5873] hover:bg-violet-50 disabled:opacity-60">Save new time</button>
          </form>
          <section className="space-y-3 rounded-2xl border border-[#e6e1f4] bg-white p-5">
            <h2 className="font-bold">Update session status</h2>
            <p className="text-sm leading-6 text-[#5e5873]">Cancel if plans change. Mark it complete after the class has finished.</p>
            <div className="flex flex-wrap gap-2">
              <button type="button" disabled={isSaving} onClick={() => {
                if (window.confirm('Cancel this session?')) runAction('cancel', {}, 'Session cancelled.');
              }} className="inline-flex items-center gap-1.5 rounded-xl border border-rose-200 px-3 py-2 text-xs font-semibold text-rose-700 hover:bg-rose-50 disabled:opacity-60">
                <XCircle size={14} /> Cancel
              </button>
              {sessionStarted && (
                <button type="button" disabled={isSaving} onClick={() => runAction('complete', {}, 'Session marked completed.')} className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 px-3 py-2 text-xs font-semibold text-white hover:bg-emerald-700 disabled:opacity-60">
                  <CheckCircle2 size={14} /> Mark completed
                </button>
              )}
            </div>
          </section>
        </div>
      )}
    </div>
  );
}
