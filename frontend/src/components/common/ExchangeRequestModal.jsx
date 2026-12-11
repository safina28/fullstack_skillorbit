import { Send, X } from 'lucide-react';
import { useState } from 'react';
import api, { apiErrorMessage } from '../../services/api';
import { StudentAvatar } from './StudentAvatar';

export function ExchangeRequestModal({
  student,
  defaultRequestedSkill = '',
  defaultOfferedSkill = '',
  onClose,
  onSuccess
}) {
  const [offeredSkill, setOfferedSkill] = useState(defaultOfferedSkill);
  const [requestedSkill, setRequestedSkill] = useState(
    defaultRequestedSkill || student?.teachSkills?.[0]?.name || ''
  );
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  if (!student) return null;

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError('');
    setIsSubmitting(true);
    try {
      await api.post('/connections', {
        recipientId: student.id,
        offeredSkill: offeredSkill.trim(),
        requestedSkill: requestedSkill.trim(),
        message: message.trim()
      });
      onSuccess?.(student.id);
      onClose();
    } catch (err) {
      setError(apiErrorMessage(err));
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#1e1b2e]/50 p-4 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-labelledby="exchange-modal-title"
    >
      <div className="w-full max-w-lg rounded-2xl border border-[#e6e1f4] bg-white p-6 shadow-2xl">
        <div className="flex items-start justify-between gap-4">
          <div className="flex items-center gap-3">
            <StudentAvatar
              name={student.name}
              profileImageUrl={student.profileImageUrl}
              avatarPreset={student.avatarPreset}
              size="md"
            />
            <div>
              <p className="text-xs font-bold uppercase tracking-wider text-[#6d4aff]">
                Skill Exchange Request
              </p>
              <h2 id="exchange-modal-title" className="text-lg font-bold text-[#1e1b2e]">
                Connect with {student.name}
              </h2>
              <p className="text-xs text-[#5e5873]">
                {student.course} · Semester {student.semester} · {student.college}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="rounded-lg p-1.5 text-[#5e5873] transition hover:bg-slate-100 hover:text-[#1e1b2e]"
          >
            <X size={18} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="mt-5 space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <label className="grid gap-1.5 text-sm">
              <span className="font-semibold text-[#1e1b2e]">Skill you want to learn</span>
              <input
                type="text"
                value={requestedSkill}
                onChange={(e) => setRequestedSkill(e.target.value)}
                placeholder="e.g. React & Modern Frontend"
                maxLength={80}
                className="rounded-xl border border-[#d9d3eb] px-3 py-2.5 text-sm outline-none focus:border-[#6d4aff] focus:ring-4 focus:ring-[#6d4aff]/10"
              />
            </label>
            <label className="grid gap-1.5 text-sm">
              <span className="font-semibold text-[#1e1b2e]">Skill you can offer</span>
              <input
                type="text"
                value={offeredSkill}
                onChange={(e) => setOfferedSkill(e.target.value)}
                placeholder="e.g. Python or UI/UX"
                maxLength={80}
                className="rounded-xl border border-[#d9d3eb] px-3 py-2.5 text-sm outline-none focus:border-[#6d4aff] focus:ring-4 focus:ring-[#6d4aff]/10"
              />
            </label>
          </div>

          <label className="grid gap-1.5 text-sm">
            <span className="font-semibold text-[#1e1b2e]">Introduction message</span>
            <textarea
              required
              minLength={5}
              maxLength={500}
              rows={3}
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              placeholder="Introduce yourself, mention your availability, and what you would like to collaborate on..."
              className="rounded-xl border border-[#d9d3eb] px-3 py-2.5 text-sm outline-none focus:border-[#6d4aff] focus:ring-4 focus:ring-[#6d4aff]/10"
            />
          </label>

          {error && (
            <p role="alert" className="rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs text-rose-700">
              {error}
            </p>
          )}

          <div className="flex items-center justify-end gap-2.5 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="rounded-xl border border-[#e6e1f4] px-4 py-2.5 text-sm font-semibold text-[#5e5873] transition hover:bg-slate-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isSubmitting}
              className="inline-flex items-center gap-2 rounded-xl bg-[#6d4aff] px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-[#5835e8] disabled:opacity-60"
            >
              <Send size={15} />
              {isSubmitting ? 'Sending…' : 'Send Request'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
