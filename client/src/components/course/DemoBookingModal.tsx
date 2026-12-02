import React, { useState, useMemo } from 'react';
import { Link } from 'react-router-dom';
import { Calendar, Clock, Video, ShieldCheck, CheckCircle2, AlertCircle } from 'lucide-react';
import { Course, DemoSessionBooking, TeacherDirectoryItem } from '../../types/index.js';
import storageService from '../../services/storageService.js';
import { useAuth } from '../../context/AuthContext.js';
import { useToast } from '../../context/ToastContext.js';
import { formatDateIST } from '../../utils/formatters.js';
import { Modal } from '../common/Modal.js';
import { Button } from '../common/Button.js';

interface DemoBookingModalProps {
  teacher?: TeacherDirectoryItem | null;
  course?: Course | null;
  isOpen: boolean;
  onClose: () => void;
  onSuccess: (booking: DemoSessionBooking) => void;
}

export const DemoBookingModal: React.FC<DemoBookingModalProps> = ({
  teacher: propTeacher,
  course,
  isOpen,
  onClose,
  onSuccess,
}) => {
  const { user } = useAuth();
  const { showToast } = useToast();

  const resolvedTeacher = useMemo(() => {
    if (propTeacher) return propTeacher;
    if (course?.teacher?.id) return storageService.getTeacherById(course.teacher.id);
    return null;
  }, [propTeacher, course]);

  const [selectedSkill, setSelectedSkill] = useState<string>(
    () => resolvedTeacher?.skills?.[0] || course?.tags?.[0] || 'Skill Class'
  );

  // Next 14 days filtered by teacher's availableDays
  const availableDates = useMemo(() => {
    if (!resolvedTeacher) return [];
    const results: Array<{ dateStr: string; label: string; dayName: string }> = [];
    const availSet = new Set((resolvedTeacher.availableDays || []).map((d) => d.toLowerCase()));
    const today = new Date();

    for (let i = 1; i <= 14; i++) {
      const d = new Date(today.getFullYear(), today.getMonth(), today.getDate() + i);
      const dayName = d.toLocaleDateString('en-US', { weekday: 'long' });
      if (availSet.size === 0 || availSet.has(dayName.toLowerCase())) {
        const yyyy = d.getFullYear();
        const mm = String(d.getMonth() + 1).padStart(2, '0');
        const dd = String(d.getDate()).padStart(2, '0');
        results.push({
          dateStr: `${yyyy}-${mm}-${dd}`,
          label: formatDateIST(d),
          dayName,
        });
      }
    }
    return results;
  }, [resolvedTeacher]);

  const [scheduledDate, setScheduledDate] = useState<string>(availableDates[0]?.dateStr || '');
  const [timeSlot, setTimeSlot] = useState<string>('');
  const [notes, setNotes] = useState('');
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [confirmedDemo, setConfirmedDemo] = useState<DemoSessionBooking | null>(null);

  // Ensure initial date is valid when modal opens
  const effectiveDate = scheduledDate || availableDates[0]?.dateStr || '';
  const slotsForDate = useMemo(() => {
    if (!resolvedTeacher || !effectiveDate) return [];
    return storageService.generateSlotsForTeacher(resolvedTeacher.userId, effectiveDate);
  }, [resolvedTeacher, effectiveDate]);

  const existingDemoForSkill = useMemo(() => {
    if (!user || !resolvedTeacher) return null;
    return storageService.getExistingDemoForTeacherSkill(user.id, resolvedTeacher.userId, selectedSkill);
  }, [user, resolvedTeacher, selectedSkill]);

  if (!isOpen || !resolvedTeacher) return null;

  const handleBook = (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;
    if (!effectiveDate || !timeSlot) {
      setErrorMsg('Please select a date and time slot.');
      return;
    }

    setLoading(true);
    setErrorMsg('');

    setTimeout(() => {
      try {
        const booking = storageService.bookFreeDemo({
          learnerId: user.id,
          teacherId: resolvedTeacher.userId,
          skill: selectedSkill,
          scheduledDate: effectiveDate,
          timeSlot,
          notes,
        });
        setConfirmedDemo(booking);
        showToast('Free demo booked!', 'success');
        onSuccess(booking);
      } catch (err: any) {
        setErrorMsg(err.message || 'Could not book demo.');
      } finally {
        setLoading(false);
      }
    }, 350);
  };

  const resetAndClose = () => {
    setConfirmedDemo(null);
    setErrorMsg('');
    setTimeSlot('');
    onClose();
  };

  return (
    <Modal isOpen={isOpen} onClose={resetAndClose} title="Book Free Demo Class" maxWidth="lg">
      {confirmedDemo ? (
        <div className="space-y-5 py-2">
          <div className="p-5 rounded-none bg-[#D7FF38] border border-[#111111] text-center space-y-2">
            <CheckCircle2 className="w-10 h-10 text-[#111111] mx-auto" />
            <h3 className="font-anton text-2xl uppercase text-[#111111]">DEMO BOOKED</h3>
            <p className="font-mono text-xs uppercase text-[#111111]">
              Added to your bookings. No payment required.
            </p>
          </div>

          <div className="p-4 bg-[#F7F7F7] border border-[#111111] rounded-none space-y-2 font-mono text-xs text-[#111111]">
            <p><strong className="text-[#888888]">TEACHER:</strong> {confirmedDemo.teacherName}</p>
            <p><strong className="text-[#888888]">SKILL:</strong> {confirmedDemo.skill}</p>
            <p><strong className="text-[#888888]">DATE:</strong> {formatDateIST(confirmedDemo.scheduledDate)}</p>
            <p><strong className="text-[#888888]">TIME:</strong> {confirmedDemo.timeSlot}</p>
            <p><strong className="text-[#888888]">DURATION:</strong> {confirmedDemo.durationMinutes} MIN</p>
            <p><strong className="text-[#888888]">MODE:</strong> ONLINE</p>
            {confirmedDemo.meetingLink && (
              <div className="pt-2 border-t border-[#E5E5E5]">
                <p className="font-mono text-[10px] font-bold uppercase text-[#8655FF]">SAMPLE MEETING LINK:</p>
                <p className="font-mono text-xs break-all text-[#111111] underline">{confirmedDemo.meetingLink}</p>
              </div>
            )}
          </div>

          <div className="flex flex-wrap justify-end gap-3">
            <Button type="button" variant="secondary" onClick={resetAndClose}>
              Close
            </Button>
            <Link to="/dashboard/learner" onClick={resetAndClose}>
              <Button type="button" variant="learner">
                Go to My Bookings
              </Button>
            </Link>
          </div>
        </div>
      ) : !resolvedTeacher.hasFreeDemo ? (
        <div className="space-y-4 py-4 text-center">
          <p className="font-sans text-sm font-bold text-[#111111]">
            {resolvedTeacher.user.fullName} does not offer free demo classes.
          </p>
          <p className="font-sans text-xs text-[#888888]">
            You can view their profile or start a monthly subscription directly.
          </p>
          <Button type="button" variant="secondary" onClick={resetAndClose}>
            Close
          </Button>
        </div>
      ) : existingDemoForSkill ? (
        <div className="space-y-4 py-2">
          <div className="p-4 bg-[#D7FF38] border border-[#111111] rounded-none flex items-start gap-3">
            <AlertCircle className="w-5 h-5 text-[#111111] shrink-0 mt-0.5" />
            <div className="space-y-1">
              <p className="font-sans text-sm font-bold text-[#111111]">
                You already booked a demo with this teacher
              </p>
              <p className="font-mono text-xs text-[#111111]">
                Skill: {existingDemoForSkill.skill} • {formatDateIST(existingDemoForSkill.scheduledDate)} • Status: {existingDemoForSkill.status}
              </p>
            </div>
          </div>
          <div className="flex justify-end gap-3">
            <Button type="button" variant="secondary" onClick={resetAndClose}>
              Close
            </Button>
            <Link to="/dashboard/learner" onClick={resetAndClose}>
              <Button type="button" variant="learner">
                View My Booking
              </Button>
            </Link>
          </div>
        </div>
      ) : (
        <form onSubmit={handleBook} className="space-y-5">
          <div className="p-3.5 bg-[#F7F7F7] border border-[#111111] rounded-none flex items-center gap-3">
            <img
              src={resolvedTeacher.user.avatar}
              alt={resolvedTeacher.user.fullName}
              className="w-12 h-12 rounded-none border border-[#111111] object-cover grayscale"
            />
            <div>
              <p className="font-sans text-sm font-bold text-[#111111]">{resolvedTeacher.user.fullName}</p>
              <p className="font-mono text-xs uppercase text-[#888888]">
                Free {resolvedTeacher.demoDurationMinutes}-min demo • Online
              </p>
            </div>
          </div>

          <div className="p-3 bg-[#F7F7F7] border border-[#E5E5E5] rounded-none flex items-center gap-2 font-mono text-xs text-[#111111]">
            <ShieldCheck className="w-4 h-4 text-[#8655FF] shrink-0" />
            <span>100% Free Demo. One free demo per teacher per skill. No payment needed.</span>
          </div>

          {errorMsg && (
            <div
              role="alert"
              className="p-3 bg-[#111111] text-[#D7FF38] border border-[#111111] rounded-none font-mono text-xs font-bold flex items-center gap-2"
            >
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{errorMsg}</span>
            </div>
          )}

          {/* Skill Selector */}
          <div>
            <label htmlFor="demo-skill" className="block font-mono text-[10px] font-bold uppercase tracking-widest text-[#888888] mb-1.5">
              Select Skill
            </label>
            <select
              id="demo-skill"
              value={selectedSkill}
              onChange={(e) => setSelectedSkill(e.target.value)}
              className="w-full px-3 py-2.5 min-h-[44px] bg-[#F7F7F7] border border-[#111111] rounded-none font-mono text-xs font-bold text-[#111111] outline-none"
            >
              {resolvedTeacher.skills.map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
            </select>
          </div>

          {/* Available Dates (Next 14 Days) */}
          <div>
            <span className="block font-mono text-[10px] font-bold uppercase tracking-widest text-[#888888] mb-1.5">
              Available Dates (Next 14 Days) *
            </span>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 max-h-36 overflow-y-auto p-0.5">
              {availableDates.map((d) => {
                const active = effectiveDate === d.dateStr;
                return (
                  <button
                    key={d.dateStr}
                    type="button"
                    onClick={() => {
                      setScheduledDate(d.dateStr);
                      setTimeSlot('');
                    }}
                    className={`p-2 rounded-none border text-left transition ${
                      active
                        ? 'bg-[#111111] text-[#D7FF38] border-[#111111]'
                        : 'bg-[#FFFFFF] text-[#111111] border-[#E5E5E5] hover:border-[#111111]'
                    }`}
                  >
                    <span className="font-mono text-[10px] uppercase block opacity-80">{d.dayName.slice(0, 3)}</span>
                    <span className="font-mono text-xs font-bold">{d.label}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Time Slots */}
          <div>
            <span className="block font-mono text-[10px] font-bold uppercase tracking-widest text-[#888888] mb-1.5">
              Available Time Slots (IST) *
            </span>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 max-h-40 overflow-y-auto p-0.5">
              {slotsForDate.map((slot) => {
                const active = timeSlot === slot.label;
                return (
                  <button
                    key={slot.label}
                    type="button"
                    disabled={slot.isBooked}
                    onClick={() => setTimeSlot(slot.label)}
                    className={`py-2.5 px-3 min-h-[42px] rounded-none border font-mono text-xs font-bold flex items-center justify-between transition ${
                      slot.isBooked
                        ? 'bg-[#F7F7F7] text-[#888888] border-[#E5E5E5] cursor-not-allowed'
                        : active
                        ? 'bg-[#8655FF] text-[#FFFFFF] border-[#111111]'
                        : 'bg-[#FFFFFF] text-[#111111] border-[#E5E5E5] hover:border-[#111111]'
                    }`}
                  >
                    <span className="flex items-center gap-1.5">
                      <Clock className="w-3.5 h-3.5" />
                      {slot.label}
                    </span>
                    {slot.isBooked && <span className="text-[10px] uppercase">Booked</span>}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Notes */}
          <div>
            <label htmlFor="demo-notes" className="block font-mono text-[10px] font-bold uppercase tracking-widest text-[#888888] mb-1.5">
              Learning Goal / Notes (Optional)
            </label>
            <textarea
              id="demo-notes"
              rows={2}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="What would you like to try in the demo class?"
              className="w-full px-3 py-2 bg-[#F7F7F7] border border-[#111111] rounded-none font-sans text-sm outline-none"
            />
          </div>

          <div className="flex items-center gap-2 p-3 bg-[#F7F7F7] border border-[#E5E5E5] rounded-none font-mono text-xs text-[#111111]">
            <Video className="w-4 h-4 text-[#8655FF] shrink-0" />
            <span>Online video demo link is generated instantly upon booking.</span>
          </div>

          <div className="flex justify-end gap-3 pt-2 border-t border-[#E5E5E5]">
            <Button type="button" variant="secondary" onClick={resetAndClose}>
              Cancel
            </Button>
            <Button type="submit" variant="learner" loading={loading} icon={<Calendar className="w-4 h-4" />}>
              Confirm Free Demo
            </Button>
          </div>
        </form>
      )}
    </Modal>
  );
};
