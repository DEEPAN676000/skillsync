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
    if (type === 'demo' || type === 'booking' || type === 'reminder') return <Calendar className="w-4 h-4 text-[#8655FF]" />;
    if (type === 'payment' || type === 'payout') return <CreditCard className="w-4 h-4 text-[#111111]" />;
    if (type === 'review') return <Star className="w-4 h-4 text-[#8655FF]" />;
    if (type === 'kyc' || type === 'certificate') return <ShieldCheck className="w-4 h-4 text-[#111111]" />;
    return <Info className="w-4 h-4 text-[#111111]" />;
  };

  const latestFive = notifications.slice(0, 5);

  return (
    <div className="relative" ref={dropdownRef}>
      <button
        type="button"
        onClick={() => setIsOpen(!isOpen)}
        aria-label={`Notifications (${unreadCount} unread)`}
        aria-expanded={isOpen}
        className="relative p-2 min-w-[40px] min-h-[40px] flex items-center justify-center rounded-none border border-[#E5E5E5] bg-[#FFFFFF] text-[#111111] hover:border-[#111111] transition"
      >
        <Bell className="w-4 h-4" />
        {unreadCount > 0 && (
          <span className="absolute -top-1.5 -right-1.5 flex h-4 min-w-[16px] px-1 items-center justify-center bg-[#D7FF38] text-[9px] font-mono font-bold text-[#111111] border border-[#111111]">
            {unreadCount > 9 ? '9+' : unreadCount}
          </span>
        )}
      </button>

      {isOpen && (
        <div
          role="region"
          aria-label="Recent notifications"
          className="absolute right-0 mt-2 w-80 sm:w-96 rounded-none bg-[#FFFFFF] z-50 overflow-hidden border border-[#111111]"
        >
          <div className="flex items-center justify-between border-b border-[#E5E5E5] px-4 py-3 bg-[#F7F7F7]">
            <div className="flex items-center gap-2">
              <span className="font-mono text-xs font-bold uppercase text-[#111111]">Notifications</span>
              {unreadCount > 0 && (
                <span className="bg-[#D7FF38] text-[#111111] border border-[#111111] px-1.5 py-0.5 text-[10px] font-mono font-bold">
                  {unreadCount} NEW
                </span>
              )}
            </div>
            {unreadCount > 0 && (
              <button
                type="button"
                onClick={markAllAsRead}
                className="font-mono text-[10px] font-bold uppercase text-[#8655FF] hover:underline flex items-center gap-1"
              >
                <Check className="w-3 h-3" /> Mark Read
              </button>
            )}
          </div>

          <div className="max-h-80 overflow-y-auto divide-y divide-[#E5E5E5] bg-[#FFFFFF]">
            {latestFive.length === 0 ? (
              <div className="py-8 text-center font-mono text-xs text-[#888888] uppercase">NO_NOTIFICATIONS</div>
            ) : (
              latestFive.map((item) => (
                <div
                  key={item.id}
                  className={`p-3.5 hover:bg-[#F7F7F7] transition flex items-start gap-3 ${
                    !item.isRead ? 'bg-[#F7F7F7]' : ''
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
                        <span className="w-1.5 h-1.5 bg-[#8655FF] shrink-0" aria-label="Unread" />
                      )}
                      <p className={`font-sans text-xs ${!item.isRead ? 'font-bold text-[#111111]' : 'font-medium text-[#111111]'}`}>
                        {item.title}
                      </p>
                    </div>
                    <p className="font-sans text-xs text-[#888888] mt-0.5 line-clamp-2">{item.message}</p>
                    <span className="font-mono text-[10px] text-[#888888] mt-1 block">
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
                    className="p-1 text-[#888888] hover:text-[#111111] transition"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              ))
            )}
          </div>

          <div className="border-t border-[#E5E5E5] bg-[#F7F7F7] px-4 py-2.5 text-center">
            <button
              type="button"
              onClick={() => {
                setIsOpen(false);
                navigate('/notifications');
              }}
              className="font-mono text-[11px] font-bold uppercase text-[#8655FF] hover:underline"
            >
              VIEW ALL NOTIFICATIONS ↗
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
