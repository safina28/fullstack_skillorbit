import { BookOpen, Plus, Sparkles, Trash2 } from 'lucide-react';
import { useCallback, useEffect, useState } from 'react';
import { Spinner } from '../../components/common/Spinner';
import { SKILL_CATEGORIES } from '../../data/skillTaxonomy';
import api, { apiErrorMessage } from '../../services/api';

const PROFICIENCY_OPTIONS = ['beginner', 'intermediate', 'advanced'];

export function SkillDnaPage() {
  const [catalog, setCatalog] = useState([]);
  const [teachSkills, setTeachSkills] = useState([]);
  const [learnSkills, setLearnSkills] = useState([]);
  const [isLoading, setIsLoading] = useState(true);

  const [mode, setMode] = useState('catalog'); // 'catalog' | 'custom'
  const [form, setForm] = useState({
    skillId: '',
    name: '',
    category: SKILL_CATEGORIES[1],
    type: 'teach',
    proficiency: 'intermediate',
    notes: ''
  });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');

  const loadData = useCallback(async () => {
    setIsLoading(true);
    setError('');
    try {
      const [catalogRes, myRes] = await Promise.all([api.get('/skills'), api.get('/skills/me')]);
      const skillsList = catalogRes.data?.data?.skills ?? [];
      setCatalog(skillsList);
      setTeachSkills(myRes.data?.data?.teachSkills ?? []);
      setLearnSkills(myRes.data?.data?.learnSkills ?? []);
      if (skillsList.length > 0) {
        setForm((prev) => ({ ...prev, skillId: prev.skillId || skillsList[0].id }));
      }
    } catch (err) {
      setError(apiErrorMessage(err));
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const handleAdd = async (event) => {
    event.preventDefault();
    setError('');
    setNotice('');
    setIsSubmitting(true);

    try {
      const payload =
        mode === 'catalog'
          ? {
              skillId: form.skillId,
              type: form.type,
              proficiency: form.proficiency,
              notes: form.notes
            }
          : {
              name: form.name,
              category: form.category,
              type: form.type,
              proficiency: form.proficiency,
              notes: form.notes
            };

      await api.post('/skills/me', payload);
      setNotice('Skill added to your Skill DNA.');
      setForm((prev) => ({ ...prev, name: '', notes: '' }));
      await loadData();
    } catch (err) {
      setError(apiErrorMessage(err));
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleProficiencyChange = async (id, proficiency) => {
    setError('');
    try {
      await api.patch(`/skills/me/${id}`, { proficiency });
      setNotice('Proficiency updated.');
      await loadData();
    } catch (err) {
      setError(apiErrorMessage(err));
    }
  };

  const handleRemove = async (id) => {
    setError('');
    try {
      await api.delete(`/skills/me/${id}`);
      setNotice('Skill removed from your Skill DNA.');
      await loadData();
    } catch (err) {
      setError(apiErrorMessage(err));
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <p className="text-xs font-bold uppercase tracking-wider text-[#6d4aff]">Skill DNA</p>
        <h1 className="mt-1 text-2xl font-extrabold text-[#1e1b2e] sm:text-3xl">
          Manage what you teach &amp; want to learn
        </h1>
        <p className="mt-1.5 text-sm text-[#5e5873]">
          Your Skill DNA powers skill-based peer recommendations on your Dashboard and makes your profile
          discoverable in Explore Skills and Community.
        </p>
      </div>

      {/* Add Skill Form */}
      <form
        onSubmit={handleAdd}
        className="space-y-4 rounded-2xl border border-[#e6e1f4] bg-white p-6 shadow-2xs"
      >
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="text-base font-bold text-[#1e1b2e]">Add a skill to your orbit</h2>
          <div className="inline-flex rounded-xl border border-[#e6e1f4] bg-[#f7f6fb] p-1 text-xs font-semibold">
            <button
              type="button"
              onClick={() => setMode('catalog')}
              className={`rounded-lg px-3 py-1.5 transition ${
                mode === 'catalog' ? 'bg-white text-[#6d4aff] shadow-2xs' : 'text-[#5e5873]'
              }`}
            >
              Choose from catalog
            </button>
            <button
              type="button"
              onClick={() => setMode('custom')}
              className={`rounded-lg px-3 py-1.5 transition ${
                mode === 'custom' ? 'bg-white text-[#6d4aff] shadow-2xs' : 'text-[#5e5873]'
              }`}
            >
              Add custom skill
            </button>
          </div>
        </div>

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {mode === 'catalog' ? (
            <label className="grid gap-1.5 text-sm sm:col-span-2">
              <span className="font-semibold text-[#1e1b2e]">Skill</span>
              <select
                value={form.skillId}
                onChange={(e) => setForm((prev) => ({ ...prev, skillId: e.target.value }))}
                className="rounded-xl border border-[#d9d3eb] bg-white px-3 py-2.5 text-sm outline-none focus:border-[#6d4aff]"
              >
                {catalog.map((skill) => (
                  <option key={skill.id} value={skill.id}>
                    {skill.name} ({skill.category})
                  </option>
                ))}
              </select>
            </label>
          ) : (
            <>
              <label className="grid gap-1.5 text-sm">
                <span className="font-semibold text-[#1e1b2e]">Skill name</span>
                <input
                  type="text"
                  required
                  minLength={2}
                  maxLength={80}
                  value={form.name}
                  onChange={(e) => setForm((prev) => ({ ...prev, name: e.target.value }))}
                  placeholder="e.g. TypeScript"
                  className="rounded-xl border border-[#d9d3eb] px-3 py-2.5 text-sm outline-none focus:border-[#6d4aff]"
                />
              </label>
              <label className="grid gap-1.5 text-sm">
                <span className="font-semibold text-[#1e1b2e]">Category</span>
                <select
                  value={form.category}
                  onChange={(e) => setForm((prev) => ({ ...prev, category: e.target.value }))}
                  className="rounded-xl border border-[#d9d3eb] bg-white px-3 py-2.5 text-sm outline-none focus:border-[#6d4aff]"
                >
                  {SKILL_CATEGORIES.filter((c) => c !== 'All').map((cat) => (
                    <option key={cat} value={cat}>
                      {cat}
                    </option>
                  ))}
                </select>
              </label>
            </>
          )}

          <label className="grid gap-1.5 text-sm">
            <span className="font-semibold text-[#1e1b2e]">Track</span>
            <select
              value={form.type}
              onChange={(e) => setForm((prev) => ({ ...prev, type: e.target.value }))}
              className="rounded-xl border border-[#d9d3eb] bg-white px-3 py-2.5 text-sm outline-none focus:border-[#6d4aff]"
            >
              <option value="teach">I can teach this</option>
              <option value="learn">I want to learn this</option>
            </select>
          </label>

          <label className="grid gap-1.5 text-sm">
            <span className="font-semibold text-[#1e1b2e]">Current level</span>
            <select
              value={form.proficiency}
              onChange={(e) => setForm((prev) => ({ ...prev, proficiency: e.target.value }))}
              className="rounded-xl border border-[#d9d3eb] bg-white px-3 py-2.5 text-sm capitalize outline-none focus:border-[#6d4aff]"
            >
              {PROFICIENCY_OPTIONS.map((lvl) => (
                <option key={lvl} value={lvl}>
                  {lvl}
                </option>
              ))}
            </select>
          </label>
        </div>

        <label className="grid gap-1.5 text-sm">
          <span className="font-semibold text-[#1e1b2e]">Context or project note (optional)</span>
          <input
            type="text"
            maxLength={240}
            value={form.notes}
            onChange={(e) => setForm((prev) => ({ ...prev, notes: e.target.value }))}
            placeholder="e.g. Built two MERN apps with JWT auth; happy to review code or pair."
            className="rounded-xl border border-[#d9d3eb] px-3 py-2.5 text-sm outline-none focus:border-[#6d4aff]"
          />
        </label>

        {error && (
          <p role="alert" className="rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-sm text-rose-700">
            {error}
          </p>
        )}
        {notice && (
          <p className="rounded-xl border border-emerald-200 bg-emerald-50 px-3.5 py-2.5 text-sm text-emerald-800">
            {notice}
          </p>
        )}

        <button
          type="submit"
          disabled={isSubmitting}
          className="inline-flex items-center gap-2 rounded-xl bg-[#6d4aff] px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-[#5835e8] disabled:opacity-60"
        >
          <Plus size={16} />
          {isSubmitting ? 'Saving…' : 'Add to Skill DNA'}
        </button>
      </form>

      {/* Lists */}
      {isLoading ? (
        <div className="grid min-h-[160px] place-items-center">
          <Spinner />
        </div>
      ) : (
        <div className="grid gap-6 lg:grid-cols-2">
          <SkillColumn
            title="Skills I Can Teach"
            subtitle="Topics you can mentor or collaborate on"
            icon={Sparkles}
            accent="violet"
            items={teachSkills}
            onChangeProficiency={handleProficiencyChange}
            onRemove={handleRemove}
          />
          <SkillColumn
            title="Skills I Want to Learn"
            subtitle="Areas where you are seeking peers or practice"
            icon={BookOpen}
            accent="cyan"
            items={learnSkills}
            onChangeProficiency={handleProficiencyChange}
            onRemove={handleRemove}
          />
        </div>
      )}
    </div>
  );
}

function SkillColumn({
  title,
  subtitle,
  icon: Icon,
  accent,
  items,
  onChangeProficiency,
  onRemove
}) {
  const badgeStyle =
    accent === 'violet' ? 'bg-violet-50 text-[#6d4aff]' : 'bg-cyan-50 text-[#0ea5b7]';

  return (
    <section className="rounded-2xl border border-[#e6e1f4] bg-white p-6 shadow-2xs">
      <div className="flex items-center gap-3 border-b border-[#e6e1f4] pb-4">
        <span className={`grid h-10 w-10 place-items-center rounded-xl ${badgeStyle}`}>
          <Icon size={18} />
        </span>
        <div>
          <h2 className="text-base font-bold text-[#1e1b2e]">
            {title} ({items.length})
          </h2>
          <p className="text-xs text-[#5e5873]">{subtitle}</p>
        </div>
      </div>

      {items.length === 0 ? (
        <p className="mt-5 rounded-xl border border-dashed border-[#d9d3eb] bg-[#f7f6fb] p-6 text-center text-xs text-[#5e5873]">
          No skills added in this track yet. Use the form above to add one.
        </p>
      ) : (
        <ul className="mt-4 space-y-3">
          {items.map((item) => (
            <li
              key={item.id}
              className="rounded-xl border border-[#e6e1f4] bg-[#f7f6fb]/70 p-4"
            >
              <div className="flex items-start justify-between gap-3">
                <div>
                  <p className="text-sm font-bold text-[#1e1b2e]">{item.skill?.name}</p>
                  <p className="text-[11px] font-medium text-[#7e7794]">{item.skill?.category}</p>
                </div>
                <button
                  type="button"
                  onClick={() => onRemove(item.id)}
                  aria-label={`Remove ${item.skill?.name}`}
                  className="rounded-lg p-1.5 text-[#7e7794] transition hover:bg-rose-50 hover:text-rose-600"
                >
                  <Trash2 size={15} />
                </button>
              </div>

              {item.notes && <p className="mt-2 text-xs text-[#5e5873]">{item.notes}</p>}

              <div className="mt-3 flex items-center justify-between gap-2">
                <span className="text-[11px] font-semibold text-[#5e5873]">Level:</span>
                <select
                  aria-label={`Proficiency for ${item.skill?.name}`}
                  value={item.proficiency}
                  onChange={(e) => onChangeProficiency(item.id, e.target.value)}
                  className="rounded-lg border border-[#d9d3eb] bg-white px-2.5 py-1 text-xs font-semibold capitalize text-[#1e1b2e] outline-none focus:border-[#6d4aff]"
                >
                  {PROFICIENCY_OPTIONS.map((lvl) => (
                    <option key={lvl} value={lvl}>
                      {lvl}
                    </option>
                  ))}
                </select>
              </div>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
