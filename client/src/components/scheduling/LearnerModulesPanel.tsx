import React, { useMemo, useState } from 'react';
import {
  Calendar,
  Clock,
  Users,
  Award,
  TrendingUp,
  Bell,
  RefreshCw,
  CheckCircle2,
  XCircle,
} from 'lucide-react';
import { Card } from '../common/Card.js';
import { Button } from '../common/Button.js';
import { StatusPill } from '../common/StatusPill.js';
import { Tabs } from '../common/Tabs.js';
import { LearnerQuizRunnerModal } from '../quiz/PostClassQuizModal.js';
import { ClassBooking, PostClassQuiz, PostClassQuizAttempt, User } from '../../types/index.js';
import { storageService } from '../../services/storageService.js';
import { useToast } from '../../context/ToastContext.js';

interface LearnerModulesPanelProps {
  user: User;
  onRefresh: () => void;
  controlledView?: 'bookings' | 'groups' | 'waitlist' | 'progress' | 'quizzes';
}

export const LearnerModulesPanel: React.FC<LearnerModulesPanelProps> = ({
  user,
  onRefresh,
  controlledView,
}) => {
  const { showToast } = useToast();
  const [internalTab, setInternalTab] = useState<'bookings' | 'groups' | 'waitlist' | 'progress' | 'quizzes'>('bookings');
  const subTab = controlledView || internalTab;
  const setSubTab = setInternalTab;
  const [showOtherLevels, setShowOtherLevels] = useState(false);
  const [showPackagesStrip, setShowPackagesStrip] = useState(false);
  const [tick, setTick] = useState(0);
  const bump = () => {
    setTick((t) => t + 1);
    onRefresh();
  };

  const classBookings = useMemo(() => storageService.getClassBookingsForLearner(user.id), [user.id, tick]);
  const recommendedGroups = useMemo(() => storageService.getRecommendedGroupsForLearner(user.id), [user.id, tick]);
  const allGroups = useMemo(() => storageService.getGroupClasses(), [tick]);
  const waitlistEntries = useMemo(() => storageService.getWaitlistEntriesForLearner(user.id), [user.id, tick]);
  const progressRecords = useMemo(() => storageService.getProgressRecordsForLearner(user.id), [user.id, tick]);
  const assignedQuizzes = useMemo(() => storageService.getPostClassQuizzesForLearner(user.id), [user.id, tick]);
  const activeSubs = useMemo(() => storageService.getSubscriptionsForLearner(user.id), [user.id, tick]);

  // Inline Reschedule State
  const [reschedBooking, setReschedBooking] = useState<ClassBooking | null>(null);
  const [reschedDate, setReschedDate] = useState('');
  const [reschedReason, setReschedReason] = useState('');
  const [reschedSlot, setReschedSlot] = useState<{ startTime: string; endTime: string } | null>(null);

  // Active Quiz Modal
  const [activeQuizItem, setActiveQuizItem] = useState<{
    quiz: Omit<PostClassQuiz, 'attempts'>;
    myAttempt: PostClassQuizAttempt;
  } | null>(null);

  // Continuity Change Request State
  const [changeSubId, setChangeSubId] = useState<string | null>(null);
  const [changeType, setChangeType] = useState<'change_teacher' | 'cancel_refund'>('change_teacher');
  const [changeReason, setChangeReason] = useState('');

  const availableReschedSlots = useMemo(() => {
    if (!reschedBooking || !reschedDate) return [];
    const res = storageService.getAvailableClassSlots(reschedBooking.teacherId, reschedDate);
    return res.blocked ? [] : res.slots.filter((s) => !s.isBooked);
  }, [reschedBooking, reschedDate, tick]);

  const reschedAlternatives = useMemo(() => {
    if (!reschedBooking) return [];
    return storageService.getNearbyAlternativeSlots(
      reschedBooking.teacherId,
      reschedDate || reschedBooking.scheduledDate,
      4
    );
  }, [reschedBooking, reschedDate, tick]);

  const userLevel = user.learnerProfile?.level || 'Beginner';

  const handleSubmitReschedule = () => {
    if (!reschedBooking || !reschedSlot) return showToast('Pick an open alternative slot first.', 'error');
    try {
      storageService.requestRescheduleBooking(reschedBooking.id, 'learner', {
        proposedDate: reschedDate,
        proposedStartTime: reschedSlot.startTime,
        proposedEndTime: reschedSlot.endTime,
        reason: reschedReason.trim() || 'Need an alternate time window',
      });
      showToast('Reschedule request sent with notification to teacher!', 'success');
      setReschedBooking(null);
      setReschedSlot(null);
      setReschedReason('');
      bump();
    } catch (err: any) {
      showToast(err?.message || 'Could not request reschedule.', 'error');
    }
  };

  return (
    <Card className="p-5 sm:p-6 space-y-5 border-[#111111]">
      {!controlledView && (
        <>
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#E5E5E5] pb-3">
            <div>
              <span className="font-mono text-[10px] uppercase tracking-widest text-[#8655FF] font-bold">
                MY LEARNING WORKSPACE
              </span>
              <h3 className="font-anton text-2xl uppercase text-[#111111]">
                SCHEDULE, GROUPS, WAITLIST, PROGRESS &amp; QUIZZES
              </h3>
            </div>
            <span className="px-2.5 py-1 bg-[#111111] text-[#D7FF38] font-mono text-[10px] uppercase font-bold">
              YOUR LEVEL: {userLevel}
            </span>
          </div>

          <Tabs
            roleTheme="learner"
            activeTab={subTab}
            onChange={(id) => setSubTab(id as any)}
            tabs={[
              { id: 'bookings', label: 'Scheduled Classes', count: classBookings.length },
              { id: 'groups', label: `${userLevel} Group Cohorts`, count: recommendedGroups.length },
              { id: 'waitlist', label: 'Smart Waitlist', count: waitlistEntries.length },
              { id: 'progress', label: 'My Progress & Feedback', count: progressRecords.length },
              { id: 'quizzes', label: 'Post-Class Quizzes', count: assignedQuizzes.length },
            ]}
          />
        </>
      )}

      {/* TAB 1: FLEXIBLE CLASS SCHEDULE & RESCHEDULING */}
      {subTab === 'bookings' && (
        <div className="space-y-4">
          {classBookings.length === 0 ? (
            <p className="font-sans text-sm text-[#666666]">
              No flexible classes booked yet. Open any verified teacher profile and click BOOK FLEXIBLE CLASS.
            </p>
          ) : (
            classBookings.map((bk) => (
              <div key={bk.id} className="p-4 border border-[#111111] bg-[#F7F7F7] space-y-2.5">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                  <div>
                    <div className="flex flex-wrap items-center gap-2 mb-1">
                      <StatusPill status={bk.status} />
                      <span className="px-2 py-0.5 bg-[#111111] text-[#D7FF38] font-mono text-[10px] uppercase font-bold">
                        {bk.scheduleType.replace('_', ' ')}
                      </span>
                      {bk.seriesId && (
                        <span className="font-mono text-[10px] text-[#8655FF] font-bold">
                          RECURRING SERIES • RESCHEDULABLE
                        </span>
                      )}
                    </div>
                    <p className="font-sans text-sm font-bold text-[#111111]">
                      {bk.topic} — with {bk.teacherName}
                    </p>
                    <p className="font-mono text-xs text-[#555555]">
                      {bk.scheduledDate} • {bk.timeSlot} • Rate: {bk.pricePaid > 0 ? `₹${bk.pricePaid}` : 'Monthly Package'}
                    </p>
                  </div>

                  {bk.status === 'Confirmed' && bk.bookingKind === 'individual' && (
                    <div className="flex flex-wrap gap-2">
                      <Button
                        size="sm"
                        variant="secondary"
                        icon={<RefreshCw className="w-3.5 h-3.5" />}
                        onClick={() => {
                          setReschedBooking(bk);
                          setReschedDate(bk.scheduledDate);
                          setReschedSlot(null);
                        }}
                      >
                        RESCHEDULE
                      </Button>
                      <Button
                        size="sm"
                        variant="danger"
                        onClick={() => {
                          const res = storageService.cancelClassBooking(bk.id, 'Cancelled by learner');
                          showToast(
                            res.offeredWaitlistEntry
                              ? 'Class cancelled; freed slot immediately offered to Waitlist #1!'
                              : 'Class booking cancelled cleanly.'
                          , 'success');
                          bump();
                        }}
                      >
                        CANCEL CLASS
                      </Button>
                    </div>
                  )}
                </div>

                {bk.status === 'Reschedule Requested' && bk.rescheduleRequest && (
                  <p className="font-mono text-xs bg-white border border-[#8655FF] p-2 text-[#8655FF]">
                    Awaiting Teacher Review: Proposed {bk.rescheduleRequest.proposedDate} ({bk.rescheduleRequest.proposedTimeSlot})
                  </p>
                )}
              </div>
            ))
          )}

          {/* Inline Reschedule Drawer */}
          {reschedBooking && (
            <div className="p-4 border-2 border-[#8655FF] bg-white space-y-3">
              <div className="flex items-center justify-between">
                <h4 className="font-mono text-xs uppercase font-bold text-[#8655FF]">
                  Reschedule "{reschedBooking.topic}" (Same Teacher: {reschedBooking.teacherName})
                </h4>
                <button type="button" onClick={() => setReschedBooking(null)} className="font-mono text-xs underline">
                  Close
                </button>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block font-mono text-[10px] uppercase font-bold mb-1">Target Date</label>
                  <input
                    type="date"
                    value={reschedDate}
                    onChange={(e) => {
                      setReschedDate(e.target.value);
                      setReschedSlot(null);
                    }}
                    className="w-full h-9 px-2.5 border border-[#111111] text-xs"
                  />
                </div>
                <div>
                  <label className="block font-mono text-[10px] uppercase font-bold mb-1">Reason</label>
                  <input
                    type="text"
                    value={reschedReason}
                    onChange={(e) => setReschedReason(e.target.value)}
                    placeholder="Conflict or travel notice..."
                    className="w-full h-9 px-2.5 border border-[#111111] text-xs"
                  />
                </div>
              </div>

              <div className="flex flex-wrap gap-2">
                {availableReschedSlots.map((s) => (
                  <button
                    key={s.startTime}
                    type="button"
                    onClick={() => setReschedSlot({ startTime: s.startTime, endTime: s.endTime })}
                    className={`px-3 py-1.5 border font-mono text-xs ${
                      reschedSlot?.startTime === s.startTime
                        ? 'bg-[#D7FF38] border-[#111111] font-bold'
                        : 'bg-[#F7F7F7] border-[#E5E5E5] hover:border-[#111111]'
                    }`}
                  >
                    {s.label}
                  </button>
                ))}
                {availableReschedSlots.length === 0 && (
                  <p className="font-mono text-xs text-red-700">No open slots on {reschedDate}. Pick a suggested alternative below:</p>
                )}
              </div>

              {reschedAlternatives.length > 0 && (
                <div className="flex flex-wrap gap-1.5 pt-1">
                  {reschedAlternatives.map((alt) => (
                    <button
                      key={`${alt.date}-${alt.startTime}`}
                      type="button"
                      onClick={() => {
                        setReschedDate(alt.date);
                        setReschedSlot({ startTime: alt.startTime, endTime: alt.endTime });
                      }}
                      className="px-2 py-1 border border-[#111111] bg-white hover:bg-[#D7FF38] font-mono text-[10px]"
                    >
                      Try {alt.date} ({alt.startTime})
                    </button>
                  ))}
                </div>
              )}

              <Button size="sm" variant="learner" onClick={handleSubmitReschedule}>
                SUBMIT RESCHEDULE REQUEST
              </Button>
            </div>
          )}

          {/* Monthly Continuity Packages & Fair Support Request (Collapsible) */}
          {activeSubs.length > 0 && (
            <div className="border-t border-[#E5E5E5] pt-3 space-y-2.5">
              <button
                type="button"
                onClick={() => setShowPackagesStrip((p) => !p)}
                className="w-full flex items-center justify-between font-mono text-xs uppercase font-bold text-[#111111] py-1"
              >
                <span>Monthly Continuity Packages &amp; Policy ({activeSubs.length})</span>
                <span className="text-[#8655FF]">{showPackagesStrip ? 'HIDE −' : 'VIEW OPTIONS +'}</span>
              </button>
              {showPackagesStrip && activeSubs.map((sub) => (
                <div key={sub.id} className="p-3.5 border border-[#111111] bg-white flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <p className="font-sans text-xs font-bold text-[#111111]">
                      {sub.courseTitle} — {sub.teacherName} ({sub.classesAttended}/{sub.totalClassesGoal} classes completed)
                    </p>
                    <p className="font-mono text-[10px] text-[#666666]">
                      Fee: ₹{sub.monthlyPrice}/mo • Advance Configured: ₹{sub.advanceAmount ?? 300}
                      {sub.remainingBalance ? ` • Remaining: ₹${sub.remainingBalance}` : ''}
                    </p>
                    {sub.cancellationPolicy && (
                      <p className="font-sans text-[11px] text-[#555555] mt-0.5">{sub.cancellationPolicy}</p>
                    )}
                    {sub.packageChangeRequest && (
                      <p className="font-mono text-[10px] text-[#8655FF] font-bold mt-1">
                        Request Status: {sub.packageChangeRequest.status} ({sub.packageChangeRequest.type})
                      </p>
                    )}
                  </div>
                  {!sub.packageChangeRequest && sub.status === 'Active' && (
                    <Button
                      size="sm"
                      variant="secondary"
                      onClick={() => setChangeSubId(changeSubId === sub.id ? null : sub.id)}
                    >
                      CHANGE TEACHER / REFUND REQUEST
                    </Button>
                  )}
                </div>
              ))}

              {changeSubId && (
                <div className="p-3 border border-[#8655FF] bg-[#F7F7F7] space-y-2">
                  <div className="flex flex-wrap gap-2">
                    <select
                      value={changeType}
                      onChange={(e) => setChangeType(e.target.value as any)}
                      className="h-8 px-2 border border-[#111111] bg-white text-xs"
                    >
                      <option value="change_teacher">Request Teacher Change (Transfer Remaining Classes)</option>
                      <option value="cancel_refund">Request Prorated Cancellation Credit</option>
                    </select>
                    <input
                      type="text"
                      value={changeReason}
                      onChange={(e) => setChangeReason(e.target.value)}
                      placeholder="Explain reason clearly (simulated policy review)..."
                      className="flex-1 h-8 px-2 border border-[#111111] bg-white text-xs"
                    />
                    <Button
                      size="sm"
                      variant="primary"
                      onClick={() => {
                        if (!changeReason.trim()) return showToast('Provide brief reason.', 'error');
                        storageService.requestPackageChange(changeSubId, user.id, {
                          type: changeType,
                          reason: changeReason,
                        });
                        showToast('Continuity support request logged!', 'success');
                        setChangeSubId(null);
                        setChangeReason('');
                        bump();
                      }}
                    >
                      SUBMIT REQUEST
                    </Button>
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      )}

      {/* TAB 2: SAME-LEVEL RECOMMENDED GROUP CLASSES & DYNAMIC PRICING */}
      {subTab === 'groups' && (
        <div className="space-y-4">
          <p className="font-sans text-xs text-[#555555] bg-[#F7F7F7] border border-[#E5E5E5] p-2.5">
            Showing group cohorts strictly matching your skill level (<strong>{userLevel}</strong>) so beginners and advanced learners are never mismatched silently.
          </p>
          {recommendedGroups.map((grp) => (
            <div key={grp.id} className="p-4 border border-[#111111] bg-white space-y-2.5">
              <div className="flex flex-wrap items-start justify-between gap-2">
                <div>
                  <div className="flex flex-wrap items-center gap-2 mb-1">
                    <StatusPill status={grp.status} />
                    <span className="px-2 py-0.5 bg-[#111111] text-[#D7FF38] font-mono text-[10px] font-bold">
                      {grp.level.toUpperCase()} MATCH
                    </span>
                    <span className="font-mono text-xs text-[#666666]">
                      {grp.enrolledCount}/{grp.maxCapacity} seats filled ({grp.remainingSeats} left)
                    </span>
                  </div>
                  <h4 className="font-anton text-lg uppercase text-[#111111]">{grp.topic}</h4>
                  <p className="font-mono text-xs text-[#555555]">
                    {grp.teacherName} • {grp.scheduledDate} • {grp.timeSlot}
                  </p>
                </div>

                <div className="text-right">
                  <p className="font-mono text-[10px] line-through text-[#888888]">₹{grp.individualPrice} 1-on-1</p>
                  <p className="font-anton text-2xl text-[#8655FF]">₹{grp.currentPrice}</p>
                  {grp.savingsVsIndividual > 0 && (
                    <span className="font-mono text-[10px] bg-[#D7FF38] px-1.5 py-0.5 font-bold">
                      SAVE ₹{grp.savingsVsIndividual}
                    </span>
                  )}
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-[#E5E5E5]">
                <span className="font-mono text-[10px] text-[#666666]">
                  Dynamic tiers: {grp.pricingTiers.map((t) => `${t.participantsCount}→₹${t.pricePerLearner}`).join(' • ')}
                </span>
                {grp.alreadyEnrolled ? (
                  <Button
                    size="sm"
                    variant="secondary"
                    onClick={() => {
                      storageService.leaveGroupClassSession(grp.id, user.id);
                      showToast('Left group cohort; freed seat checked against Waiting List.');
                      bump();
                    }}
                  >
                    LEAVE GROUP
                  </Button>
                ) : grp.status === 'Full' || grp.remainingSeats === 0 ? (
                  <Button
                    size="sm"
                    variant="secondary"
                    onClick={() => {
                      try {
                        const wl = storageService.joinWaitlist({
                          targetType: 'group',
                          teacherId: grp.teacherId,
                          learnerId: user.id,
                          skill: grp.skill,
                          scheduledDate: grp.scheduledDate,
                          startTime: grp.startTime,
                          endTime: grp.endTime,
                          groupSessionId: grp.id,
                        });
                        showToast(`Joined group waiting list (#${wl.position})!`, 'success');
                        bump();
                      } catch (e: any) {
                        showToast(e.message, 'error');
                      }
                    }}
                  >
                    GROUP FULL • JOIN WAITLIST
                  </Button>
                ) : (
                  <Button
                    size="sm"
                    variant="learner"
                    icon={<Users className="w-3.5 h-3.5" />}
                    onClick={() => {
                      try {
                        const res = storageService.joinGroupClassSession(grp.id, user.id);
                        showToast(`Joined group at ₹${res.pricePaid}!`, 'success');
                        bump();
                      } catch (e: any) {
                        showToast(e.message, 'error');
                      }
                    }}
                  >
                    JOIN AT ₹{grp.currentPrice}
                  </Button>
                )}
              </div>
            </div>
          ))}

          {/* Other skill levels expandable */}
          {allGroups.filter((g) => g.level !== userLevel && g.status !== 'Cancelled').length > 0 && (
            <div className="border border-[#E5E5E5] bg-[#F7F7F7] p-3">
              <button
                type="button"
                onClick={() => setShowOtherLevels((p) => !p)}
                className="w-full flex items-center justify-between text-xs font-mono text-[#555555]"
              >
                <span>
                  + {allGroups.filter((g) => g.level !== userLevel && g.status !== 'Cancelled').length} cohorts in other skill levels (kept separate from {userLevel})
                </span>
                <span className="font-bold text-[#111111]">{showOtherLevels ? 'HIDE −' : 'VIEW'}</span>
              </button>
              {showOtherLevels && (
                <div className="mt-2 space-y-1.5">
                  {allGroups
                    .filter((g) => g.level !== userLevel && g.status !== 'Cancelled')
                    .map((og) => (
                      <div key={og.id} className="p-2 bg-white border border-[#E5E5E5] flex items-center justify-between text-xs font-mono">
                        <span>{og.topic} ({og.level})</span>
                        <span>{og.scheduledDate}</span>
                      </div>
                    ))}
                </div>
              )}
            </div>
          )}
        </div>
      )}

      {/* TAB 3: SMART WAITING LIST OFFERS & NEARBY ALTERNATIVES */}
      {subTab === 'waitlist' && (
        <div className="space-y-4">
          {waitlistEntries.length === 0 ? (
            <p className="font-sans text-sm text-[#666666]">You are not on any waiting list queues currently.</p>
          ) : (
            waitlistEntries.map((w) => {
              const alts = storageService.getNearbyAlternativeSlots(w.teacherId, w.scheduledDate, 3);
              return (
                <div key={w.id} className="p-4 border border-[#111111] bg-white space-y-2.5">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <div className="flex items-center gap-2 mb-1">
                        <StatusPill status={w.status} />
                        <span className="font-mono text-xs font-bold text-[#111111]">
                          QUEUE #{w.position} • {w.targetType.toUpperCase()}
                        </span>
                      </div>
                      <p className="font-sans text-sm font-bold text-[#111111]">
                        {w.groupTopic || `${w.skill} with ${w.teacherName}`}
                      </p>
                      <p className="font-mono text-xs text-[#555555]">
                        {w.scheduledDate} • {w.timeSlot}
                        {w.offerDeadline && ` • Deadline: ${new Date(w.offerDeadline).toLocaleString('en-IN')}`}
                      </p>
                    </div>

                    {w.status === 'Offered' && (
                      <div className="flex flex-wrap gap-2">
                        <Button
                          size="sm"
                          variant="learner"
                          icon={<CheckCircle2 className="w-3.5 h-3.5" />}
                          onClick={() => {
                            try {
                              storageService.respondToWaitlistOffer(w.id, user.id, 'accept');
                              showToast('Waitlist slot claimed & confirmed atomically!', 'success');
                              bump();
                            } catch (e: any) {
                              showToast(e.message, 'error');
                              bump();
                            }
                          }}
                        >
                          ACCEPT & CLAIM SEAT
                        </Button>
                        <Button
                          size="sm"
                          variant="secondary"
                          icon={<XCircle className="w-3.5 h-3.5" />}
                          onClick={() => {
                            const res = storageService.respondToWaitlistOffer(w.id, user.id, 'decline');
                            showToast(
                              res.cascadedTo
                                ? `Declined. Slot automatically offered to queue #${res.cascadedTo.position}!`
                                : 'Declined waitlist offer.'
                            );
                            bump();
                          }}
                        >
                          DECLINE (PASS TO NEXT)
                        </Button>
                      </div>
                    )}
                  </div>

                  {alts.length > 0 && w.status !== 'Accepted' && (
                    <div className="pt-2 border-t border-[#E5E5E5]">
                      <span className="font-mono text-[10px] uppercase text-[#666666] block mb-1">
                        Nearby Open Alternatives with {w.teacherName}:
                      </span>
                      <div className="flex flex-wrap gap-1.5">
                        {alts.map((a) => (
                          <span key={`${a.date}-${a.startTime}`} className="px-2 py-0.5 bg-[#F7F7F7] border border-[#E5E5E5] font-mono text-[10px]">
                            {a.date} • {a.label}
                          </span>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              );
            })
          )}
        </div>
      )}

      {/* TAB 4: STRICTLY ISOLATED PERSONAL PROGRESS REPORTS */}
      {subTab === 'progress' && (
        <div className="space-y-3">
          {progressRecords.length === 0 ? (
            <p className="font-sans text-sm text-[#666666]">
              Your individual teacher feedback & performance milestones will appear here after completed classes.
            </p>
          ) : (
            progressRecords.map((rec) => (
              <div key={rec.id} className="p-4 border border-[#111111] bg-white space-y-2.5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <div className="flex items-center gap-2 mb-1">
                      <StatusPill status={rec.attendance} />
                      <span className="font-mono text-[10px] uppercase px-2 py-0.5 bg-[#D7FF38] border border-[#111111] font-bold">
                        SCORE {rec.performanceScore}/100 • MILESTONE {rec.progressPercent}%
                      </span>
                      {rec.groupSessionId && (
                        <span className="font-mono text-[10px] text-[#8655FF] font-bold">
                          PRIVATE GROUP EVALUATION
                        </span>
                      )}
                    </div>
                    <h4 className="font-sans text-sm font-bold text-[#111111]">
                      {rec.sessionTitle} — {rec.teacherName}
                    </h4>
                    <p className="font-mono text-[10px] text-[#666666]">
                      {rec.skill} ({rec.level}) • {rec.sessionDate} • {rec.practicalPerformance}
                    </p>
                  </div>
                </div>

                <div className="w-full h-2 bg-[#E5E5E5]">
                  <div className="h-full bg-[#8655FF]" style={{ width: `${rec.progressPercent}%` }} />
                </div>

                <p className="font-sans text-xs text-[#222222] bg-[#F7F7F7] p-2.5 border border-[#E5E5E5]">
                  <strong>Feedback:</strong> {rec.teacherFeedback}
                </p>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 font-mono text-[10px]">
                  <div className="p-2 border border-[#E5E5E5]">
                    <strong className="block uppercase text-[#111111]">Topics Covered</strong>
                    {rec.topicsCovered.join(', ') || '—'}
                  </div>
                  <div className="p-2 border border-[#E5E5E5]">
                    <strong className="block uppercase text-amber-800">Areas to Improve</strong>
                    {rec.areasForImprovement.join(', ') || '—'}
                  </div>
                  <div className="p-2 border border-[#E5E5E5]">
                    <strong className="block uppercase text-[#8655FF]">Next Goals</strong>
                    {rec.nextGoals.join(', ') || '—'}
                  </div>
                </div>
              </div>
            ))
          )}
        </div>
      )}

      {/* TAB 5: POST-CLASS QUIZZES */}
      {subTab === 'quizzes' && (
        <div className="space-y-3">
          {assignedQuizzes.length === 0 ? (
            <p className="font-sans text-sm text-[#666666]">
              No post-class quizzes assigned to your account yet. Teachers publish quizzes after marking sessions Completed.
            </p>
          ) : (
            assignedQuizzes.map(({ quiz, myAttempt }) => (
              <div key={quiz.id} className="p-4 border border-[#111111] bg-[#F7F7F7] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div>
                  <div className="flex flex-wrap items-center gap-2 mb-1">
                    <StatusPill status={myAttempt.status} />
                    <span className="font-mono text-[10px] uppercase text-[#666666]">
                      {quiz.skill} • Due {quiz.deadline} • {quiz.durationMinutes} mins
                    </span>
                  </div>
                  <h4 className="font-anton text-lg uppercase text-[#111111]">{quiz.title}</h4>
                  <p className="font-mono text-xs text-[#555555]">
                    From: {quiz.classTopic} ({quiz.teacherName})
                    {(myAttempt.status === 'Submitted' || myAttempt.status === 'Evaluated') &&
                      ` • Score: ${myAttempt.totalScore}/${myAttempt.maxScore} (${myAttempt.percentage}%)`}
                  </p>
                </div>

                <Button
                  size="sm"
                  variant={myAttempt.status === 'Not Started' || myAttempt.status === 'In Progress' ? 'learner' : 'secondary'}
                  icon={<Award className="w-4 h-4" />}
                  onClick={() => setActiveQuizItem({ quiz, myAttempt })}
                >
                  {myAttempt.status === 'Not Started'
                    ? 'START QUIZ'
                    : myAttempt.status === 'In Progress'
                    ? 'RESUME QUIZ'
                    : 'VIEW RESULTS & EXPLANATIONS'}
                </Button>
              </div>
            ))
          )}
        </div>
      )}

      {activeQuizItem && (
        <LearnerQuizRunnerModal
          quiz={activeQuizItem.quiz}
          attempt={activeQuizItem.myAttempt}
          learnerId={user.id}
          isOpen={Boolean(activeQuizItem)}
          onClose={() => setActiveQuizItem(null)}
          onUpdated={() => {
            bump();
            const updatedList = storageService.getPostClassQuizzesForLearner(user.id);
            const found = updatedList.find((x) => x.quiz.id === activeQuizItem.quiz.id);
            if (found) setActiveQuizItem(found);
          }}
        />
      )}
    </Card>
  );
};
