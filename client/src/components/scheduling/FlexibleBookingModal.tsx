import React, { useMemo, useState } from 'react';
import { Calendar, Clock, AlertCircle, Users, Repeat, Layers, Sparkles, CheckCircle2 } from 'lucide-react';
import { Modal } from '../common/Modal.js';
import { Button } from '../common/Button.js';
import { StatusPill } from '../common/StatusPill.js';
import { SchedulingOption, SkillLevel, TeacherDirectoryItem } from '../../types/index.js';
import { storageService } from '../../services/storageService.js';
import { useAuth } from '../../context/AuthContext.js';
import { useToast } from '../../context/ToastContext.js';

interface FlexibleBookingModalProps {
  teacher: TeacherDirectoryItem;
  isOpen: boolean;
  onClose: () => void;
  onSuccess?: () => void;
  defaultTab?: 'individual' | 'group';
}

export const FlexibleBookingModal: React.FC<FlexibleBookingModalProps> = ({
  teacher,
  isOpen,
  onClose,
  onSuccess,
  defaultTab = 'individual',
}) => {
  const { showToast } = useToast();
  const { user } = useAuth();
  const [bookingMode, setBookingMode] = useState<'individual' | 'group'>(defaultTab);
  const [scheduleType, setScheduleType] = useState<SchedulingOption>('per_class');
  const [selectedSkill, setSelectedSkill] = useState(teacher.skills[0] || '');
  const [topic, setTopic] = useState('');
  const [level, setLevel] = useState<SkillLevel>(user?.learnerProfile?.level || 'Beginner');
  const [recurringWeeks, setRecurringWeeks] = useState<number>(4);

  const upcomingDates = useMemo(() => {
    const arr: Array<{ value: string; label: string; weekday: string }> = [];
    const today = new Date();
    for (let i = 1; i <= 14; i++) {
      const d = new Date(today);
      d.setDate(today.getDate() + i);
      const val = d.toISOString().split('T')[0];
      arr.push({
        value: val,
        label: d.toLocaleDateString('en-IN', { day: '2-digit', month: 'short' }),
        weekday: d.toLocaleDateString('en-US', { weekday: 'short' }),
      });
    }
    return arr;
  }, []);

  const [selectedDate, setSelectedDate] = useState(upcomingDates[0]?.value || '');
  const [selectedSlot, setSelectedSlot] = useState<{ startTime: string; endTime: string; label: string } | null>(null);
  const [monthlyDates, setMonthlyDates] = useState<Array<{ date: string; startTime: string; endTime: string; label: string }>>([]);

  // Propose Group Form State
  const [showProposeGroup, setShowProposeGroup] = useState(false);
  const [proposeTopic, setProposeTopic] = useState('');
  const [proposeMaxCap, setProposeMaxCap] = useState(4);
  const [submitting, setSubmitting] = useState(false);
  const [refreshTick, setRefreshTick] = useState(0);

  const availabilityInfo = useMemo(
    () => storageService.getAvailableClassSlots(teacher.userId, selectedDate),
    [teacher.userId, selectedDate, refreshTick]
  );

  const nearbyAlts = useMemo(
    () => storageService.getNearbyAlternativeSlots(teacher.userId, selectedDate, 4),
    [teacher.userId, selectedDate, refreshTick]
  );

  const teacherGroups = useMemo(
    () =>
      storageService
        .getGroupClasses({ teacherId: teacher.userId })
        .filter((g) => g.status === 'Scheduled' || g.status === 'Full'),
    [teacher.userId, refreshTick]
  );

  const teacherConfig = useMemo(
    () => storageService.getTeacherAvailabilityConfig(teacher.userId),
    [teacher.userId, refreshTick]
  );

  const handleToggleMonthlySlot = (slot: { startTime: string; endTime: string; label: string }) => {
    const exists = monthlyDates.some((m) => m.date === selectedDate && m.startTime === slot.startTime);
    if (exists) {
      setMonthlyDates((prev) => prev.filter((m) => !(m.date === selectedDate && m.startTime === slot.startTime)));
    } else {
      setMonthlyDates((prev) => [
        ...prev,
        { date: selectedDate, startTime: slot.startTime, endTime: slot.endTime, label: slot.label },
      ]);
    }
  };

  const handleBookIndividual = () => {
    if (!user) return showToast('Please login first.', 'error');
    if (!selectedSkill) return showToast('Select a skill.', 'error');
    if (scheduleType !== 'monthly_plan' && !selectedSlot) {
      return showToast('Please choose an available time slot.', 'error');
    }
    if (scheduleType === 'monthly_plan' && monthlyDates.length < 2) {
      return showToast('Pick at least 2 flexible date/time slots for Monthly Class Planning.', 'error');
    }
    try {
      setSubmitting(true);
      const created = storageService.bookClassSchedule({
        teacherId: teacher.userId,
        learnerId: user.id,
        skill: selectedSkill,
        topic: topic.trim() || `${selectedSkill} Focused Live Session`,
        level,
        scheduleType,
        scheduledDate: selectedDate,
        startTime: selectedSlot?.startTime || monthlyDates[0].startTime,
        endTime: selectedSlot?.endTime || monthlyDates[0].endTime,
        recurringWeeks,
        monthlyDates: scheduleType === 'monthly_plan' ? monthlyDates : undefined,
      });
      showToast(`Confirmed ${created.length} class booking${created.length > 1 ? 's' : ''}!`, 'success');
      setRefreshTick((t) => t + 1);
      onSuccess?.();
      onClose();
    } catch (err: any) {
      showToast(err?.message || 'Booking could not be confirmed.', 'error');
    } finally {
      setSubmitting(false);
    }
  };

  const handleJoinSlotWaitlist = (slot: { startTime: string; endTime: string; label: string }) => {
    if (!user) return showToast('Please login first.', 'error');
    try {
      const wl = storageService.joinWaitlist({
        targetType: 'slot',
        teacherId: teacher.userId,
        learnerId: user.id,
        skill: selectedSkill,
        scheduledDate: selectedDate,
        startTime: slot.startTime,
        endTime: slot.endTime,
      });
      showToast(`Joined Smart Waiting List at queue #${wl.position}. You'll get priority notification if freed!`, 'success');
      setRefreshTick((t) => t + 1);
    } catch (err: any) {
      showToast(err?.message || 'Could not join waiting list.', 'error');
    }
  };

  const handleJoinGroup = (groupId: string) => {
    if (!user) return showToast('Please login first.', 'error');
    try {
      const res = storageService.joinGroupClassSession(groupId, user.id);
      showToast(`Seat confirmed at ₹${res.pricePaid} dynamic group rate!`, 'success');
      setRefreshTick((t) => t + 1);
      onSuccess?.();
    } catch (err: any) {
      showToast(err?.message || 'Could not join group.', 'error');
    }
  };

  const handleJoinGroupWaitlist = (group: typeof teacherGroups[number]) => {
    if (!user) return showToast('Please login first.', 'error');
    try {
      const wl = storageService.joinWaitlist({
        targetType: 'group',
        teacherId: group.teacherId,
        learnerId: user.id,
        skill: group.skill,
        scheduledDate: group.scheduledDate,
        startTime: group.startTime,
        endTime: group.endTime,
        groupSessionId: group.id,
      });
      showToast(`Joined group waiting list (#${wl.position}) for "${group.topic}".`, 'success');
      setRefreshTick((t) => t + 1);
    } catch (err: any) {
      showToast(err?.message || 'Could not join group waiting list.', 'error');
    }
  };

  const handleProposeGroup = () => {
    if (!user) return showToast('Please login first.', 'error');
    if (!selectedSlot) return showToast('Pick an open date and time slot first.', 'error');
    if (!proposeTopic.trim()) return showToast('Enter a topic for the proposed group.', 'error');
    try {
      storageService.createGroupClassSession(teacher.userId, {
        skill: selectedSkill,
        topic: proposeTopic.trim(),
        level,
        description: `Learner-proposed ${level} cohort created by ${user.fullName}. Subject to teacher approval.`,
        scheduledDate: selectedDate,
        startTime: selectedSlot.startTime,
        endTime: selectedSlot.endTime,
        minParticipants: 2,
        maxCapacity: proposeMaxCap,
        individualPrice: teacher.pricePerClass || 500,
        proposedByLearnerId: user.id,
      });
      showToast('Same-level group proposed! Teacher will review and approve.', 'success');
      setShowProposeGroup(false);
      setProposeTopic('');
      setRefreshTick((t) => t + 1);
      onSuccess?.();
    } catch (err: any) {
      showToast(err?.message || 'Could not propose group.', 'error');
    }
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} title={`Flexible Class Scheduling — ${teacher.user.fullName}`} maxWidth="2xl">
      <div className="space-y-5">
        {/* Top Mode Toggle */}
        <div className="grid grid-cols-2 border border-[#111111]">
          <button
            type="button"
            onClick={() => setBookingMode('individual')}
            className={`py-2.5 px-3 font-mono text-xs uppercase font-bold transition-colors ${
              bookingMode === 'individual' ? 'bg-[#111111] text-[#D7FF38]' : 'bg-[#FFFFFF] text-[#111111] hover:bg-[#F7F7F7]'
            }`}
          >
            1-on-1 Flexible Booking
          </button>
          <button
            type="button"
            onClick={() => setBookingMode('group')}
            className={`py-2.5 px-3 font-mono text-xs uppercase font-bold border-l border-[#111111] transition-colors ${
              bookingMode === 'group' ? 'bg-[#8655FF] text-white' : 'bg-[#FFFFFF] text-[#111111] hover:bg-[#F7F7F7]'
            }`}
          >
            Group Cohorts & Dynamic Pricing ({teacherGroups.length})
          </button>
        </div>

        {bookingMode === 'individual' ? (
          <>
            {/* Scheduling Type Options */}
            <div>
              <span className="block font-mono text-[10px] uppercase tracking-widest text-[#666666] mb-2">
                // SELECT SCHEDULING MODEL
              </span>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                {[
                  { id: 'per_class', label: 'Per-Class', sub: 'Book 1 flexible slot', icon: <Calendar className="w-3.5 h-3.5" /> },
                  { id: 'weekly_recurring', label: 'Weekly Recurring', sub: `${recurringWeeks} weeks series`, icon: <Repeat className="w-3.5 h-3.5" /> },
                  { id: 'monthly_plan', label: 'Monthly Planning', sub: 'Pick flexible multi-dates', icon: <Layers className="w-3.5 h-3.5" /> },
                ].map((opt) => (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => setScheduleType(opt.id as SchedulingOption)}
                    className={`p-3 border text-left transition-all ${
                      scheduleType === opt.id
                        ? 'border-[#111111] bg-[#F7F7F7] shadow-[3px_3px_0px_#8655FF]'
                        : 'border-[#E5E5E5] bg-white hover:border-[#111111]'
                    }`}
                  >
                    <div className="flex items-center gap-1.5 font-mono text-xs uppercase font-bold text-[#111111]">
                      {opt.icon} {opt.label}
                    </div>
                    <p className="font-sans text-[11px] text-[#666666] mt-0.5">{opt.sub}</p>
                  </button>
                ))}
              </div>
            </div>

            {/* Skill, Topic & Level */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div>
                <label className="block font-mono text-[10px] uppercase font-bold text-[#111111] mb-1">Skill</label>
                <select
                  value={selectedSkill}
                  onChange={(e) => setSelectedSkill(e.target.value)}
                  className="w-full h-9 px-2.5 border border-[#111111] bg-white font-sans text-xs focus:outline-none"
                >
                  {teacher.skills.map((s) => (
                    <option key={s} value={s}>{s}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block font-mono text-[10px] uppercase font-bold text-[#111111] mb-1">Your Level</label>
                <select
                  value={level}
                  onChange={(e) => setLevel(e.target.value as SkillLevel)}
                  className="w-full h-9 px-2.5 border border-[#111111] bg-white font-sans text-xs focus:outline-none"
                >
                  <option value="Beginner">Beginner</option>
                  <option value="Intermediate">Intermediate</option>
                  <option value="Advanced">Advanced</option>
                </select>
              </div>
              <div>
                <label className="block font-mono text-[10px] uppercase font-bold text-[#111111] mb-1">
                  {scheduleType === 'weekly_recurring' ? 'Weeks Count' : 'Focus Topic'}
                </label>
                {scheduleType === 'weekly_recurring' ? (
                  <select
                    value={recurringWeeks}
                    onChange={(e) => setRecurringWeeks(Number(e.target.value))}
                    className="w-full h-9 px-2.5 border border-[#111111] bg-white font-sans text-xs focus:outline-none"
                  >
                    {[2, 3, 4, 6].map((w) => (
                      <option key={w} value={w}>{w} Consecutive Weeks (Overridable)</option>
                    ))}
                  </select>
                ) : (
                  <input
                    type="text"
                    value={topic}
                    onChange={(e) => setTopic(e.target.value)}
                    placeholder="e.g. Chord transitions"
                    className="w-full h-9 px-2.5 border border-[#111111] bg-white font-sans text-xs focus:outline-none"
                  />
                )}
              </div>
            </div>

            {/* Date Picker Strip */}
            <div>
              <div className="flex items-center justify-between mb-2">
                <span className="font-mono text-[10px] uppercase tracking-widest text-[#666666]">
                  // PICK DATE ({availabilityInfo.dayType.toUpperCase()} SCHEDULE • RESCHEDULE NOTICE ≥{teacherConfig.rescheduleDeadlineHours}H)
                </span>
                <span className="font-mono text-[10px] text-[#8655FF] font-bold">
                  ₹{teacher.pricePerClass || 500} / CLASS (SIMULATED)
                </span>
              </div>
              <div className="grid grid-cols-4 sm:grid-cols-7 gap-1.5">
                {upcomingDates.slice(0, 7).map((d) => {
                  const isBlocked = teacherConfig.unavailableDates?.includes(d.value);
                  const active = selectedDate === d.value;
                  return (
                    <button
                      key={d.value}
                      type="button"
                      onClick={() => {
                        setSelectedDate(d.value);
                        setSelectedSlot(null);
                      }}
                      className={`py-2 px-1 border text-center transition-colors ${
                        active
                          ? 'border-[#111111] bg-[#111111] text-[#D7FF38]'
                          : isBlocked
                          ? 'border-red-300 bg-red-50 text-red-700'
                          : 'border-[#E5E5E5] bg-white text-[#111111] hover:border-[#111111]'
                      }`}
                    >
                      <div className="font-mono text-[10px] uppercase">{d.weekday}</div>
                      <div className="font-mono text-xs font-bold">{d.label}</div>
                      {isBlocked && <div className="font-mono text-[9px] uppercase">Blocked</div>}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Slots Panel */}
            <div className="border border-[#E5E5E5] bg-[#F7F7F7] p-3.5 space-y-3">
              {availabilityInfo.blocked ? (
                <div className="flex items-start gap-2.5 text-red-700 bg-red-50 border border-red-200 p-3">
                  <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                  <div className="text-xs font-sans">
                    <p className="font-bold">Unavailable Date: {selectedDate}</p>
                    <p>{availabilityInfo.blockedReason}</p>
                  </div>
                </div>
              ) : availabilityInfo.slots.length === 0 ? (
                <p className="font-mono text-xs text-[#666666]">No slots configured for {availabilityInfo.dayType} schedule.</p>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  {availabilityInfo.slots.map((slot) => {
                    const isPicked =
                      scheduleType === 'monthly_plan'
                        ? monthlyDates.some((m) => m.date === selectedDate && m.startTime === slot.startTime)
                        : selectedSlot?.startTime === slot.startTime;

                    return (
                      <div
                        key={slot.startTime}
                        className={`p-2.5 border flex items-center justify-between gap-2 ${
                          slot.isBooked
                            ? 'bg-white border-[#E5E5E5] opacity-90'
                            : isPicked
                            ? 'bg-[#D7FF38] border-[#111111]'
                            : 'bg-white border-[#111111] hover:bg-[#FAFAFA]'
                        }`}
                      >
                        <div className="min-w-0">
                          <p className="font-mono text-xs font-bold text-[#111111] flex items-center gap-1">
                            <Clock className="w-3.5 h-3.5 shrink-0" /> {slot.label}
                          </p>
                          <p className="font-mono text-[10px] text-[#666666] truncate">
                            {slot.isBooked ? slot.conflictReason || 'Reserved' : 'Open 1-on-1 Slot'}
                          </p>
                        </div>

                        {slot.isBooked ? (
                          <Button
                            size="sm"
                            variant="secondary"
                            onClick={() => handleJoinSlotWaitlist(slot)}
                          >
                            WAITLIST
                          </Button>
                        ) : (
                          <Button
                            size="sm"
                            variant={isPicked ? 'primary' : 'learner'}
                            onClick={() =>
                              scheduleType === 'monthly_plan'
                                ? handleToggleMonthlySlot(slot)
                                : setSelectedSlot(slot)
                            }
                          >
                            {isPicked ? 'SELECTED ✓' : 'PICK'}
                          </Button>
                        )}
                      </div>
                    );
                  })}
                </div>
              )}

              {/* Monthly Selected Queue */}
              {scheduleType === 'monthly_plan' && monthlyDates.length > 0 && (
                <div className="border-t border-[#E5E5E5] pt-2.5">
                  <p className="font-mono text-[10px] uppercase font-bold text-[#111111] mb-1.5">
                    Selected Monthly Dates ({monthlyDates.length})
                  </p>
                  <div className="flex flex-wrap gap-1.5">
                    {monthlyDates.map((m) => (
                      <span
                        key={`${m.date}-${m.startTime}`}
                        className="inline-flex items-center gap-1.5 bg-[#111111] text-[#D7FF38] px-2 py-0.5 font-mono text-[10px]"
                      >
                        {m.date} ({m.startTime})
                        <button
                          type="button"
                          onClick={() => handleToggleMonthlySlot({ startTime: m.startTime, endTime: m.endTime, label: m.label })}
                          className="text-white hover:text-red-300"
                        >
                          ×
                        </button>
                      </span>
                    ))}
                  </div>
                </div>
              )}

              {/* Nearby Alternatives Suggestion (Never Auto-Booked) */}
              {nearbyAlts.length > 0 && (
                <div className="border-t border-[#E5E5E5] pt-2.5">
                  <p className="font-mono text-[10px] uppercase text-[#666666] mb-1.5">
                    Nearby Open Alternatives (Click to jump — never auto-booked):
                  </p>
                  <div className="flex flex-wrap gap-1.5">
                    {nearbyAlts.map((alt) => (
                      <button
                        key={`${alt.date}-${alt.startTime}`}
                        type="button"
                        onClick={() => {
                          setSelectedDate(alt.date);
                          setSelectedSlot({ startTime: alt.startTime, endTime: alt.endTime, label: alt.label });
                        }}
                        className="px-2 py-1 border border-[#111111] bg-white hover:bg-[#D7FF38] font-mono text-[10px] text-[#111111]"
                      >
                        {alt.date} • {alt.startTime}
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* Footer Confirm & Optional Propose Group */}
            <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-[#E5E5E5]">
              <button
                type="button"
                onClick={() => setShowProposeGroup((p) => !p)}
                className="font-mono text-[11px] uppercase underline text-[#8655FF] font-bold"
              >
                {showProposeGroup ? 'Hide Group Proposal' : '+ Propose New Same-Level Group on Picked Slot'}
              </button>
              <div className="flex items-center gap-2">
                <Button variant="ghost" onClick={onClose}>CANCEL</Button>
                <Button variant="learner" onClick={handleBookIndividual} loading={submitting} icon={<CheckCircle2 className="w-4 h-4" />}>
                  CONFIRM BOOKING (SIMULATED)
                </Button>
              </div>
            </div>

            {showProposeGroup && (
              <div className="p-3 border border-[#8655FF] bg-[#F7F7F7] space-y-2.5">
                <p className="font-mono text-[11px] font-bold uppercase text-[#8655FF]">
                  Propose Same-Level Group ({level} • Requires Teacher Review)
                </p>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                  <input
                    type="text"
                    value={proposeTopic}
                    onChange={(e) => setProposeTopic(e.target.value)}
                    placeholder="Cohort Topic Title"
                    className="sm:col-span-2 h-9 px-2.5 border border-[#111111] bg-white font-sans text-xs"
                  />
                  <select
                    value={proposeMaxCap}
                    onChange={(e) => setProposeMaxCap(Number(e.target.value))}
                    className="h-9 px-2.5 border border-[#111111] bg-white font-sans text-xs"
                  >
                    {[2, 3, 4, 5].map((n) => (
                      <option key={n} value={n}>Max {n} Learners</option>
                    ))}
                  </select>
                </div>
                <Button size="sm" variant="primary" onClick={handleProposeGroup}>
                  SUBMIT GROUP PROPOSAL
                </Button>
              </div>
            )}
          </>
        ) : (
          /* GROUP COHORTS & DYNAMIC PRICING TAB */
          <div className="space-y-3 max-h-[65vh] overflow-y-auto pr-1">
            {teacherGroups.length === 0 ? (
              <p className="font-sans text-sm text-[#666666] p-4 border border-[#E5E5E5] bg-[#F7F7F7]">
                No open group cohorts scheduled right now. Switch to 1-on-1 booking or propose a same-level group!
              </p>
            ) : (
              teacherGroups.map((grp) => {
                const activeCount = grp.enrolledLearners.filter((l) => l.status === 'Enrolled').length;
                const remaining = Math.max(0, grp.maxCapacity - activeCount);
                const pricing = storageService.calculateDynamicGroupPrice(
                  grp.individualPrice,
                  grp.pricingTiers,
                  Math.max(1, activeCount)
                );
                const isJoined = Boolean(
                  user && grp.enrolledLearners.some((l) => l.learnerId === user.id && l.status === 'Enrolled')
                );
                const userLevel = user?.learnerProfile?.level;
                const levelMismatch = userLevel && grp.level !== userLevel;

                return (
                  <div key={grp.id} className="border border-[#111111] bg-white p-4 space-y-3">
                    <div className="flex flex-wrap items-start justify-between gap-2">
                      <div>
                        <div className="flex flex-wrap items-center gap-2 mb-1">
                          <StatusPill status={grp.status} />
                          <span className="px-2 py-0.5 bg-[#111111] text-[#D7FF38] font-mono text-[10px] uppercase font-bold">
                            {grp.level} COHORT
                          </span>
                          <span className="font-mono text-[10px] uppercase text-[#666666]">
                            {activeCount}/{grp.maxCapacity} Enrolled • {remaining} Left
                          </span>
                        </div>
                        <h4 className="font-anton text-lg uppercase text-[#111111]">{grp.topic}</h4>
                        <p className="font-mono text-xs text-[#555555]">
                          {grp.scheduledDate} • {grp.timeSlot} • Min {grp.minParticipants} learners
                        </p>
                      </div>

                      <div className="text-right">
                        <p className="font-mono text-[10px] line-through text-[#888888]">
                          1-on-1: ₹{grp.individualPrice}
                        </p>
                        <p className="font-anton text-2xl text-[#8655FF]">₹{pricing.currentPrice}</p>
                        {pricing.savingsVsIndividual > 0 && (
                          <span className="inline-block bg-[#D7FF38] text-[#111111] px-1.5 py-0.5 font-mono text-[10px] font-bold">
                            SAVE ₹{pricing.savingsVsIndividual} (UNIFORM RATE)
                          </span>
                        )}
                      </div>
                    </div>

                    <p className="font-sans text-xs text-[#444444]">{grp.description}</p>

                    {/* Tier Strip */}
                    <div className="flex flex-wrap gap-1.5 bg-[#F7F7F7] p-2 border border-[#E5E5E5]">
                      {grp.pricingTiers.map((tier) => {
                        const activeTier = tier.pricePerLearner === pricing.currentPrice;
                        return (
                          <span
                            key={tier.participantsCount}
                            className={`px-2 py-0.5 font-mono text-[10px] border ${
                              activeTier
                                ? 'bg-[#111111] text-[#D7FF38] border-[#111111] font-bold'
                                : 'bg-white text-[#555555] border-[#E5E5E5]'
                            }`}
                          >
                            {tier.participantsCount} Learner{tier.participantsCount > 1 ? 's' : ''}: ₹{tier.pricePerLearner}
                          </span>
                        );
                      })}
                    </div>

                    {levelMismatch && (
                      <p className="font-mono text-[10px] text-amber-800 bg-amber-50 border border-amber-200 px-2.5 py-1.5">
                        Note: Your profile level is <strong>{userLevel}</strong>, while this group is curated specifically for{' '}
                        <strong>{grp.level}</strong> learners (no forced cross-level mixing).
                      </p>
                    )}

                    <div className="flex items-center justify-between pt-2 border-t border-[#E5E5E5]">
                      <span className="font-mono text-[10px] text-[#666666]">
                        All cohort peers pay the final reconciled tier rate (Simulated Payment).
                      </span>
                      {isJoined ? (
                        <StatusPill status="Enrolled" />
                      ) : grp.status === 'Full' || remaining === 0 ? (
                        <Button size="sm" variant="secondary" onClick={() => handleJoinGroupWaitlist(grp)} icon={<Sparkles className="w-3.5 h-3.5" />}>
                          JOIN WAITING LIST
                        </Button>
                      ) : (
                        <Button size="sm" variant="learner" onClick={() => handleJoinGroup(grp.id)} icon={<Users className="w-3.5 h-3.5" />}>
                          BOOK SEAT AT ₹{pricing.currentPrice}
                        </Button>
                      )}
                    </div>
                  </div>
                );
              })
            )}
          </div>
        )}
      </div>
    </Modal>
  );
};
