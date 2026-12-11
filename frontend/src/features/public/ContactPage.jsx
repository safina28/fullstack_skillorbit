import {
  ArrowRight,
  CheckCircle2,
  CircleHelp,
  Handshake,
  Lightbulb,
  Send,
  Share2
} from 'lucide-react';
import { useState } from 'react';
import studentCollaborating from '../../assets/student-collaborating-3d.jpg';
import { Reveal } from '../../components/common/Reveal';
import { useAuth } from '../../context/AuthContext';
import api, { apiErrorMessage } from '../../services/api';

const CONTACT_OPTIONS = [
  {
    title: 'Skill sharing',
    category: 'Skill Sharing',
    description: 'Offer a hand or learn from a fellow student.',
    icon: Share2
  },
  {
    title: 'Collaboration',
    category: 'Collaboration',
    description: 'Team up on a study goal or project.',
    icon: Handshake
  },
  {
    title: 'Suggestions',
    category: 'Suggestions & Feedback',
    description: 'Share an idea to help SkillOrbit grow.',
    icon: Lightbulb
  },
  {
    title: 'General queries',
    category: 'General Queries',
    description: 'Ask us anything about getting started.',
    icon: CircleHelp
  }
];

const CATEGORIES = [
  'Skill Sharing',
  'Collaboration',
  'Suggestions & Feedback',
  'General Queries',
  'Technical Issues'
];

export function ContactPage() {
  const { user } = useAuth();
  const [form, setForm] = useState({
    name: user?.name ?? '',
    email: user?.email ?? '',
    category: 'General Queries',
    message: ''
  });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [receipt, setReceipt] = useState(null);

  const updateField = (key) => (value) => setForm((prev) => ({ ...prev, [key]: value }));

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError('');
    setReceipt(null);
    setIsSubmitting(true);

    try {
      const response = await api.post('/contact', {
        ...form,
        subject: form.category
      });
      const submittedMessage = response.data?.data;
      if (!submittedMessage?.ticketId) {
        setError('Your message could not be confirmed. Please try again.');
        return;
      }

      setReceipt(submittedMessage);
      setForm((prev) => ({ ...prev, message: '' }));
    } catch (err) {
      setError(apiErrorMessage(err));
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="page-enter">
      <section className="bg-white">
        <div className="mx-auto grid max-w-7xl items-center gap-8 px-5 py-12 sm:px-8 sm:py-16 lg:min-h-[420px] lg:grid-cols-[1fr_0.85fr] lg:gap-16 lg:px-10 lg:py-14">
          <div className="max-w-2xl">
            <p className="hero-stagger-1 text-xs font-bold uppercase tracking-[0.16em] text-[#6d4aff]">
              Contact SkillOrbit
            </p>
            <h1 className="hero-stagger-2 mt-4 text-4xl font-bold leading-[1.08] tracking-[-0.045em] text-[#1e1b2e] sm:text-5xl">
              Let&apos;s connect and grow together.
            </h1>
            <p className="hero-stagger-3 mt-5 max-w-xl text-base leading-7 text-[#5e5873] sm:text-lg">
              Have a question, an idea, or want to collaborate? We&apos;d love to hear from you.
            </p>
            <a
              href="#contact-form"
              className="home-button-primary mt-7 inline-flex min-h-11 items-center gap-2 rounded-xl bg-[#6d4aff] px-5 py-2.5 text-sm font-semibold text-white"
            >
              Send us a message
              <ArrowRight size={16} />
            </a>
          </div>

          <div className="contact-art-wrap hero-art-stage mx-auto w-full max-w-[410px]">
            <img
              src={studentCollaborating}
              alt="Two students sharing ideas as they work together on a laptop"
              width="1024"
              height="1024"
              fetchPriority="high"
              className="w-full"
            />
          </div>
        </div>
      </section>

      <Reveal as="section" className="bg-[#f7f6fb]" aria-labelledby="contact-options-heading">
        <div className="mx-auto max-w-7xl px-5 py-14 sm:px-8 sm:py-16 lg:px-10">
          <div className="max-w-2xl">
            <p className="text-xs font-bold uppercase tracking-[0.15em] text-[#6d4aff]">Ways to connect</p>
            <h2 id="contact-options-heading" className="mt-3 text-2xl font-bold tracking-[-0.035em] text-[#1e1b2e] sm:text-3xl">
              What would you like to talk about?
            </h2>
          </div>
          <div className="mt-7 grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
            {CONTACT_OPTIONS.map(({ title, category, description, icon: Icon }, index) => (
              <Reveal
                key={category}
                delay={index * 70}
                className="min-w-0"
              >
                <a
                  href="#contact-form"
                  onClick={() => updateField('category')(category)}
                  className="contact-option flex min-h-32 items-start gap-3.5 rounded-2xl border border-[#eae6f5] bg-white p-5"
                >
                  <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-[#f2eeff] text-[#6d4aff]">
                    <Icon size={18} />
                  </span>
                  <span>
                    <span className="block text-sm font-bold text-[#1e1b2e]">{title}</span>
                    <span className="mt-1.5 block text-xs leading-5 text-[#6f6982]">{description}</span>
                    <span className="mt-2 inline-flex items-center gap-1 text-xs font-semibold text-[#6d4aff]">
                      Choose this topic <ArrowRight size={12} />
                    </span>
                  </span>
                </a>
              </Reveal>
            ))}
          </div>
        </div>
      </Reveal>

      <Reveal as="section" className="bg-white" aria-labelledby="contact-form-heading">
        <div className="mx-auto max-w-3xl px-5 py-14 sm:px-8 sm:py-16">
          <div className="mb-7 max-w-xl">
            <p className="text-xs font-bold uppercase tracking-[0.15em] text-[#6d4aff]">Send a message</p>
            <h2 id="contact-form-heading" className="mt-3 text-2xl font-bold tracking-[-0.035em] text-[#1e1b2e] sm:text-3xl">
              We&apos;re listening.
            </h2>
            <p className="mt-2 text-sm leading-6 text-[#5e5873]">
              Tell us a little about what you need, and we&apos;ll take it from there.
            </p>
          </div>

          <form
            id="contact-form"
            onSubmit={handleSubmit}
            className="grid gap-5 rounded-2xl border border-[#eae6f5] bg-white p-5 shadow-[0_12px_36px_rgba(30,27,46,0.06)] sm:grid-cols-2 sm:p-8"
          >
            <label className="contact-field grid gap-1.5 text-sm">
              <span className="font-semibold text-[#302b40]">Full name</span>
              <input
                type="text"
                required
                minLength={2}
                maxLength={80}
                value={form.name}
                onChange={(event) => updateField('name')(event.target.value)}
                placeholder="Your name"
                autoComplete="name"
                className="rounded-xl border border-[#ded9ea] px-3.5 py-3 text-sm text-[#1e1b2e] outline-none transition-[border-color,box-shadow] duration-200 focus:border-[#6d4aff] focus:ring-4 focus:ring-[#6d4aff]/10"
              />
            </label>

            <label className="contact-field grid gap-1.5 text-sm">
              <span className="font-semibold text-[#302b40]">Email address</span>
              <input
                type="email"
                required
                maxLength={254}
                value={form.email}
                onChange={(event) => updateField('email')(event.target.value)}
                placeholder="Email you check"
                autoComplete="email"
                className="rounded-xl border border-[#ded9ea] px-3.5 py-3 text-sm text-[#1e1b2e] outline-none transition-[border-color,box-shadow] duration-200 focus:border-[#6d4aff] focus:ring-4 focus:ring-[#6d4aff]/10"
              />
            </label>

            <label className="contact-field grid gap-1.5 text-sm sm:col-span-2">
              <span className="font-semibold text-[#302b40]">Enquiry category</span>
              <select
                required
                value={form.category}
                onChange={(event) => updateField('category')(event.target.value)}
                className="rounded-xl border border-[#ded9ea] bg-white px-3.5 py-3 text-sm text-[#1e1b2e] outline-none transition-[border-color,box-shadow] duration-200 focus:border-[#6d4aff] focus:ring-4 focus:ring-[#6d4aff]/10"
              >
                {CATEGORIES.map((category) => (
                  <option key={category} value={category}>
                    {category}
                  </option>
                ))}
              </select>
            </label>

            <label className="contact-field grid gap-1.5 text-sm sm:col-span-2">
              <span className="font-semibold text-[#302b40]">Message</span>
              <textarea
                required
                minLength={10}
                maxLength={2000}
                rows={5}
                value={form.message}
                onChange={(event) => updateField('message')(event.target.value)}
                placeholder="How can we help?"
                className="resize-y rounded-xl border border-[#ded9ea] px-3.5 py-3 text-sm leading-6 text-[#1e1b2e] outline-none transition-[border-color,box-shadow] duration-200 focus:border-[#6d4aff] focus:ring-4 focus:ring-[#6d4aff]/10"
              />
              <span className="text-xs text-[#8a8499]">Please write at least 10 characters.</span>
            </label>

            {error && (
              <p
                role="alert"
                className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700 sm:col-span-2"
              >
                {error}
              </p>
            )}

            {receipt && (
              <div
                role="status"
                aria-live="polite"
                className="flex items-start gap-3 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-800 sm:col-span-2"
              >
                <CheckCircle2 size={18} className="mt-0.5 shrink-0" />
                <div>
                  <p className="font-semibold">Thanks for reaching out. Your message has been received.</p>
                  <p className="mt-0.5 text-xs text-emerald-700">
                    Reference ID: <span className="font-mono">{receipt.ticketId}</span>
                  </p>
                </div>
              </div>
            )}

            <div className="sm:col-span-2">
              <button
                type="submit"
                disabled={isSubmitting}
                className="contact-submit inline-flex min-h-12 items-center justify-center gap-2 rounded-xl bg-[#6d4aff] px-5 py-3 text-sm font-semibold text-white shadow-sm transition duration-200 hover:-translate-y-0.5 hover:bg-[#5835e8] hover:shadow-md disabled:cursor-not-allowed disabled:opacity-60"
              >
                <Send size={15} />
                {isSubmitting ? 'Sending message…' : 'Send message'}
              </button>
            </div>
          </form>
        </div>
      </Reveal>
    </div>
  );
}
