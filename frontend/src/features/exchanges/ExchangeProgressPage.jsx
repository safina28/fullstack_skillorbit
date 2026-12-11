import { ArrowLeft, Check, CheckCircle2, Pencil, Plus, Save } from 'lucide-react';
import { useCallback, useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { Spinner } from '../../components/common/Spinner';
import { useAuth } from '../../context/AuthContext';
import api, { apiErrorMessage } from '../../services/api';
import { ExchangeNav } from './ExchangeNav';

const emptyTopic = { track: 'learning', skill: '', title: '', notes: '' };

export function ExchangeProgressPage() {
  const { exchangeId } = useParams();
  const { user } = useAuth();
  const [exchange, setExchange] = useState(null);
  const [progress, setProgress] = useState(null);
  const [form, setForm] = useState(emptyTopic);
  const [editingId, setEditingId] = useState('');
  const [draft, setDraft] = useState({ title: '', notes: '' });
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');

  const loadProgress = useCallback(async () => {
    setIsLoading(true);
    setError('');
    try {
      const [exchangeResponse, progressResponse] = await Promise.all([
        api.get(`/exchanges/${exchangeId}`),
        api.get(`/exchanges/${exchangeId}/progress`)
      ]);
      setExchange(exchangeResponse.data?.data?.exchange ?? null);
      setProgress(progressResponse.data?.data ?? null);
    } catch (requestError) {
      setError(apiErrorMessage(requestError));
    } finally {
      setIsLoading(false);
    }
  }, [exchangeId]);

  useEffect(() => {
    loadProgress();
  }, [loadProgress]);

  const addTopic = async (event) => {
    event.preventDefault();
    setError('');
    setNotice('');
    setIsSaving(true);
    try {
      await api.post(`/exchanges/${exchangeId}/progress/topics`, form);
      setForm(emptyTopic);
      setNotice('Progress topic added.');
      await loadProgress();
    } catch (requestError) {
      setError(apiErrorMessage(requestError));
    } finally {
      setIsSaving(false);
    }
  };

  const saveTopic = async (topicId) => {
    setIsSaving(true);
    setError('');
    try {
      await api.patch(`/exchanges/${exchangeId}/progress/topics/${topicId}`, draft);
      setEditingId('');
      setNotice('Progress topic updated.');
      await loadProgress();
    } catch (requestError) {
      setError(apiErrorMessage(requestError));
    } finally {
      setIsSaving(false);
    }
  };

  const completeTopic = async (topicId) => {
    setIsSaving(true);
    setError('');
    try {
      await api.patch(`/exchanges/${exchangeId}/progress/topics/${topicId}/complete`);
      setNotice('Topic marked complete.');
      await loadProgress();
    } catch (requestError) {
      setError(apiErrorMessage(requestError));
    } finally {
      setIsSaving(false);
    }
  };

  if (isLoading) return <div className="grid min-h-64 place-items-center"><Spinner /></div>;
  if (error && !progress) {
    return <p role="alert" className="rounded-xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-700">{error}</p>;
  }
  if (!progress || !exchange) return null;

  const currentUserId = String(user?._id ?? user?.id ?? '');
  const peer = exchange.requester?.id === currentUserId ? exchange.recipient : exchange.requester;

  return (
    <div className="space-y-5">
      <Link to={`/exchanges/${exchangeId}`} className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#6d4aff] hover:text-[#5835e8]">
        <ArrowLeft size={14} /> Exchange workspace
      </Link>
      <header>
        <p className="text-xs font-bold uppercase tracking-wider text-[#6d4aff]">Small steps, real progress</p>
        <h1 className="mt-1 text-2xl font-extrabold sm:text-3xl">Learning progress</h1>
        <p className="mt-2 text-sm text-[#5e5873]">Topics and notes are shared with your exchange partner. Only you can edit your own topics.</p>
      </header>
      <ExchangeNav exchangeId={exchangeId} />

      {error && <p role="alert" className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">{error}</p>}
      {notice && <p role="status" className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-800">{notice}</p>}

      <section className="grid gap-3 sm:grid-cols-2">
        {progress.participants.map((participant) => {
          const isYou = participant.studentId === currentUserId;
          return (
            <article key={participant.studentId} className="rounded-2xl border border-[#e6e1f4] bg-white p-4">
              <h2 className="font-bold">{isYou ? 'Your progress' : `${peer?.name ?? 'Partner'}’s progress`}</h2>
              <div className="mt-3 grid grid-cols-2 gap-3 text-sm">
                <p className="rounded-xl bg-violet-50 p-3">
                  <span className="block text-xs text-[#5e5873]">Teaching</span>
                  <strong className="mt-1 block">{participant.teaching.completed} / {participant.teaching.total} complete</strong>
                </p>
                <p className="rounded-xl bg-teal-50 p-3">
                  <span className="block text-xs text-[#5e5873]">Learning</span>
                  <strong className="mt-1 block">{participant.learning.completed} / {participant.learning.total} complete</strong>
                </p>
              </div>
            </article>
          );
        })}
      </section>

      {exchange.status === 'active' ? (
        <form onSubmit={addTopic} className="space-y-3 rounded-2xl border border-[#e6e1f4] bg-white p-5">
          <div className="flex items-center gap-2 font-bold"><Plus size={17} className="text-[#6d4aff]" /> Add a progress topic</div>
          <div className="grid gap-3 sm:grid-cols-3">
            <label className="text-xs font-semibold">
              Track
              <select value={form.track} onChange={(event) => setForm({ ...form, track: event.target.value })} className="mt-1.5 w-full rounded-xl border border-[#e6e1f4] bg-white px-3 py-2.5 text-sm font-normal">
                <option value="learning">I am learning</option>
                <option value="teaching">I am teaching</option>
              </select>
            </label>
            <label className="text-xs font-semibold">
              Skill
              <input required minLength={2} maxLength={80} value={form.skill} onChange={(event) => setForm({ ...form, skill: event.target.value })} placeholder="e.g. Python" className="mt-1.5 w-full rounded-xl border border-[#e6e1f4] px-3 py-2.5 text-sm font-normal" />
            </label>
            <label className="text-xs font-semibold">
              Topic
              <input required minLength={3} maxLength={120} value={form.title} onChange={(event) => setForm({ ...form, title: event.target.value })} placeholder="e.g. Async functions" className="mt-1.5 w-full rounded-xl border border-[#e6e1f4] px-3 py-2.5 text-sm font-normal" />
            </label>
          </div>
          <label className="block text-xs font-semibold">
            Notes <span className="font-normal text-[#7e7794]">(shared)</span>
            <textarea rows={2} maxLength={1000} value={form.notes} onChange={(event) => setForm({ ...form, notes: event.target.value })} placeholder="What would be useful to remember?" className="mt-1.5 w-full rounded-xl border border-[#e6e1f4] px-3 py-2.5 text-sm font-normal" />
          </label>
          <button type="submit" disabled={isSaving} className="rounded-xl bg-[#6d4aff] px-4 py-2.5 text-sm font-semibold text-white hover:bg-[#5835e8] disabled:opacity-60">
            {isSaving ? 'Adding…' : 'Add topic'}
          </button>
        </form>
      ) : (
        <p className="rounded-xl bg-slate-100 px-4 py-3 text-sm text-slate-600">This exchange is archived. Progress history is read-only.</p>
      )}

      <section className="space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="text-base font-bold">Goals and completed topics</h2>
          <span className="text-xs text-[#7e7794]">{progress.remainingGoals.length} remaining</span>
        </div>
        {progress.topics.length === 0 ? (
          <p className="rounded-2xl border border-dashed border-[#d8d1e8] bg-white px-5 py-8 text-center text-sm text-[#5e5873]">Your progress will appear here as you add topics.</p>
        ) : progress.topics.map((topic) => {
          const isOwner = topic.studentId === currentUserId;
          const ownerName = isOwner ? 'You' : (peer?.name ?? 'Exchange partner');
          const isEditing = editingId === topic.id;
          return (
            <article key={topic.id} className="rounded-2xl border border-[#e6e1f4] bg-white p-4 sm:p-5">
              <div className="flex flex-col justify-between gap-3 sm:flex-row">
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className={`rounded-full px-2.5 py-1 text-[10px] font-bold uppercase ${topic.track === 'teaching' ? 'bg-violet-50 text-violet-700' : 'bg-teal-50 text-teal-700'}`}>
                      {topic.track}
                    </span>
                    <span className="text-xs text-[#7e7794]">{ownerName} · {topic.skill}</span>
                    {topic.status === 'completed' && <span className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-700"><CheckCircle2 size={13} /> Completed</span>}
                  </div>
                  {isEditing ? (
                    <div className="mt-3 space-y-2">
                      <input value={draft.title} onChange={(event) => setDraft({ ...draft, title: event.target.value })} maxLength={120} className="w-full rounded-lg border border-[#e6e1f4] px-3 py-2 text-sm" aria-label="Edit topic title" />
                      <textarea value={draft.notes} onChange={(event) => setDraft({ ...draft, notes: event.target.value })} maxLength={1000} rows={2} className="w-full rounded-lg border border-[#e6e1f4] px-3 py-2 text-sm" aria-label="Edit topic notes" />
                      <div className="flex gap-2">
                        <button type="button" disabled={isSaving} onClick={() => saveTopic(topic.id)} className="inline-flex items-center gap-1 rounded-lg bg-[#6d4aff] px-3 py-1.5 text-xs font-semibold text-white"><Save size={13} /> Save</button>
                        <button type="button" onClick={() => setEditingId('')} className="rounded-lg px-3 py-1.5 text-xs font-semibold text-[#5e5873]">Cancel</button>
                      </div>
                    </div>
                  ) : (
                    <>
                      <h3 className="mt-2 font-bold">{topic.title}</h3>
                      {topic.notes && <p className="mt-1 whitespace-pre-wrap text-sm leading-6 text-[#5e5873]">{topic.notes}</p>}
                    </>
                  )}
                </div>
                {isOwner && topic.status === 'planned' && !isEditing && exchange.status === 'active' && (
                  <div className="flex shrink-0 gap-2 self-start">
                    <button type="button" onClick={() => { setEditingId(topic.id); setDraft({ title: topic.title, notes: topic.notes }); }} className="inline-flex items-center gap-1 rounded-lg border border-[#e6e1f4] px-2.5 py-1.5 text-xs font-semibold text-[#5e5873] hover:bg-violet-50">
                      <Pencil size={12} /> Edit
                    </button>
                    <button type="button" disabled={isSaving} onClick={() => completeTopic(topic.id)} className="inline-flex items-center gap-1 rounded-lg bg-emerald-600 px-2.5 py-1.5 text-xs font-semibold text-white hover:bg-emerald-700 disabled:opacity-60">
                      <Check size={13} /> Done
                    </button>
                  </div>
                )}
              </div>
            </article>
          );
        })}
      </section>

      <section className="rounded-2xl border border-[#e6e1f4] bg-white p-5">
        <h2 className="font-bold">Completed online sessions</h2>
        {progress.completedSessions.length === 0 ? (
          <p className="mt-2 text-sm text-[#5e5873]">Completed classes will appear here.</p>
        ) : (
          <ul className="mt-3 divide-y divide-[#eeeaf6]">
            {progress.completedSessions.map((session) => (
              <li key={session.id} className="flex flex-col justify-between gap-1 py-3 first:pt-0 last:pb-0 sm:flex-row sm:items-center">
                <span className="text-sm font-semibold">{session.title} <span className="font-normal text-[#5e5873]">· {session.skill}</span></span>
                <span className="text-xs text-[#7e7794]">{new Date(session.startsAt).toLocaleString()} · {session.durationMinutes} min</span>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
