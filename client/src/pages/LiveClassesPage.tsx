import React, { useState, useEffect } from 'react';
import API from '../services/api.js';
import { LiveClass } from '../types/index.js';
import { useAuth } from '../context/AuthContext.js';
import { JitsiMeetingModal } from '../components/live/JitsiMeetingModal.js';
import { CheckoutModal } from '../components/payment/CheckoutModal.js';
import {
  Radio,
  Calendar,
  Clock,
  Users,
  Video,
  ShieldCheck,
  CheckCircle2,
  Sparkles,
  Palette,
  Layers,
  ArrowRight,
} from 'lucide-react';

export const LiveClassesPage: React.FC = () => {
  const { user } = useAuth();
  const [classes, setClasses] = useState<LiveClass[]>([]);
  const [loading, setLoading] = useState(true);

  // Active meeting modal
  const [activeMeetingClass, setActiveMeetingClass] = useState<LiveClass | null>(null);

  // Booking / payment modal
  const [bookingClass, setBookingClass] = useState<LiveClass | null>(null);

  const fetchLiveClasses = async () => {
    setLoading(true);
    try {
      const res = await API.get('/live-classes?status=scheduled');
      if (res.data.success) {
        setClasses(res.data.data);
      }
    } catch (err) {
      console.error('Failed to load live classes:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchLiveClasses();
  }, []);

  const handleActionClick = (liveClass: LiveClass) => {
    if (!user) {
      window.location.href = '/login';
      return;
    }

    const userId = user.id || (user as any)._id;
    const isTeacher = liveClass.teacher?._id === userId || (liveClass.teacher as any)?.id === userId;
    const isEnrolled = liveClass.enrolledLearners?.some(
      (e) => (e.learner as any)?._id === userId || (e.learner as any)?.id === userId || (e.learner as any) === userId
    );

    if (isTeacher || isEnrolled || user.role === 'admin' || liveClass.price === 0) {
      // Authorized to join conference immediately!
      setActiveMeetingClass(liveClass);
    } else {
      // Needs to register / purchase seat
      setBookingClass(liveClass);
    }
  };

  return (
    <div className="min-h-screen bg-gallery text-charcoal py-8 sm:py-12 relative overflow-hidden">
      {/* Decorative graffiti watermark */}
      <div className="absolute top-16 right-6 pointer-events-none opacity-10 select-none hidden lg:block">
        <span className="font-graffiti text-9xl text-charcoal transform rotate-12 block">
          ATELIERS
        </span>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10 space-y-10">
        {/* Page Header */}
        <div className="text-center max-w-3xl mx-auto space-y-3">
          <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-acid text-charcoal border-2 border-charcoal font-mono text-xs font-black uppercase tracking-wider shadow-brutal-sm">
            <span className="relative flex h-2.5 w-2.5">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-tangerine opacity-75"></span>
              <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-tangerine"></span>
            </span>
            SYNCHRONOUS ATELIER SESSIONS • JITSI VIDEO
          </div>
          <h1 className="text-3xl sm:text-5xl font-display font-extrabold text-charcoal tracking-tight">
            Live Masterclasses & Critique Ateliers
          </h1>
          <p className="font-mono text-xs sm:text-sm text-charcoal/70 leading-relaxed">
            Pull up an easel in small-group master workshops with live audio-video feedback, real-time technique demos, and high-fidelity video conferencing.
          </p>
        </div>

        {/* Classes List */}
        {loading ? (
          <div className="min-h-[400px] flex flex-col items-center justify-center">
            <div className="w-12 h-12 border-4 border-charcoal border-t-acid rounded-full animate-spin"></div>
            <p className="mt-4 font-mono text-xs uppercase tracking-widest text-charcoal/70">
              Tuning Atelier Studio Feeds...
            </p>
          </div>
        ) : classes.length === 0 ? (
          <div className="p-12 text-center bg-gallery-canvas rounded-2xl border-2 border-charcoal shadow-brutal max-w-lg mx-auto space-y-3">
            <Radio className="w-12 h-12 text-charcoal/40 mx-auto" />
            <h3 className="font-display font-bold text-lg text-charcoal">No Scheduled Ateliers Right Now</h3>
            <p className="font-mono text-xs text-charcoal/60">
              Check back shortly! Resident masters announce new masterclass clinics every week.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {classes.map((c) => {
              const dateObj = new Date(c.scheduledAt);
              const seatsLeft = Math.max(0, c.maxCapacity - (c.enrolledLearners?.length || 0));

              const isUserEnrolled = user
                ? (c.teacher as any)?._id === user.id ||
                  c.enrolledLearners?.some((e) => (e.learner as any)?._id === user.id)
                : false;

              return (
                <div
                  key={c._id}
                  className="bg-gallery-canvas rounded-2xl border-2 border-charcoal p-6 shadow-brutal hover:shadow-brutal-lg hover:-translate-y-1 transition duration-300 flex flex-col justify-between relative overflow-hidden"
                >
                  {/* Subtle tape strip */}
                  <div className="absolute top-2 right-2 bg-acid/70 border border-charcoal font-mono text-[9px] font-bold px-2 py-0.5 rounded uppercase rotate-[2deg]">
                    LIVE ATELIER
                  </div>

                  <div className="space-y-4">
                    {/* Header tags */}
                    <div className="flex items-center justify-between">
                      <span className="px-2.5 py-0.5 rounded bg-forest text-acid border border-charcoal font-mono text-[10px] font-bold uppercase">
                        {c.category?.name || 'STUDIO WING'}
                      </span>
                      <span
                        className={`font-mono text-[10px] font-bold px-2.5 py-0.5 rounded border ${
                          seatsLeft <= 3
                            ? 'bg-tangerine/20 text-tangerine border-tangerine/40'
                            : 'bg-acid text-charcoal border-charcoal'
                        }`}
                      >
                        {seatsLeft > 0 ? `${seatsLeft} easels left` : 'Studio full'}
                      </span>
                    </div>

                    <h3 className="font-display font-bold text-lg text-charcoal leading-snug">{c.title}</h3>
                    <p className="font-sans text-xs text-charcoal/70 line-clamp-3 leading-relaxed">
                      {c.description}
                    </p>

                    {/* Schedule & Timezone */}
                    <div className="p-3.5 rounded-xl bg-white border border-charcoal/20 space-y-1.5 font-mono text-xs text-charcoal shadow-brutal-sm">
                      <div className="flex items-center gap-2">
                        <Calendar className="w-4 h-4 text-forest shrink-0" />
                        <span className="font-bold">
                          {dateObj.toLocaleDateString([], {
                            weekday: 'short',
                            month: 'short',
                            day: 'numeric',
                            year: 'numeric',
                          })}
                        </span>
                      </div>
                      <div className="flex items-center gap-2 text-charcoal/70">
                        <Clock className="w-4 h-4 text-forest shrink-0" />
                        <span>
                          {dateObj.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}{' '}
                          ({Intl.DateTimeFormat().resolvedOptions().timeZone}) • {c.durationMinutes} min
                        </span>
                      </div>
                    </div>

                    {/* Teacher Byline */}
                    <div className="flex items-center gap-3 pt-1">
                      <img
                        src={
                          c.teacher?.avatar ||
                          'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&q=80&w=300'
                        }
                        alt={c.teacher?.name}
                        className="w-9 h-9 rounded-lg object-cover border border-charcoal shadow-brutal-sm"
                      />
                      <div>
                        <span className="font-display font-bold text-xs text-charcoal block truncate">
                          {c.teacher?.name}
                        </span>
                        <span className="font-mono text-[10px] text-forest font-bold uppercase">Resident Master</span>
                      </div>
                    </div>
                  </div>

                  {/* Price & CTA */}
                  <div className="pt-5 mt-5 border-t-2 border-charcoal/10 flex items-center justify-between">
                    <div>
                      <span className="font-mono text-[10px] text-charcoal/60 block font-bold uppercase">
                        Studio Pass
                      </span>
                      <span className="font-display font-extrabold text-lg text-charcoal">
                        {c.price === 0 ? 'FREE ADMISSION' : `₹${c.price}`}
                      </span>
                    </div>

                    <button
                      onClick={() => handleActionClick(c)}
                      className={`px-4 py-2.5 rounded-xl font-mono font-bold text-xs border-2 border-charcoal shadow-brutal transition-transform hover:-translate-y-0.5 active:translate-y-0 flex items-center gap-1.5 ${
                        isUserEnrolled
                          ? 'bg-acid text-charcoal hover:bg-acid/90'
                          : 'bg-forest text-acid hover:bg-forest/90'
                      }`}
                    >
                      <Video className="w-3.5 h-3.5 stroke-[2.5]" />
                      <span>{isUserEnrolled ? 'Launch Jitsi' : c.price === 0 ? 'Reserve Free' : `Claim Pass • ₹${c.price}`}</span>
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Jitsi Meeting Conference Modal */}
      {activeMeetingClass && (
        <JitsiMeetingModal
          isOpen={Boolean(activeMeetingClass)}
          onClose={() => setActiveMeetingClass(null)}
          liveClass={activeMeetingClass}
        />
      )}

      {/* Booking / Checkout Modal */}
      {bookingClass && (
        <CheckoutModal
          isOpen={Boolean(bookingClass)}
          onClose={() => setBookingClass(null)}
          itemType="live_class"
          itemId={bookingClass._id}
          itemTitle={bookingClass.title}
          itemPrice={bookingClass.price}
          onSuccess={() => {
            fetchLiveClasses();
            setActiveMeetingClass(bookingClass);
          }}
        />
      )}
    </div>
  );
};
