import { ArrowRight, Handshake, RefreshCw } from 'lucide-react';
import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Spinner } from '../../components/common/Spinner';
import { useAuth } from '../../context/AuthContext';
import api, { apiErrorMessage } from '../../services/api';

export function MyExchangesPage() {
  const { user } = useAuth();
  const [exchanges, setExchanges] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');

  const loadExchanges = useCallback(async () => {
    setIsLoading(true);
    setError('');
    try {
      const response = await api.get('/exchanges');
      setExchanges(response.data?.data?.exchanges ?? []);
    } catch (requestError) {
      setError(apiErrorMessage(requestError));
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    loadExchanges();
  }, [loadExchanges]);

  const userId = String(user?._id ?? user?.id ?? '');

  return (
    <div className="space-y-6">
      <header className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <p className="text-xs font-bold uppercase tracking-wider text-[#6d4aff]">Your partnerships</p>
          <h1 className="mt-1 text-2xl font-extrabold text-[#1e1b2e] sm:text-3xl">My Exchanges</h1>
          <p className="mt-2 max-w-xl text-sm leading-6 text-[#5e5873]">
            Accepted connections become private spaces for messages, online classes, and shared progress.
          </p>
        </div>
        <Link
          to="/community"
          className="inline-flex items-center gap-2 self-start rounded-xl bg-[#6d4aff] px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-[#5835e8] sm:self-auto"
        >
          <Handshake size={16} /> Find a peer
        </Link>
      </header>

      {error && (
        <div role="alert" className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">
          <span>{error}</span>
          <button type="button" onClick={loadExchanges} className="font-semibold underline">Try again</button>
        </div>
      )}

      {isLoading ? (
        <div className="grid min-h-56 place-items-center"><Spinner /></div>
      ) : exchanges.length === 0 ? (
        <section className="clay-surface rounded-2xl px-6 py-14 text-center">
          <span className="mx-auto grid h-12 w-12 place-items-center rounded-2xl bg-violet-50 text-[#6d4aff]">
            <Handshake size={22} />
          </span>
          <h2 className="mt-4 text-lg font-bold">Your first exchange starts with a connection</h2>
          <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-[#5e5873]">
            Explore student skills, send an exchange request, and return here after it is accepted.
          </p>
          <Link to="/explore" className="mt-5 inline-flex items-center gap-2 text-sm font-semibold text-[#6d4aff] hover:text-[#5835e8]">
            Explore skills <ArrowRight size={15} />
          </Link>
        </section>
      ) : (
        <section className="space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-bold text-[#1e1b2e]">{exchanges.length} exchange{exchanges.length === 1 ? '' : 's'}</h2>
            <button type="button" onClick={loadExchanges} className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#5e5873] hover:text-[#6d4aff]">
              <RefreshCw size={13} /> Refresh
            </button>
          </div>
          <div className="grid gap-3">
            {exchanges.map((exchange) => {
              const peer = exchange.requester?.id === userId ? exchange.recipient : exchange.requester;
              return (
                <Link
                  key={exchange.id}
                  to={`/exchanges/${exchange.id}`}
                  className="group flex flex-col justify-between gap-4 rounded-2xl border border-[#e6e1f4] bg-white p-5 shadow-sm transition hover:-translate-y-0.5 hover:border-violet-200 hover:shadow-md sm:flex-row sm:items-center"
                >
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <h3 className="font-bold text-[#1e1b2e]">{peer?.name ?? 'Exchange partner'}</h3>
                      <span className={`rounded-full px-2.5 py-1 text-[11px] font-semibold ${exchange.status === 'active' ? 'bg-emerald-50 text-emerald-700' : 'bg-slate-100 text-slate-600'}`}>
                        {exchange.status === 'active' ? 'Active' : 'Archived'}
                      </span>
                    </div>
                    <p className="mt-1 text-sm text-[#5e5873]">{peer?.course}{peer?.college ? ` · ${peer.college}` : ''}</p>
                    <div className="mt-3 flex flex-wrap gap-2 text-xs">
                      {exchange.skills?.offeredByRequester && (
                        <span className="rounded-full bg-violet-50 px-2.5 py-1 text-violet-700">
                          {exchange.requester?.id === userId ? 'You teach' : 'They teach'}: {exchange.skills.offeredByRequester}
                        </span>
                      )}
                      {exchange.skills?.requestedByRequester && (
                        <span className="rounded-full bg-teal-50 px-2.5 py-1 text-teal-700">
                          {exchange.requester?.id === userId ? 'You learn' : 'They learn'}: {exchange.skills.requestedByRequester}
                        </span>
                      )}
                    </div>
                  </div>
                  <span className="inline-flex shrink-0 items-center gap-2 text-sm font-semibold text-[#6d4aff]">
                    Open workspace <ArrowRight size={16} className="transition group-hover:translate-x-1" />
                  </span>
                </Link>
              );
            })}
          </div>
        </section>
      )}
    </div>
  );
}
