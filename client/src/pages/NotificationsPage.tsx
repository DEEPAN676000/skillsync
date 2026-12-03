import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Bell, Check, Trash2, Calendar, CreditCard, Star, ShieldCheck, Info } from 'lucide-react';
import { useNotifications } from '../context/NotificationContext.js';
import { useAuth } from '../context/AuthContext.js';
import { formatRelativeTime } from '../utils/formatters.js';
import { Card } from '../components/common/Card.js';
import { Tabs } from '../components/common/Tabs.js';
import { Button } from '../components/common/Button.js';
import { EmptyState } from '../components/common/EmptyState.js';

export const NotificationsPage: React.FC = () => {
  const { activeRole } = useAuth();
  const { notifications, unreadCount, markAsRead, markAllAsRead, deleteNotification } = useNotifications();
  const [filter, setFilter] = useState<'all' | 'unread'>('all');
  const navigate = useNavigate();

  const visible = filter === 'unread' ? notifications.filter((n) => !n.isRead) : notifications;

  const getIcon = (type: string) => {
    if (type === 'demo' || type === 'booking' || type === 'reminder') return <Calendar className="w-5 h-5 text-[#8655FF]" />;
    if (type === 'payment' || type === 'payout') return <CreditCard className="w-5 h-5 text-[#111111]" />;
    if (type === 'review') return <Star className="w-5 h-5 text-[#8655FF]" />;
    if (type === 'kyc' || type === 'certificate') return <ShieldCheck className="w-5 h-5 text-[#111111]" />;
    return <Info className="w-5 h-5 text-[#111111]" />;
  };

  return (
    <div className="min-h-screen bg-[#FFFFFF] py-8 sm:py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-3xl mx-auto space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-5 border-b border-[#111111]">
          <div>
            <span
              className={`inline-block px-3 py-1 rounded-none border border-[#111111] font-mono text-[10px] font-bold uppercase tracking-widest mb-2 ${
                activeRole === 'teacher' ? 'bg-[#8655FF] text-[#FFFFFF]' : 'bg-[#D7FF38] text-[#111111]'
              }`}
            >
              /{activeRole}_NOTIFICATIONS
            </span>
            <h1 className="font-anton text-4xl sm:text-5xl uppercase text-[#111111]">NOTIFICATIONS</h1>
          </div>

          {unreadCount > 0 && (
            <Button
              variant="secondary"
              size="sm"
              onClick={markAllAsRead}
              icon={<Check className="w-4 h-4" />}
            >
              Mark all read
            </Button>
          )}
        </div>

        <Tabs
          activeTab={filter}
          onChange={(id) => setFilter(id as 'all' | 'unread')}
          roleTheme={activeRole}
          tabs={[
            { id: 'all', label: 'All', count: notifications.length },
            { id: 'unread', label: 'Unread', count: unreadCount },
          ]}
        />

        {visible.length === 0 ? (
          <EmptyState
            icon={<Bell className="w-6 h-6 text-[#8655FF]" />}
            title={filter === 'unread' ? 'No unread notifications' : 'No notifications yet'}
            description="Activity updates about your demos, payments, and reviews appear here."
            actionLabel={activeRole === 'teacher' ? 'Open Teacher Dashboard' : 'Find Teachers'}
            actionVariant={activeRole}
            onAction={() => navigate(activeRole === 'teacher' ? '/dashboard/teacher' : '/teachers')}
          />
        ) : (
          <Card padding="none" className="divide-y divide-[#E5E5E5] overflow-hidden">
            {visible.map((n) => (
              <div
                key={n.id}
                className={`p-4 sm:p-5 flex items-start justify-between gap-4 transition ${
                  !n.isRead ? 'bg-[#F7F7F7]' : 'bg-[#FFFFFF]'
                }`}
              >
                <div className="flex items-start gap-3.5 min-w-0 flex-1">
                  <div className={`p-2 border border-[#111111] rounded-none shrink-0 ${!n.isRead ? 'bg-[#D7FF38]' : 'bg-[#F7F7F7]'}`}>
                    {getIcon(n.type)}
                  </div>
                  <div className="min-w-0 flex-1 space-y-1">
                    <div className="flex items-center gap-2">
                      {!n.isRead && (
                        <span className="w-2.5 h-2.5 rounded-none bg-[#8655FF] border border-[#111111] shrink-0" />
                      )}
                      <h2 className="font-sans text-base font-bold text-[#111111]">{n.title}</h2>
                    </div>
                    <p className="font-sans text-sm text-[#555555]">{n.message}</p>
                    <div className="flex flex-wrap items-center gap-4 pt-1">
                      <span className="font-mono text-xs text-[#666666]">
                        {formatRelativeTime(n.createdAt)}
                      </span>
                      {n.link && (
                        <button
                          type="button"
                          onClick={() => {
                            markAsRead(n.id);
                            navigate(n.link!);
                          }}
                          className="font-mono text-xs font-bold uppercase text-[#8655FF] hover:text-[#111111] underline"
                        >
                          OPEN RELATED PAGE →
                        </button>
                      )}
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  {!n.isRead && (
                    <button
                      type="button"
                      onClick={() => markAsRead(n.id)}
                      title="Mark as read"
                      className="px-2.5 py-1.5 min-h-[36px] bg-[#FFFFFF] hover:bg-[#D7FF38] border border-[#111111] rounded-none font-mono text-xs font-bold uppercase text-[#111111]"
                    >
                      Read
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => deleteNotification(n.id)}
                    aria-label="Delete notification"
                    className="p-2 min-h-[36px] min-w-[36px] text-[#888888] hover:text-[#111111] hover:bg-[#F7F7F7] rounded-none border border-transparent hover:border-[#111111] transition"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))}
          </Card>
        )}
      </div>
    </div>
  );
};
