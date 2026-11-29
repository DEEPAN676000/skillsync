import React, { useState, useRef, useEffect } from 'react';
import { Bell, Check, ExternalLink } from 'lucide-react';
import { useNotifications } from '../../context/NotificationContext.js';
import { useNavigate } from 'react-router-dom';

export const NotificationBell: React.FC = () => {
  const { notifications, unreadCount, markAsRead, markAllAsRead } = useNotifications();
  const [isOpen, setIsOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);
  const navigate = useNavigate();

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleNotificationClick = (item: any) => {
    markAsRead(item._id);
    setIsOpen(false);
    if (item.link) {
      navigate(item.link);
    }
  };

  return (
    <div className="relative" ref={dropdownRef}>
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="relative p-2.5 rounded-xl border-2 border-charcoal bg-white text-charcoal hover:bg-acid transition shadow-brutal-sm"
        title="Atelier Notifications"
      >
        <Bell className="w-4 h-4 stroke-[2.5]" />
        {unreadCount > 0 && (
          <span className="absolute -top-1 -right-1 flex h-4 w-4 items-center justify-center rounded-full bg-tangerine text-[9px] font-mono font-black text-charcoal border border-charcoal shadow-brutal-sm animate-pulse">
            {unreadCount > 9 ? '9+' : unreadCount}
          </span>
        )}
      </button>

      {isOpen && (
        <div className="absolute right-0 mt-3 w-80 sm:w-96 rounded-2xl bg-gallery-canvas shadow-brutal-xl z-50 overflow-hidden border-2 border-charcoal">
          <div className="flex items-center justify-between border-b-2 border-charcoal/10 px-4 py-3 bg-gallery-mat">
            <div className="flex items-center gap-2">
              <span className="font-display font-bold text-charcoal text-sm">Studio Dispatches</span>
              {unreadCount > 0 && (
                <span className="rounded-full bg-acid text-charcoal border border-charcoal px-2 py-0.5 text-[10px] font-mono font-black">
                  {unreadCount} NEW
                </span>
              )}
            </div>
            {unreadCount > 0 && (
              <button
                onClick={markAllAsRead}
                className="font-mono text-xs font-bold text-forest hover:text-charcoal flex items-center gap-1 transition"
              >
                <Check className="w-3.5 h-3.5" /> Mark all read
              </button>
            )}
          </div>

          <div className="max-h-80 overflow-y-auto divide-y-2 divide-charcoal/10 bg-white">
            {notifications.length === 0 ? (
              <div className="py-8 text-center font-mono text-xs text-charcoal/60 italic">No studio dispatches yet.</div>
            ) : (
              notifications.map((item) => (
                <div
                  key={item._id}
                  onClick={() => handleNotificationClick(item)}
                  className={`p-4 hover:bg-gallery-mat/50 cursor-pointer transition flex items-start gap-3 ${
                    !item.isRead ? 'bg-acid/10' : ''
                  }`}
                >
                  <div
                    className={`mt-1.5 h-2 w-2 rounded-full shrink-0 border border-charcoal ${
                      !item.isRead ? 'bg-tangerine' : 'bg-transparent'
                    }`}
                  />
                  <div className="flex-1 min-w-0">
                    <p className={`font-display text-xs ${!item.isRead ? 'font-bold text-charcoal' : 'text-charcoal/80'}`}>
                      {item.title}
                    </p>
                    <p className="font-mono text-xs text-charcoal/70 mt-0.5 line-clamp-2 leading-relaxed">
                      {item.message}
                    </p>
                    <span className="font-mono text-[10px] text-charcoal/50 mt-1 block">
                      {new Date(item.createdAt).toLocaleDateString([], {
                        month: 'short',
                        day: 'numeric',
                        hour: '2-digit',
                        minute: '2-digit',
                      })}
                    </span>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      )}
    </div>
  );
};
