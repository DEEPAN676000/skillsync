import React, { useState } from 'react';
import { Course, DemoBooking } from '../../types/index.js';
import API from '../../services/api.js';
import {
  X,
  Calendar,
  Clock,
  Sparkles,
  ShieldCheck,
  Zap,
  CheckCircle,
  AlertCircle,
  Video,
} from 'lucide-react';

interface DemoBookingModalProps {
  course: Course;
  isOpen: boolean;
  onClose: () => void;
  onSuccess: (booking: DemoBooking) => void;
}

export const DemoBookingModal: React.FC<DemoBookingModalProps> = ({
  course,
  isOpen,
  onClose,
  onSuccess,
}) => {
  const [scheduledDate, setScheduledDate] = useState(() => {
    const d = new Date();
    d.setDate(d.getDate() + 2);
    return d.toISOString().split('T')[0];
  });

  const [timeSlot, setTimeSlot] = useState('10:00 AM - 10:45 AM');
  const [notes, setNotes] = useState('');
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  if (!isOpen) return null;

  const availableSlots = [
    '09:00 AM - 09:45 AM',
    '10:00 AM - 10:45 AM',
    '11:30 AM - 12:15 PM',
    '02:00 PM - 02:45 PM',
    '04:00 PM - 04:45 PM',
    '06:00 PM - 06:45 PM',
    '07:30 PM - 08:15 PM',
  ];

  const handleBooking = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setErrorMsg('');

    try {
      const res = await API.post('/demos/request', {
        courseId: course._id || (course as any).id,
        scheduledDate,
        timeSlot,
        notes,
      });

      if (res.data?.success) {
        onSuccess(res.data.data);
        onClose();
      }
    } catch (err: any) {
      setErrorMsg(
        err.response?.data?.message ||
        err.message ||
        'Failed to request demo class. Please try again.'
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-charcoal/70 backdrop-blur-sm animate-fade-in">
      <div className="bg-gallery-canvas border-2 border-charcoal shadow-brutal-xl rounded-2xl max-w-lg w-full overflow-hidden relative animate-scale-up">
        {/* Tape Accent */}
        <div className="absolute top-0 left-12 bg-acid px-3 py-0.5 border-x-2 border-b-2 border-charcoal font-mono text-[10px] font-bold uppercase tracking-wider text-charcoal shadow-brutal-sm rotate-[-1deg] z-10">
          FREE DEMO PASS • ZERO COMMITMENT
        </div>

        {/* Modal Header */}
        <div className="p-6 bg-forest text-acid border-b-2 border-charcoal flex items-start justify-between relative pt-8">
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <Zap className="w-5 h-5 text-acid animate-pulse" />
              <h3 className="font-mono text-sm font-bold uppercase tracking-wider text-white">
                Book Free Demo Class
              </h3>
            </div>
            <p className="font-display font-black text-lg text-acid line-clamp-1">
              {course.title}
            </p>
            <p className="font-mono text-xs text-white/80">
              Instructor: {course.teacher?.name || 'Verified Artist'}
            </p>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 text-white hover:text-acid border border-white/20 hover:border-acid transition"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Zero Charges Guarantee Banner */}
        <div className="bg-acid/30 border-b-2 border-charcoal p-3 px-6 flex items-center gap-2.5 font-mono text-xs text-charcoal">
          <ShieldCheck className="w-4 h-4 text-forest flex-shrink-0" />
          <span>
            <strong>100% Free Demo:</strong> 1 free demo per course. No credit card or pre-payment required.
          </span>
        </div>

        {/* Form Body */}
        <form onSubmit={handleBooking} className="p-6 space-y-5">
          {errorMsg && (
            <div className="p-3 bg-rose/40 border-2 border-charcoal rounded-xl font-mono text-xs text-charcoal flex items-center gap-2 shadow-brutal-sm">
              <AlertCircle className="w-4 h-4 text-charcoal flex-shrink-0" />
              <span>{errorMsg}</span>
            </div>
          )}

          {/* Date Picker */}
          <div>
            <label className="block font-mono text-xs font-bold uppercase text-charcoal mb-1.5">
              Select Demo Date *
            </label>
            <div className="relative">
              <Calendar className="absolute left-3 top-3 w-4 h-4 text-charcoal/60" />
              <input
                type="date"
                required
                min={new Date().toISOString().split('T')[0]}
                value={scheduledDate}
                onChange={(e) => setScheduledDate(e.target.value)}
                className="w-full pl-9 pr-3 py-2.5 bg-white border-2 border-charcoal font-mono text-xs focus:bg-white focus:outline-none focus:ring-2 focus:ring-forest shadow-brutal-sm"
              />
            </div>
          </div>

          {/* Time Slot Picker */}
          <div>
            <label className="block font-mono text-xs font-bold uppercase text-charcoal mb-1.5">
              Select Time Slot (45 Minutes) *
            </label>
            <div className="grid grid-cols-2 gap-2 max-h-36 overflow-y-auto p-1">
              {availableSlots.map((slot) => {
                const isSelected = timeSlot === slot;
                return (
                  <button
                    key={slot}
                    type="button"
                    onClick={() => setTimeSlot(slot)}
                    className={`py-2 px-3 text-center border-2 border-charcoal font-mono text-xs font-bold rounded-lg transition ${
                      isSelected
                        ? 'bg-tangerine text-white shadow-brutal-sm -rotate-1'
                        : 'bg-white text-charcoal hover:bg-gallery-mat'
                    }`}
                  >
                    {slot}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Special Requests / Notes */}
          <div>
            <label className="block font-mono text-xs font-bold uppercase text-charcoal mb-1.5">
              Notes for Instructor (Optional)
            </label>
            <textarea
              rows={2}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="e.g. I am a beginner looking to check posture and bow control..."
              className="w-full px-3 py-2 bg-white border-2 border-charcoal font-mono text-xs focus:bg-white"
            />
          </div>

          {/* Video Platform Note */}
          <div className="flex items-center gap-2 p-2.5 bg-lavender/30 border border-charcoal rounded-lg font-mono text-[11px] text-charcoal">
            <Video className="w-4 h-4 text-forest flex-shrink-0" />
            <span>Interactive live video class will take place via integrated Jitsi conference room upon instructor acceptance.</span>
          </div>

          {/* Action Buttons */}
          <div className="flex items-center justify-end gap-3 pt-3 border-t-2 border-charcoal/10">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 font-mono text-xs font-bold uppercase text-charcoal hover:bg-gallery-mat border border-charcoal/40"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={loading}
              className="inline-flex items-center gap-2 px-6 py-2.5 bg-forest text-acid font-mono text-xs font-black uppercase tracking-wider border-2 border-charcoal shadow-brutal hover:shadow-brutal-lg transition disabled:opacity-50"
            >
              {loading ? (
                <>
                  <Sparkles className="w-4 h-4 animate-spin text-acid" />
                  <span>Requesting Demo...</span>
                </>
              ) : (
                <>
                  <Zap className="w-4 h-4 text-acid" />
                  <span>Confirm Free Demo Request</span>
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
