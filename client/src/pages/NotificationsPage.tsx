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
    if (type === 'demo' || type === 'booking' || type === 'reminder') return <Calendar className="w-5 h-5 text-burgundy" />;
    if (type === 'payment' || type === 'payout') return <CreditCard className="w-5 h-5 text-[#2F5D46]" />;
    if (type === 'review') return <Star className="w-5 h-5 text-mustard-dark" />;
    if (type === 'kyc' || type === 'certificate') return <ShieldCheck className="w-5 h-5 text-[#166534]" />;
    return <Info className="w-5 h-5 text-ink" />;
  };

  return (
    <div className="min-h-screen bg-cream py-8 sm:py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-3xl mx-auto space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <span
              className={`inline-block px-3 py-1 rounded-full border-2 border-ink font-mono text-xs font-bold uppercase mb-2 ${
                activeRole === 'teacher' ? 'bg-terracotta text-softwhite' : 'bg-[#2F5D46] text-softwhite'
              }`}
            >
              {activeRole} Notifications
            </span>
            <h1 className="font-bungee text-3xl text-ink">NOTIFICATIONS</h1>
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
            icon={<Bell className="w-6 h-6 text-burgundy" />}
            title={filter === 'unread' ? 'No unread notifications' : 'No notifications yet'}
            description="Activity updates about your demos, payments, and reviews appear here."
            actionLabel={activeRole === 'teacher' ? 'Open Teacher Dashboard' : 'Find Teachers'}
            actionVariant={activeRole}
            onAction={() => navigate(activeRole === 'teacher' ? '/dashboard/teacher' : '/teachers')}
          />
        ) : (
          <Card padding="none" className="divide-y-2 divide-ink/10 overflow-hidden">
            {visible.map((n) => (
              <div
                key={n.id}
                className={`p-4 sm:p-5 flex items-start justify-between gap-4 transition ${
                  !n.isRead ? 'bg-mustard/15' : 'bg-softwhite'
                }`}
              >
                <div className="flex items-start gap-3.5 min-w-0 flex-1">
                  <div className="p-2 bg-cream border border-ink rounded-xl shrink-0">
                    {getIcon(n.type)}
                  </div>
                  <div className="min-w-0 flex-1 space-y-1">
                    <div className="flex items-center gap-2">
                      {!n.isRead && (
                        <span className="w-2.5 h-2.5 rounded-full bg-terracotta border border-ink shrink-0" />
                      )}
                      <h2 className="font-sans text-sm font-bold text-ink">{n.title}</h2>
                    </div>
                    <p className="font-sans text-sm text-ink/80">{n.message}</p>
                    <div className="flex flex-wrap items-center gap-4 pt-1">
                      <span className="font-mono text-xs text-ink-muted">
                        {formatRelativeTime(n.createdAt)}
                      </span>
                      {n.link && (
                        <button
                          type="button"
                          onClick={() => {
                            markAsRead(n.id);
                            navigate(n.link!);
                          }}
                          className="font-mono text-xs font-bold text-burgundy hover:underline"
                        >
                          Open related page →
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
                      className="px-2.5 py-1.5 min-h-[36px] bg-softwhite hover:bg-sage border border-ink rounded-lg font-mono text-xs font-bold text-ink"
                    >
                      Read
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => deleteNotification(n.id)}
                    aria-label="Delete notification"
                    className="p-2 min-h-[36px] min-w-[36px] text-ink/50 hover:text-red-700 hover:bg-red-50 rounded-lg border border-transparent hover:border-red-300 transition"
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
