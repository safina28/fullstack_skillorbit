import { Check, Handshake, Trash2, X } from 'lucide-react';
import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import aanyaAvatar from '../../assets/partner-aanya.png';
import { Spinner } from '../../components/common/Spinner';
import { StudentAvatar } from '../../components/common/StudentAvatar';
import api, { apiErrorMessage } from '../../services/api';

export function ConnectionsPage() {
  const [connections, setConnections] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');

  const loadConnections = useCallback(async () => {
    setIsLoading(true);
    setError('');
    try {
      const response = await api.get('/connections');
      setConnections(response.data?.data?.connections ?? []);
    } catch (err) {
      setError(apiErrorMessage(err));
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    loadConnections();
  }, [loadConnections]);

  const handleRespond = async (id, status) => {
    setError('');
    setNotice('');
    try {
      await api.patch(`/connections/${id}`, { status });
      setNotice(status === 'accepted' ? 'Connection accepted.' : 'Connection declined.');
      await loadConnections();
    } catch (err) {
      setError(apiErrorMessage(err));
    }
  };

  const handleDelete = async (id) => {
    setError('');
    setNotice('');
    try {
      await api.delete(`/connections/${id}`);
      setNotice('Connection removed.');
      await loadConnections();
    } catch (err) {
      setError(apiErrorMessage(err));
    }
  };

  const incoming = connections.filter((c) => c.direction === 'incoming' && c.status === 'pending');
  const outgoing = connections.filter((c) => c.direction === 'outgoing' && c.status === 'pending');
  const accepted = connections.filter((c) => c.status === 'accepted');

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
        <div>
          <p className="text-xs font-bold uppercase tracking-wider text-[#6d4aff]">
            Collaborations
          </p>
          <h1 className="mt-1 text-2xl font-extrabold text-[#1e1b2e] sm:text-3xl">
            Connections &amp; Exchange Requests
          </h1>
          <p className="mt-1.5 text-sm text-[#5e5873]">
            Review incoming skill exchange invitations, track sent requests, and manage active peers.
          </p>
        </div>

        <Link
          to="/community"
          className="inline-flex shrink-0 items-center gap-2 rounded-xl bg-[#6d4aff] px-4 py-2.5 text-xs font-semibold text-white transition hover:bg-[#5835e8]"
        >
          <Handshake size={15} />
          Find More Peers
        </Link>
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

      {isLoading ? (
        <div className="grid min-h-[200px] place-items-center">
          <Spinner />
        </div>
      ) : connections.length === 0 ? (
        <div className="clay-surface rounded-2xl p-12 text-center">
          <div className="mx-auto h-20 w-20 overflow-hidden rounded-full border-2 border-white bg-gradient-to-br from-[#fff0f5] to-[#f4b1cd] shadow-md">
            <img
              src={aanyaAvatar}
              alt="3D student collaboration illustration"
              className="h-[115%] w-[115%] max-w-none -translate-x-[6%] translate-y-[2%] object-cover object-top"
            />
          </div>
          <h2 className="mt-4 text-lg font-bold text-[#1e1b2e]">No connection requests yet</h2>
          <p className="mx-auto mt-1.5 max-w-md text-sm text-[#5e5873]">
            Explore the Community directory or Dashboard matches to send your first skill exchange
            request.
          </p>
          <Link
            to="/community"
            className="mt-5 inline-flex items-center gap-2 rounded-xl bg-[#6d4aff] px-4 py-2.5 text-xs font-semibold text-white hover:bg-[#5835e8]"
          >
            Browse Community
          </Link>
        </div>
      ) : (
        <div className="space-y-6">
          {/* Incoming Pending */}
          <ConnectionSection title={`Incoming Requests (${incoming.length})`} emptyText="No pending incoming requests.">
            {incoming.map((conn) => (
              <ConnectionCard
                key={conn.id}
                peer={conn.requester}
                conn={conn}
                actions={
                  <div className="flex gap-2">
                    <button
                      type="button"
                      onClick={() => handleRespond(conn.id, 'accepted')}
                      className="inline-flex items-center gap-1 rounded-xl bg-[#6d4aff] px-3 py-1.5 text-xs font-semibold text-white hover:bg-[#5835e8]"
                    >
                      <Check size={14} /> Accept
                    </button>
                    <button
                      type="button"
                      onClick={() => handleRespond(conn.id, 'declined')}
                      className="inline-flex items-center gap-1 rounded-xl border border-[#e6e1f4] px-3 py-1.5 text-xs font-semibold text-[#5e5873] hover:bg-rose-50 hover:text-rose-700"
                    >
                      <X size={14} /> Decline
                    </button>
                  </div>
                }
              />
            ))}
          </ConnectionSection>

          {/* Active Collaborations */}
          <ConnectionSection title={`Active Peers (${accepted.length})`} emptyText="No accepted connections yet.">
            {accepted.map((conn) => {
              const peer = conn.direction === 'outgoing' ? conn.recipient : conn.requester;
              return (
                <ConnectionCard
                  key={conn.id}
                  peer={peer}
                  conn={conn}
                  badge="Connected"
                  actions={
                    <button
                      type="button"
                      onClick={() => handleDelete(conn.id)}
                      className="inline-flex items-center gap-1 rounded-xl border border-[#e6e1f4] px-3 py-1.5 text-xs font-semibold text-[#5e5873] hover:bg-rose-50 hover:text-rose-700"
                    >
                      <Trash2 size={13} /> Remove
                    </button>
                  }
                />
              );
            })}
          </ConnectionSection>

          {/* Sent Pending */}
          <ConnectionSection title={`Sent Requests (${outgoing.length})`} emptyText="No pending outgoing requests.">
            {outgoing.map((conn) => (
              <ConnectionCard
                key={conn.id}
                peer={conn.recipient}
                conn={conn}
                badge="Pending"
                actions={
                  <button
                    type="button"
                    onClick={() => handleDelete(conn.id)}
                    className="inline-flex items-center gap-1 rounded-xl border border-[#e6e1f4] px-3 py-1.5 text-xs font-semibold text-[#5e5873] hover:bg-rose-50 hover:text-rose-700"
                  >
                    Withdraw
                  </button>
                }
              />
            ))}
          </ConnectionSection>
        </div>
      )}
    </div>
  );
}

function ConnectionSection({ title, emptyText, children }) {
  const hasChildren = Array.isArray(children) ? children.length > 0 : Boolean(children);
  return (
    <section className="rounded-2xl border border-[#e6e1f4] bg-white p-6 shadow-2xs">
      <h2 className="text-base font-bold text-[#1e1b2e]">{title}</h2>
      {hasChildren ? (
        <div className="mt-4 grid gap-3.5">{children}</div>
      ) : (
        <p className="mt-3 text-xs text-[#7e7794]">{emptyText}</p>
      )}
    </section>
  );
}

function ConnectionCard({ peer, conn, badge, actions }) {
  return (
    <article className="flex flex-col justify-between gap-4 rounded-xl border border-[#e6e1f4] bg-[#f7f6fb]/70 p-4 sm:flex-row sm:items-center">
      <div className="flex items-start gap-3.5">
        <StudentAvatar
          name={peer?.name}
          profileImageUrl={peer?.profileImageUrl}
          avatarPreset={peer?.avatarPreset}
          size="md"
        />
        <div>
          <div className="flex items-center gap-2">
            <h3 className="text-sm font-bold text-[#1e1b2e]">{peer?.name || 'Student'}</h3>
            {badge && (
              <span className="rounded-full bg-violet-100 px-2.5 py-0.5 text-[10px] font-bold text-[#6d4aff]">
                {badge}
              </span>
            )}
          </div>
          <p className="text-xs text-[#5e5873]">
            {peer?.course} · Sem {peer?.semester} · {peer?.college}
          </p>
          {(conn.requestedSkill || conn.offeredSkill) && (
            <p className="mt-1 text-xs text-[#1e1b2e]">
              {conn.requestedSkill && <span>Learn: <strong>{conn.requestedSkill}</strong></span>}
              {conn.requestedSkill && conn.offeredSkill && ' · '}
              {conn.offeredSkill && <span>Offer: <strong>{conn.offeredSkill}</strong></span>}
            </p>
          )}
          <p className="mt-1.5 text-xs text-[#5e5873]">&ldquo;{conn.message}&rdquo;</p>
        </div>
      </div>

      <div className="shrink-0">{actions}</div>
    </article>
  );
}
