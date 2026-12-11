import { ArrowLeft, CalendarPlus } from 'lucide-react';
import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { Spinner } from '../../components/common/Spinner';
import api, { apiErrorMessage } from '../../services/api';

const localInputValue = (date) => {
  const local = new Date(date.getTime() - date.getTimezoneOffset() * 60000);
  return local.toISOString().slice(0, 16);
};

export function ScheduleSessionPage() {
  const { exchangeId } = useParams();
  const navigate = useNavigate();
  const [exchange, setExchange] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState('');
  const [form, setForm] = useState({
    title: '',
    skill: '',
    description: '',
    startsAt: '',
    durationMinutes: 60,
    meetingPlatform: 'google_meet',
    meetingUrl: ''
  });

  useEffect(() => {
    let active = true;
    api.get(`/exchanges/${exchangeId}`)
      .then((response) => {
        if (active) setExchange(response.data?.data?.exchange ?? null);
      })
      .catch((requestError) => {
        if (active) setError(apiErrorMessage(requestError));
      })
      .finally(() => {
        if (active) setIsLoading(false);
      });
    return () => { active = false; };
  }, [exchangeId]);

  const update = (field) => (event) => {
    setForm((current) => ({ ...current, [field]: event.target.value }));
  };

  const submit = async (event) => {
    event.preventDefault();
    setError('');
    if (!form.startsAt || new Date(form.startsAt) <= new Date()) {
      setError('Choose a future date and time.');
      return;
    }

    setIsSaving(true);
    try {
      const response = await api.post(`/exchanges/${exchangeId}/sessions`, {
        ...form,
        startsAt: new Date(form.startsAt).toISOString(),
        durationMinutes: Number(form.durationMinutes)
      });
      const sessionId = response.data?.data?.session?.id;
      navigate(`/exchanges/${exchangeId}/sessions/${sessionId}`);
    } catch (requestError) {
      setError(apiErrorMessage(requestError));
    } finally {
      setIsSaving(false);
    }
  };

  if (isLoading) return <div className="grid min-h-64 place-items-center"><Spinner /></div>;

  return (
    <div className="mx-auto max-w-3xl space-y-5">
      <Link to={`/exchanges/${exchangeId}`} className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#6d4aff] hover:text-[#5835e8]">
        <ArrowLeft size={14} /> Exchange workspace
      </Link>
      <header>
        <p className="text-xs font-bold uppercase tracking-wider text-[#6d4aff]">Learn together online</p>
        <h1 className="mt-1 text-2xl font-extrabold sm:text-3xl">Schedule a class</h1>
        <p className="mt-2 text-sm leading-6 text-[#5e5873]">Choose a time and share a meeting link you already created.</p>
      </header>

      {error && <p role="alert" className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">{error}</p>}
      {exchange?.status !== 'active' ? (
        <p role="alert" className="rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-800">
          This exchange is archived and cannot schedule new sessions.
        </p>
      ) : (
        <form onSubmit={submit} className="space-y-5 rounded-2xl border border-[#e6e1f4] bg-white p-5 shadow-sm sm:p-7">
          <div className="grid gap-4 sm:grid-cols-2">
            <label className="space-y-1.5 text-sm font-semibold">
              Session title
              <input required minLength={3} maxLength={120} value={form.title} onChange={update('title')} placeholder="e.g. React state and props" className="w-full rounded-xl border border-[#e6e1f4] px-3 py-2.5 text-sm font-normal outline-none transition focus:border-[#6d4aff] focus:ring-2 focus:ring-violet-100" />
            </label>
            <label className="space-y-1.5 text-sm font-semibold">
              Skill being taught
              <input required minLength={2} maxLength={80} value={form.skill} onChange={update('skill')} placeholder="e.g. React" className="w-full rounded-xl border border-[#e6e1f4] px-3 py-2.5 text-sm font-normal outline-none transition focus:border-[#6d4aff] focus:ring-2 focus:ring-violet-100" />
            </label>
          </div>
          <label className="block space-y-1.5 text-sm font-semibold">
            Description <span className="font-normal text-[#7e7794]">(optional)</span>
            <textarea rows={3} maxLength={1000} value={form.description} onChange={update('description')} placeholder="What will you cover?" className="w-full resize-y rounded-xl border border-[#e6e1f4] px-3 py-2.5 text-sm font-normal outline-none transition focus:border-[#6d4aff] focus:ring-2 focus:ring-violet-100" />
          </label>
          <div className="grid gap-4 sm:grid-cols-2">
            <label className="space-y-1.5 text-sm font-semibold">
              Date and time
              <input required type="datetime-local" min={localInputValue(new Date(Date.now() + 60_000))} value={form.startsAt} onChange={update('startsAt')} className="w-full rounded-xl border border-[#e6e1f4] px-3 py-2.5 text-sm font-normal outline-none focus:border-[#6d4aff]" />
              <span className="block text-xs font-normal text-[#7e7794]">Shown in your local timezone.</span>
            </label>
            <label className="space-y-1.5 text-sm font-semibold">
              Duration
              <select value={form.durationMinutes} onChange={update('durationMinutes')} className="w-full rounded-xl border border-[#e6e1f4] bg-white px-3 py-2.5 text-sm font-normal outline-none focus:border-[#6d4aff]">
                {[15, 30, 45, 60, 90, 120, 180, 240].map((minutes) => <option key={minutes} value={minutes}>{minutes} minutes</option>)}
              </select>
            </label>
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <label className="space-y-1.5 text-sm font-semibold">
              Meeting platform
              <select value={form.meetingPlatform} onChange={update('meetingPlatform')} className="w-full rounded-xl border border-[#e6e1f4] bg-white px-3 py-2.5 text-sm font-normal outline-none focus:border-[#6d4aff]">
                <option value="google_meet">Google Meet</option>
                <option value="zoom">Zoom</option>
                <option value="microsoft_teams">Microsoft Teams</option>
                <option value="other">Other HTTPS meeting link</option>
              </select>
            </label>
            <label className="space-y-1.5 text-sm font-semibold">
              Existing meeting URL
              <input required type="url" value={form.meetingUrl} onChange={update('meetingUrl')} placeholder="https://..." className="w-full rounded-xl border border-[#e6e1f4] px-3 py-2.5 text-sm font-normal outline-none focus:border-[#6d4aff]" />
            </label>
          </div>
          <p className="rounded-xl bg-[#f7f6fb] px-3.5 py-3 text-xs leading-5 text-[#5e5873]">
            SkillOrbit stores the link you provide. It does not create an online meeting room.
          </p>
          <button type="submit" disabled={isSaving || exchange?.status !== 'active'} className="inline-flex items-center gap-2 rounded-xl bg-[#6d4aff] px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-[#5835e8] disabled:cursor-not-allowed disabled:opacity-60">
            <CalendarPlus size={16} /> {isSaving ? 'Scheduling…' : 'Schedule session'}
          </button>
        </form>
      )}
    </div>
  );
}
