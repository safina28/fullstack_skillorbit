import { useState } from 'react';
import { AVATAR_PRESET_OPTIONS, StudentAvatar } from '../../components/common/StudentAvatar';
import { useAuth } from '../../context/AuthContext';
import { apiErrorMessage } from '../../services/api';
import { Field } from '../auth/LoginPage';

export function ProfilePage() {
  const { user, updateProfile } = useAuth();
  const [form, setForm] = useState(() => ({
    name: user.name ?? '',
    college: user.college ?? '',
    course: user.course ?? '',
    semester: String(user.semester ?? 1),
    bio: user.bio ?? '',
    availability: user.availability ?? '',
    profileImageUrl: user.profileImageUrl ?? '',
    avatarPreset: user.avatarPreset ?? 'auto'
  }));
  const [notice, setNotice] = useState('');
  const [error, setError] = useState('');
  const [isSaving, setIsSaving] = useState(false);

  const change = (key) => (value) => setForm((prev) => ({ ...prev, [key]: value }));

  const submit = async (event) => {
    event.preventDefault();
    setNotice('');
    setError('');
    setIsSaving(true);

    try {
      await updateProfile(form);
      setNotice('Profile updated successfully.');
    } catch (err) {
      setError(apiErrorMessage(err));
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <p className="text-xs font-bold uppercase tracking-wider text-[#6d4aff]">Account Profile</p>
        <h1 className="mt-1 text-2xl font-extrabold text-[#1e1b2e] sm:text-3xl">Your Student Profile</h1>
        <p className="mt-1.5 text-sm text-[#5e5873]">
          Customize your avatar, academic details, and the availability shown on your community profile.
        </p>
      </div>

      <form
        onSubmit={submit}
        className="max-w-3xl space-y-6 rounded-2xl border border-[#e6e1f4] bg-white p-6 shadow-2xs sm:p-8"
      >
        {/* Avatar Picker */}
        <div className="flex flex-col gap-5 border-b border-[#e6e1f4] pb-6 sm:flex-row sm:items-center">
          <StudentAvatar
            name={form.name || user.name}
            profileImageUrl={form.profileImageUrl}
            avatarPreset={form.avatarPreset}
            size="xl"
          />
          <div className="flex-1 space-y-2.5">
            <p className="text-sm font-bold text-[#1e1b2e]">Choose your student avatar</p>
            <div className="flex flex-wrap gap-2">
              {AVATAR_PRESET_OPTIONS.map((option) => {
                const selected = form.avatarPreset === option.id && !form.profileImageUrl;
                return (
                  <button
                    key={option.id}
                    type="button"
                    onClick={() =>
                      setForm((prev) => ({
                        ...prev,
                        avatarPreset: option.id,
                        profileImageUrl: ''
                      }))
                    }
                    className={`inline-flex items-center gap-2 rounded-xl border px-2.5 py-1.5 text-xs font-semibold transition ${
                      selected
                        ? 'border-[#6d4aff] bg-violet-50 text-[#6d4aff]'
                        : 'border-[#e6e1f4] bg-[#f7f6fb] text-[#5e5873] hover:border-[#6d4aff]/40'
                    }`}
                  >
                    <StudentAvatar name={form.name} avatarPreset={option.id} size="xs" />
                    {option.label}
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Full name" value={form.name} onChange={change('name')} />
          <Field label="College" value={form.college} onChange={change('college')} />
          <Field label="Course" value={form.course} onChange={change('course')} />
          <Field
            label="Semester"
            type="number"
            min="1"
            max="12"
            value={form.semester}
            onChange={change('semester')}
          />
        </div>

        <label className="auth-field">
          <span>Short bio</span>
          <textarea
            rows={3}
            value={form.bio}
            maxLength={500}
            onChange={(event) => change('bio')(event.target.value)}
            placeholder="Share your learning focus, projects you are building, or topics you enjoy collaborating on..."
            className="min-h-24 w-full rounded-xl border border-[#d9d3eb] px-3.5 py-2.5 text-sm outline-none focus:border-[#6d4aff]"
          />
        </label>

        <div className="grid gap-4 sm:grid-cols-2">
          <Field
            label="Weekly availability"
            value={form.availability}
            onChange={change('availability')}
            required={false}
          />
          <Field
            label="Custom photo URL (optional)"
            type="url"
            value={form.profileImageUrl}
            onChange={change('profileImageUrl')}
            required={false}
          />
        </div>

        {error && (
          <p role="alert" className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">
            {error}
          </p>
        )}
        {notice && (
          <p className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-800">
            {notice}
          </p>
        )}

        <button
          type="submit"
          disabled={isSaving}
          className="rounded-xl bg-[#6d4aff] px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-[#5835e8] disabled:opacity-60"
        >
          {isSaving ? 'Saving changes…' : 'Save changes'}
        </button>
      </form>
    </div>
  );
}
