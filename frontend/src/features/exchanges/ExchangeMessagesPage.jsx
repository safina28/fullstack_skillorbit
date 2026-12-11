import { ArrowLeft, Link2, Send } from 'lucide-react';
import { useCallback, useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { Spinner } from '../../components/common/Spinner';
import { useAuth } from '../../context/AuthContext';
import api, { apiErrorMessage } from '../../services/api';
import { ExchangeNav } from './ExchangeNav';

export function ExchangeMessagesPage() {
  const { exchangeId } = useParams();
  const { user } = useAuth();
  const [messages, setMessages] = useState([]);
  const [content, setContent] = useState('');
  const [linkLabel, setLinkLabel] = useState('');
  const [linkUrl, setLinkUrl] = useState('');
  const [linkType, setLinkType] = useState('resource');
  const [isLoading, setIsLoading] = useState(true);
  const [isSending, setIsSending] = useState(false);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');

  const loadMessages = useCallback(async (quiet = false) => {
    if (!quiet) setIsLoading(true);
    try {
      const response = await api.get(`/exchanges/${exchangeId}/messages?limit=50`);
      setMessages(response.data?.data?.messages ?? []);
      await api.patch(`/exchanges/${exchangeId}/messages/read`);
      setError('');
    } catch (requestError) {
      setError(apiErrorMessage(requestError));
    } finally {
      if (!quiet) setIsLoading(false);
    }
  }, [exchangeId]);

  useEffect(() => {
    loadMessages();
    const timer = window.setInterval(() => loadMessages(true), 15000);
    return () => window.clearInterval(timer);
  }, [loadMessages]);

  const sendMessage = async (event) => {
    event.preventDefault();
    setError('');
    setNotice('');
    if (linkUrl.trim() && !linkLabel.trim()) {
      setError('Add a short label for the shared link.');
      return;
    }

    setIsSending(true);
    try {
      const links = linkUrl.trim()
        ? [{ label: linkLabel.trim(), url: linkUrl.trim(), type: linkType }]
        : [];
      await api.post(`/exchanges/${exchangeId}/messages`, { content, links });
      setContent('');
      setLinkLabel('');
      setLinkUrl('');
      setNotice('Message sent.');
      await loadMessages(true);
    } catch (requestError) {
      setError(apiErrorMessage(requestError));
    } finally {
      setIsSending(false);
    }
  };

  const userId = String(user?._id ?? user?.id ?? '');

  return (
    <div className="space-y-5">
      <Link to={`/exchanges/${exchangeId}`} className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#6d4aff] hover:text-[#5835e8]">
        <ArrowLeft size={14} /> Workspace
      </Link>
      <div>
        <p className="text-xs font-bold uppercase tracking-wider text-[#6d4aff]">Private workspace</p>
        <h1 className="mt-1 text-2xl font-extrabold">Messages</h1>
        <p className="mt-1 text-sm text-[#5e5873]">Only the two exchange participants can read this conversation.</p>
      </div>
      <ExchangeNav exchangeId={exchangeId} />

      {error && <p role="alert" className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">{error}</p>}
      {notice && <p role="status" className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-800">{notice}</p>}

      <section className="flex min-h-[360px] flex-col rounded-2xl border border-[#e6e1f4] bg-white">
        <div className="flex-1 space-y-3 p-4 sm:p-6" aria-live="polite">
          {isLoading ? (
            <div className="grid min-h-52 place-items-center"><Spinner /></div>
          ) : messages.length === 0 ? (
            <div className="grid min-h-52 place-items-center text-center">
              <div>
                <p className="font-semibold">Start the conversation</p>
                <p className="mt-1 text-sm text-[#5e5873]">Share a learning question, idea, or resource.</p>
              </div>
            </div>
          ) : messages.map((message) => {
            const isOwn = message.senderId === userId;
            return (
              <article key={message.id} className={`max-w-[90%] rounded-2xl px-4 py-3 sm:max-w-[75%] ${isOwn ? 'ml-auto bg-violet-50' : 'bg-[#f7f6fb]'}`}>
                <p className="whitespace-pre-wrap break-words text-sm leading-6 text-[#1e1b2e]">{message.content}</p>
                {message.links?.map((link) => (
                  <a
                    key={`${message.id}-${link.url}`}
                    href={link.url}
                    target="_blank"
                    rel="noreferrer noopener"
                    className="mt-2 flex items-center gap-2 rounded-lg border border-[#e6e1f4] bg-white px-3 py-2 text-xs font-semibold text-[#6d4aff] hover:bg-violet-50"
                  >
                    <Link2 size={14} /> {link.label} · {link.type === 'meeting' ? 'Meeting link' : 'Resource'}
                  </a>
                ))}
                <p className="mt-2 text-[10px] text-[#7e7794]">
                  {new Date(message.createdAt).toLocaleString()}
                  {isOwn && message.readAt ? ' · Read' : ''}
                </p>
              </article>
            );
          })}
        </div>

        <form onSubmit={sendMessage} className="border-t border-[#e6e1f4] p-4 sm:p-5">
          <label htmlFor="message-content" className="sr-only">Your message</label>
          <textarea
            id="message-content"
            value={content}
            onChange={(event) => setContent(event.target.value)}
            rows={3}
            maxLength={4000}
            required
            placeholder="Write a message to your exchange partner..."
            className="w-full resize-y rounded-xl border border-[#e6e1f4] bg-[#fbfaff] px-3.5 py-3 text-sm outline-none transition focus:border-[#6d4aff] focus:ring-2 focus:ring-violet-100"
          />
          <div className="mt-3 grid gap-2 sm:grid-cols-[1fr_1.5fr_150px]">
            <input value={linkLabel} onChange={(event) => setLinkLabel(event.target.value)} maxLength={100} placeholder="Link label (optional)" aria-label="Shared link label" className="rounded-xl border border-[#e6e1f4] px-3 py-2 text-xs outline-none focus:border-[#6d4aff]" />
            <input value={linkUrl} onChange={(event) => setLinkUrl(event.target.value)} type="url" placeholder="https://..." aria-label="Shared HTTPS link" className="rounded-xl border border-[#e6e1f4] px-3 py-2 text-xs outline-none focus:border-[#6d4aff]" />
            <select value={linkType} onChange={(event) => setLinkType(event.target.value)} aria-label="Shared link type" className="rounded-xl border border-[#e6e1f4] bg-white px-3 py-2 text-xs outline-none focus:border-[#6d4aff]">
              <option value="resource">Resource</option>
              <option value="meeting">Meeting link</option>
            </select>
          </div>
          <div className="mt-3 flex justify-end">
            <button type="submit" disabled={isSending} className="inline-flex items-center gap-2 rounded-xl bg-[#6d4aff] px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-[#5835e8] disabled:cursor-not-allowed disabled:opacity-60">
              <Send size={15} /> {isSending ? 'Sending…' : 'Send message'}
            </button>
          </div>
        </form>
      </section>
    </div>
  );
}
