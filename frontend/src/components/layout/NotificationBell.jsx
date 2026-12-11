import { Bell, CheckCheck } from 'lucide-react';
import { useCallback, useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api, { apiErrorMessage } from '../../services/api';

export function NotificationBell() {
  const navigate = useNavigate();
  const [notifications, setNotifications] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [isOpen, setIsOpen] = useState(false);
  const [error, setError] = useState('');

  const loadNotifications = useCallback(async () => {
    try {
      const response = await api.get('/notifications?limit=10');
      setNotifications(response.data?.data?.notifications ?? []);
      setUnreadCount(response.data?.data?.unreadCount ?? 0);
      setError('');
    } catch (requestError) {
      setError(apiErrorMessage(requestError));
    }
  }, []);

  useEffect(() => {
    loadNotifications();
    const timer = window.setInterval(loadNotifications, 30000);
    return () => window.clearInterval(timer);
  }, [loadNotifications]);

  const openNotification = async (notification) => {
    try {
      if (notification.status === 'unread') {
        await api.patch(`/notifications/${notification.id}/read`);
        setUnreadCount((count) => Math.max(0, count - 1));
        setNotifications((items) => items.map((item) =>
          item.id === notification.id ? { ...item, status: 'read' } : item
        ));
      }
      setIsOpen(false);
      const destination = notification.sessionId
        ? `/exchanges/${notification.exchangeId}/sessions/${notification.sessionId}`
        : notification.messageId
          ? `/exchanges/${notification.exchangeId}/messages`
          : `/exchanges/${notification.exchangeId}`;
      navigate(destination);
    } catch (requestError) {
      setError(apiErrorMessage(requestError));
    }
  };

  const markAllRead = async () => {
    try {
      await api.patch('/notifications/read-all');
      setUnreadCount(0);
      setNotifications((items) => items.map((item) =>
        item.status === 'unread' ? { ...item, status: 'read' } : item
      ));
      setError('');
    } catch (requestError) {
      setError(apiErrorMessage(requestError));
    }
  };

  return (
    <div className="relative">
      <button
        type="button"
        aria-label={`Notifications${unreadCount ? `, ${unreadCount} unread` : ''}`}
        aria-expanded={isOpen}
        onClick={() => setIsOpen((open) => !open)}
        className="relative grid h-10 w-10 place-items-center rounded-xl border border-[#e6e1f4] bg-white text-[#5e5873] transition hover:bg-violet-50 hover:text-[#6d4aff]"
      >
        <Bell size={18} />
        {unreadCount > 0 && (
          <span className="absolute -right-1 -top-1 min-w-5 rounded-full bg-rose-600 px-1 text-[10px] font-bold leading-5 text-white">
            {unreadCount > 99 ? '99+' : unreadCount}
          </span>
        )}
      </button>
      {isOpen && (
        <section className="absolute right-0 top-12 z-50 w-[min(22rem,calc(100vw-2rem))] overflow-hidden rounded-2xl border border-[#e6e1f4] bg-white shadow-xl" aria-label="Notifications">
          <header className="flex items-center justify-between border-b border-[#e6e1f4] px-4 py-3">
            <div>
              <h2 className="text-sm font-bold">Notifications</h2>
              <p className="text-[11px] text-[#7e7794]">{unreadCount} unread</p>
            </div>
            {unreadCount > 0 && (
              <button type="button" onClick={markAllRead} className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#6d4aff] hover:text-[#5835e8]">
                <CheckCheck size={13} /> Mark all read
              </button>
            )}
          </header>
          {error && <p role="alert" className="px-4 py-2 text-xs text-rose-700">{error}</p>}
          <div className="max-h-[min(65vh,28rem)] overflow-y-auto">
            {notifications.length === 0 ? (
              <p className="px-4 py-8 text-center text-sm text-[#7e7794]">You’re all caught up.</p>
            ) : notifications.map((notification) => (
              <button
                type="button"
                key={notification.id}
                onClick={() => openNotification(notification)}
                className={`block w-full border-b border-[#f0edf7] px-4 py-3 text-left transition hover:bg-[#f8f6ff] ${notification.status === 'unread' ? 'bg-violet-50/60' : ''}`}
              >
                <span className="flex items-start gap-2">
                  <span className={`mt-1.5 h-2 w-2 shrink-0 rounded-full ${notification.status === 'unread' ? 'bg-[#6d4aff]' : 'bg-transparent'}`} />
                  <span className="min-w-0">
                    <strong className="block text-xs text-[#1e1b2e]">{notification.title}</strong>
                    <span className="mt-1 block text-xs leading-5 text-[#5e5873]">{notification.body}</span>
                    <span className="mt-1 block text-[10px] text-[#7e7794]">{new Date(notification.scheduledFor).toLocaleString()}</span>
                  </span>
                </span>
              </button>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
