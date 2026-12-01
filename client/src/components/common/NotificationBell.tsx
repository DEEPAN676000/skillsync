import React, { useState, useRef, useEffect } from 'react';
import { Bell, Check, Trash2, Calendar, CreditCard, Star, ShieldCheck, Info } from 'lucide-react';
import { useNotifications } from '../../context/NotificationContext.js';
import { useNavigate } from 'react-router-dom';
import { formatRelativeTime } from '../../utils/formatters.js';

export const NotificationBell: React.FC = () => {
  const { notifications, unreadCount, markAsRead, markAllAsRead, deleteNotification } = useNotifications();
  const [isOpen, setIsOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);
  const navigate = useNavigate();

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setIsOpen(false);
    };
    document.addEventListener('mousedown', handleClickOutside);
    window.addEventListener('keydown', handleEsc);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      window.removeEventListener('keydown', handleEsc);
    };
  }, []);

  const handleNotificationClick = (item: any) => {
    markAsRead(item.id || item._id);
    setIsOpen(false);
    if (item.link) {
      navigate(item.link);
    }
  };

  const getIcon = (type: string) => {
    if (type === 'demo' || type === 'booking' || type === 'reminder') return <Calendar className="w-4 h-4 text-burgundy" />;
    if (type === 'payment' || type === 'payout') return <CreditCard className="w-4 h-4 text-[#2F5D46]" />;
    if (type === 'review') return <Star className="w-4 h-4 text-mustard-dark" />;
    if (type === 'kyc' || type === 'certificate') return <ShieldCheck className="w-4 h-4 text-[#166534]" />;
    return <Info className="w-4 h-4 text-ink" />;
  };

  const latestFive = notifications.slice(0, 5);

  return (
    <div className="relative" ref={dropdownRef}>
      <button
        type="button"
        onClick={() => setIsOpen(!isOpen)}
        aria-label={`Notifications (${unreadCount} unread)`}
        aria-expanded={isOpen}
        className="relative p-2.5 min-w-[44px] min-h-[44px] flex items-center justify-center rounded-xl border-2 border-ink bg-softwhite text-ink hover:bg-mustard transition shadow-brutal-sm"
      >
        <Bell className="w-4 h-4 stroke-[2.5]" />
        {unreadCount > 0 && (
          <span className="absolute -top-1.5 -right-1.5 flex h-5 w-5 items-center justify-center rounded-full bg-terracotta text-[10px] font-mono font-black text-softwhite border-2 border-ink shadow-brutal-sm">
            {unreadCount > 9 ? '9+' : unreadCount}
          </span>
        )}
      </button>

      {isOpen && (
        <div
          role="region"
          aria-label="Recent notifications"
          className="absolute right-0 mt-2 w-80 sm:w-96 rounded-2xl bg-softwhite shadow-brutal-xl z-50 overflow-hidden border-2 border-ink"
        >
          <div className="flex items-center justify-between border-b-2 border-ink/15 px-4 py-3 bg-cream">
            <div className="flex items-center gap-2">
              <span className="font-display text-ink text-sm">Notifications</span>
              {unreadCount > 0 && (
                <span className="rounded-full bg-mustard text-ink border border-ink px-2 py-0.5 text-[10px] font-mono font-black">
                  {unreadCount} NEW
                </span>
              )}
            </div>
            {unreadCount > 0 && (
              <button
                type="button"
                onClick={markAllAsRead}
                className="font-mono text-xs font-bold text-[#2F5D46] hover:underline flex items-center gap-1"
              >
                <Check className="w-3.5 h-3.5" /> Mark all read
              </button>
            )}
          </div>

          <div className="max-h-80 overflow-y-auto divide-y divide-ink/10 bg-softwhite">
            {latestFive.length === 0 ? (
              <div className="py-8 text-center font-sans text-xs text-ink-muted">No notifications yet.</div>
            ) : (
              latestFive.map((item) => (
                <div
                  key={item.id}
                  className={`p-3.5 hover:bg-cream/60 transition flex items-start gap-3 ${
                    !item.isRead ? 'bg-mustard/15' : ''
                  }`}
                >
                  <div className="mt-0.5 shrink-0">{getIcon(item.type)}</div>
                  <button
                    type="button"
                    onClick={() => handleNotificationClick(item)}
                    className="flex-1 text-left min-w-0"
                  >
                    <div className="flex items-center gap-1.5">
                      {!item.isRead && (
                        <span className="w-2 h-2 rounded-full bg-terracotta border border-ink shrink-0" aria-label="Unread" />
                      )}
                      <p className={`font-sans text-xs ${!item.isRead ? 'font-bold text-ink' : 'font-medium text-ink/80'}`}>
                        {item.title}
                      </p>
                    </div>
                    <p className="font-sans text-xs text-ink-muted mt-0.5 line-clamp-2">{item.message}</p>
                    <span className="font-mono text-[10px] text-ink/50 mt-1 block">
                      {formatRelativeTime(item.createdAt)}
                    </span>
                  </button>
                  <button
                    type="button"
                    aria-label="Delete notification"
                    onClick={(e) => {
                      e.stopPropagation();
                      deleteNotification(item.id);
                    }}
                    className="p-1.5 text-ink/40 hover:text-red-700 rounded transition"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              ))
            )}
          </div>

          <div className="border-t-2 border-ink/15 bg-cream px-4 py-2.5 text-center">
            <button
              type="button"
              onClick={() => {
                setIsOpen(false);
                navigate('/notifications');
              }}
              className="font-mono text-xs font-bold uppercase text-burgundy hover:underline"
            >
              View all notifications →
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
