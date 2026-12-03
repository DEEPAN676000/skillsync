import React, { useMemo, useState } from 'react';
import {
  Calendar,
  Clock,
  Users,
  Plus,
  Trash2,
  CheckCircle2,
  XCircle,
  BookOpen,
  Award,
  TrendingUp,
  Layers,
} from 'lucide-react';
import { Card } from '../common/Card.js';
import { Button } from '../common/Button.js';
import { StatusPill } from '../common/StatusPill.js';
import { Tabs } from '../common/Tabs.js';
import { PostClassQuizBuilderModal } from '../quiz/PostClassQuizModal.js';
import {
  DynamicPricingTier,
  SkillLevel,
  User,
} from '../../types/index.js';
import { storageService } from '../../services/storageService.js';
import { useToast } from '../../context/ToastContext.js';

interface TeacherModulesPanelProps {
  user: User;
  onRefresh: () => void;
  controlledView?: 'schedule' | 'groups' | 'availability' | 'progress' | 'quizzes';
}

export const TeacherModulesPanel: React.FC<TeacherModulesPanelProps> = ({
  user,
  onRefresh,
  controlledView,
}) => {
  const { showToast } = useToast();
  const [internalTab, setInternalTab] = useState<'schedule' | 'groups' | 'availability' | 'progress' | 'quizzes'>('schedule');
  const subTab = controlledView || internalTab;
  const setSubTab = setInternalTab;
  const [showCreateGroup, setShowCreateGroup] = useState(false);
  const [showProgressForm, setShowProgressForm] = useState(false);
  const [showWaitlistQueue, setShowWaitlistQueue] = useState(false);
  const [tick, setTick] = useState(0);
  const bump = () => {
    setTick((t) => t + 1);
    onRefresh();
  };

  const bookings = useMemo(() => storageService.getClassBookingsForTeacher(user.id), [user.id, tick]);
  const groups = useMemo(() => storageService.getGroupClasses({ teacherId: user.id }), [user.id, tick]);
  const waitlist = useMemo(() => storageService.getWaitlistEntriesForTeacher(user.id), [user.id, tick]);
  const progressRecords = useMemo(() => storageService.getProgressRecordsForTeacher(user.id), [user.id, tick]);
  const quizzes = useMemo(() => storageService.getPostClassQuizzesForTeacher(user.id), [user.id, tick]);
  const subs = useMemo(() => storageService.getSubscriptionsForTeacher(user.id), [user.id, tick]);
  const initConfig = useMemo(() => storageService.getTeacherAvailabilityConfig(user.id), [user.id, tick]);

  // Availability & Package Config Form State
  const [weekdaySlots, setWeekdaySlots] = useState(initConfig.weekdaySlots);
  const [weekendSlots, setWeekendSlots] = useState(initConfig.weekendSlots);
  const [unavailableDates, setUnavailableDates] = useState<string[]>(initConfig.unavailableDates || []);
  const [newBlockedDate, setNewBlockedDate] = useState('');
  const [reschedHours, setReschedHours] = useState(initConfig.rescheduleDeadlineHours || 6);
  const [advanceAmt, setAdvanceAmt] = useState(user.teacherProfile?.advanceAmount ?? 300);
  const [packageClasses, setPackageClasses] = useState(user.teacherProfile?.packageClassesCount ?? 8);
  const [tiers, setTiers] = useState<DynamicPricingTier[]>(
    user.teacherProfile?.defaultGroupPricingTiers || [
      { participantsCount: 1, pricePerLearner: user.teacherProfile?.pricePerClass || 500 },
      { participantsCount: 2, pricePerLearner: 450 },
      { participantsCount: 3, pricePerLearner: 400 },
      { participantsCount: 4, pricePerLearner: 375 },
      { participantsCount: 5, pricePerLearner: 350 },
    ]
  );

  // Create Group Form
  const [grpSkill, setGrpSkill] = useState(user.teacherProfile?.skills[0] || '');
  const [grpTopic, setGrpTopic] = useState('');
  const [grpLevel, setGrpLevel] = useState<SkillLevel>('Beginner');
  const [grpDate, setGrpDate] = useState(() => {
    const d = new Date();
    d.setDate(d.getDate() + 3);
    return d.toISOString().split('T')[0];
  });
  const [grpStart, setGrpStart] = useState('17:00');
  const [grpEnd, setGrpEnd] = useState('18:00');
  const [grpMin, setGrpMin] = useState(2);
  const [grpMax, setGrpMax] = useState(5);
  const [grpIndPrice, setGrpIndPrice] = useState(user.teacherProfile?.pricePerClass || 500);

  // Per-Learner Individual Progress Form
  const knownLearners = useMemo(() => {
    const map = new Map<string, { learnerId: string; learnerName: string; skill: string; level: SkillLevel; bookingId?: string; groupSessionId?: string; sessionTitle: string; sessionDate: string }>();
    bookings.forEach((b) => {
      map.set(`${b.learnerId}_${b.id}`, {
        learnerId: b.learnerId,
        learnerName: b.learnerName,
        skill: b.skill,
        level: b.level,
        bookingId: b.id,
        groupSessionId: b.groupSessionId,
        sessionTitle: b.topic,
        sessionDate: b.scheduledDate,
      });
    });
    groups.forEach((g) => {
      g.enrolledLearners
        .filter((l) => l.status === 'Enrolled')
        .forEach((l) => {
          map.set(`${l.learnerId}_${g.id}`, {
            learnerId: l.learnerId,
            learnerName: l.learnerName,
            skill: g.skill,
            level: g.level,
            bookingId: l.bookingId,
            groupSessionId: g.id,
            sessionTitle: `[GROUP] ${g.topic}`,
            sessionDate: g.scheduledDate,
          });
        });
    });
    return Array.from(map.values());
  }, [bookings, groups]);

  const [selectedLearnerKey, setSelectedLearnerKey] = useState('');
  const [progAttendance, setProgAttendance] = useState<'Present' | 'Absent' | 'Excused'>('Present');
  const [progScore, setProgScore] = useState(85);
  const [progPercent, setProgPercent] = useState(50);
  const [progTopics, setProgTopics] = useState('');
  const [progSkillsDone, setProgSkillsDone] = useState('');
  const [progPractical, setProgPractical] = useState('Strong (4/5)');
  const [progImprove, setProgImprove] = useState('');
  const [progFeedback, setProgFeedback] = useState('');
  const [progGoals, setProgGoals] = useState('');

  // Post-Class Quiz Builder Target + Subjective Evaluation Inputs
  const [quizTarget, setQuizTarget] = useState<{
    type: 'individual' | 'group';
    id: string;
    title: string;
    skill: string;
    date: string;
  } | null>(null);
  const [evalMarks, setEvalMarks] = useState<Record<string, number>>({});
  const [evalFeedbackMap, setEvalFeedbackMap] = useState<Record<string, string>>({});
  const [evalOverallNote, setEvalOverallNote] = useState<Record<string, string>>({});

  const completedClassesForQuiz = useMemo(() => {
    const items: Array<{ type: 'individual' | 'group'; id: string; title: string; skill: string; date: string; learnerLabel: string }> = [];
    groups
      .filter((g) => g.status === 'Completed')
      .forEach((g) =>
        items.push({
          type: 'group',
          id: g.id,
          title: g.topic,
          skill: g.skill,
          date: g.scheduledDate,
          learnerLabel: `${g.enrolledLearners.filter((l) => l.status === 'Enrolled').length} Group Learners`,
        })
      );
    bookings
      .filter((b) => b.status === 'Completed' && b.bookingKind === 'individual')
      .forEach((b) =>
        items.push({
          type: 'individual',
          id: b.id,
          title: b.topic,
          skill: b.skill,
          date: b.scheduledDate,
          learnerLabel: b.learnerName,
        })
      );
    return items;
  }, [groups, bookings]);

  const handleSaveAvailability = () => {
    try {
      storageService.updateTeacherAvailabilityConfig(user.id, {
        weekdaySlots,
        weekendSlots,
        unavailableDates,
        rescheduleDeadlineHours: reschedHours,
        advanceAmount: advanceAmt,
        packageClassesCount: packageClasses,
        defaultGroupPricingTiers: tiers,
      });
      showToast('Multi-slot schedule, blocked dates & package tiers saved!', 'success');
      bump();
    } catch (err: any) {
      showToast(err?.message || 'Save failed.', 'error');
    }
  };

  const handleCreateGroup = () => {
    if (!grpTopic.trim()) return showToast('Enter group topic.', 'error');
    try {
      storageService.createGroupClassSession(user.id, {
        skill: grpSkill || user.teacherProfile?.skills[0] || 'Skill',
        topic: grpTopic.trim(),
        level: grpLevel,
        description: `Curated ${grpLevel} group session with dynamic tier pricing.`,
        scheduledDate: grpDate,
        startTime: grpStart,
        endTime: grpEnd,
        minParticipants: grpMin,
        maxCapacity: grpMax,
        individualPrice: grpIndPrice,
        pricingTiers: tiers.slice(0, grpMax),
      });
      showToast('Group session created and published!', 'success');
      setGrpTopic('');
      bump();
    } catch (err: any) {
      showToast(err?.message || 'Could not create group.', 'error');
    }
  };

  const handleSaveLearnerProgress = () => {
    const picked = knownLearners.find((k) => `${k.learnerId}_${k.bookingId || k.groupSessionId}` === selectedLearnerKey) || knownLearners[0];
    if (!picked) return showToast('No enrolled learner/session selected.', 'error');
    if (!progFeedback.trim()) return showToast('Enter personalized feedback for this learner.', 'error');
    try {
      storageService.upsertStudentProgressRecord(user.id, {
        learnerId: picked.learnerId,
        skill: picked.skill,
        level: picked.level,
        bookingId: picked.bookingId,
        groupSessionId: picked.groupSessionId,
        sessionTitle: picked.sessionTitle,
        sessionDate: picked.sessionDate,
        attendance: progAttendance,
        topicsCovered: progTopics.split(',').map((s) => s.trim()).filter(Boolean),
        skillsCompleted: progSkillsDone.split(',').map((s) => s.trim()).filter(Boolean),
        practicalPerformance: progPractical,
        performanceScore: progScore,
        areasForImprovement: progImprove.split(',').map((s) => s.trim()).filter(Boolean),
        teacherFeedback: progFeedback,
        nextGoals: progGoals.split(',').map((s) => s.trim()).filter(Boolean),
        progressPercent: progPercent,
      });
      showToast(`Saved isolated progress record for ${picked.learnerName}!`, 'success');
      setProgFeedback('');
      bump();
    } catch (err: any) {
      showToast(err?.message || 'Could not save progress.', 'error');
    }
  };

  return (
    <Card className="p-5 sm:p-6 space-y-5 border-[#111111]">
      {!controlledView && (
        <>
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#E5E5E5] pb-3">
            <div>
              <span className="font-mono text-[10px] uppercase tracking-widest text-[#8655FF] font-bold">
                TEACHING WORKSPACE
              </span>
              <h3 className="font-anton text-2xl uppercase text-[#111111]">
                CLASSES, GROUPS, AVAILABILITY &amp; QUIZZES
              </h3>
            </div>
          </div>

          <Tabs
            roleTheme="teacher"
            activeTab={subTab}
            onChange={(id) => setSubTab(id as any)}
            tabs={[
              { id: 'schedule', label: 'Class Bookings & Reschedules', count: bookings.length },
              { id: 'groups', label: 'Group Cohorts', count: groups.length },
              { id: 'availability', label: 'Availability & Tiers' },
              { id: 'progress', label: 'Per-Learner Progress', count: progressRecords.length },
              { id: 'quizzes', label: 'Post-Class Quizzes', count: quizzes.length },
            ]}
          />
        </>
      )}

      {/* TAB 1: CLASS BOOKINGS, RESCHEDULES & WAITLIST */}
      {subTab === 'schedule' && (
        <div className="space-y-4">
          {bookings.length === 0 ? (
            <p className="font-sans text-sm text-[#666666]">No flexible class bookings yet.</p>
          ) : (
            bookings.map((bk) => (
              <div key={bk.id} className="p-4 border border-[#111111] bg-[#F7F7F7] flex flex-col lg:flex-row lg:items-center justify-between gap-3">
                <div className="space-y-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <StatusPill status={bk.status} />
                    <span className="px-2 py-0.5 bg-[#111111] text-[#D7FF38] font-mono text-[10px] uppercase font-bold">
                      {bk.scheduleType.replace('_', ' ')}
                    </span>
                    <span className="px-2 py-0.5 bg-white border border-[#111111] font-mono text-[10px] uppercase">
                      {bk.bookingKind} • {bk.level}
                    </span>
                  </div>
                  <p className="font-sans text-sm font-bold text-[#111111]">
                    {bk.topic} — {bk.learnerName}
                  </p>
                  <p className="font-mono text-xs text-[#555555]">
                    {bk.scheduledDate} • {bk.timeSlot} • Attendance: {bk.attendanceStatus || 'Pending'}
                  </p>

                  {bk.status === 'Reschedule Requested' && bk.rescheduleRequest && (
                    <div className="mt-2 p-2.5 border border-[#8655FF] bg-white text-xs space-y-1">
                      <p className="font-mono font-bold text-[#8655FF] uppercase">
                        Reschedule Proposed: {bk.rescheduleRequest.proposedDate} ({bk.rescheduleRequest.proposedTimeSlot})
                      </p>
                      <p className="font-sans text-[#444444]">Reason: {bk.rescheduleRequest.reason}</p>
                    </div>
                  )}
                </div>

                <div className="flex flex-wrap gap-2">
                  {bk.status === 'Reschedule Requested' && (
                    <>
                      <Button
                        size="sm"
                        variant="teacher"
                        icon={<CheckCircle2 className="w-3.5 h-3.5" />}
                        onClick={() => {
                          try {
                            storageService.respondRescheduleRequest(bk.id, 'accept');
                            showToast('Reschedule accepted; old slot released to Waitlist!', 'success');
                            bump();
                          } catch (e: any) {
                            showToast(e.message, 'error');
                          }
                        }}
                      >
                        ACCEPT RESCHEDULE
                      </Button>
                      <Button
                        size="sm"
                        variant="danger"
                        icon={<XCircle className="w-3.5 h-3.5" />}
                        onClick={() => {
                          storageService.respondRescheduleRequest(bk.id, 'decline');
                          showToast('Reschedule declined; original slot kept.');
                          bump();
                        }}
                      >
                        DECLINE
                      </Button>
                    </>
                  )}
                  {bk.status === 'Confirmed' && (
                    <>
                      <Button
                        size="sm"
                        variant="teacher"
                        onClick={() => {
                          storageService.markClassBookingCompleted(bk.id, 'Present');
                          showToast('Marked Completed (Present). You can now assign a Post-Class Quiz!', 'success');
                          bump();
                        }}
                      >
                        MARK COMPLETED
                      </Button>
                      <Button
                        size="sm"
                        variant="secondary"
                        onClick={() => {
                          storageService.cancelClassBooking(bk.id, 'Cancelled by teacher');
                          showToast('Cancelled & checked Smart Waitlist.');
                          bump();
                        }}
                      >
                        CANCEL
                      </Button>
                    </>
                  )}
                  {bk.status === 'Completed' && bk.bookingKind === 'individual' && (
                    <Button
                      size="sm"
                      variant="primary"
                      icon={<BookOpen className="w-3.5 h-3.5" />}
                      onClick={() =>
                        setQuizTarget({
                          type: 'individual',
                          id: bk.id,
                          title: bk.topic,
                          skill: bk.skill,
                          date: bk.scheduledDate,
                        })
                      }
                    >
                      CREATE POST-CLASS QUIZ
                    </Button>
                  )}
                </div>
              </div>
            ))
          )}

          {/* Smart Waitlist Queue (Collapsible) */}
          <div className="border-t border-[#E5E5E5] pt-3">
            <button
              type="button"
              onClick={() => setShowWaitlistQueue((prev) => !prev)}
              className="flex items-center justify-between w-full font-mono text-xs uppercase font-bold text-[#111111] py-1"
            >
              <span>Waiting List Queue ({waitlist.length})</span>
              <span className="text-[#8655FF]">{showWaitlistQueue ? 'HIDE −' : 'EXPAND +'}</span>
            </button>
            {showWaitlistQueue && (
              <div className="mt-2">
                {waitlist.length === 0 ? (
                  <p className="font-sans text-xs text-[#666666]">No active waiting list entries.</p>
                ) : (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                    {waitlist.map((w) => (
                      <div key={w.id} className="p-3 border border-[#E5E5E5] bg-white flex items-center justify-between gap-2">
                        <div>
                          <p className="font-mono text-xs font-bold text-[#111111]">
                            #{w.position} {w.learnerName} ({w.targetType.toUpperCase()})
                          </p>
                          <p className="font-mono text-[10px] text-[#666666]">
                            {w.scheduledDate} • {w.timeSlot}
                          </p>
                        </div>
                        <StatusPill status={w.status} />
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Monthly Package Support Requests */}
          {subs.some((s) => s.packageChangeRequest) && (
            <div className="border-t border-[#E5E5E5] pt-4 space-y-2">
              <h4 className="font-mono text-xs uppercase font-bold text-[#8655FF]">
                // MONTHLY CONTINUITY SUPPORT & TEACHER-SWITCH REQUESTS
              </h4>
              {subs
                .filter((s) => s.packageChangeRequest)
                .map((s) => (
                  <div key={s.id} className="p-3 border border-[#8655FF] bg-[#F7F7F7] flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <p className="font-sans text-xs font-bold text-[#111111]">
                        {s.learnerName} • {s.packageChangeRequest!.type.replace('_', ' ').toUpperCase()}
                      </p>
                      <p className="font-sans text-xs text-[#555555]">Reason: {s.packageChangeRequest!.reason}</p>
                    </div>
                    {s.packageChangeRequest!.status === 'Pending' ? (
                      <div className="flex gap-2">
                        <Button
                          size="sm"
                          variant="teacher"
                          onClick={() => {
                            storageService.resolvePackageChange(s.id, 'approve', 'Approved prorated switch/refund under fair continuity policy.');
                            showToast('Approved continuity adjustment.', 'success');
                            bump();
                          }}
                        >
                          APPROVE FAIR ADJUSTMENT
                        </Button>
                        <Button
                          size="sm"
                          variant="secondary"
                          onClick={() => {
                            storageService.resolvePackageChange(s.id, 'decline', 'Offered alternate schedule flexibility first.');
                            bump();
                          }}
                        >
                          DECLINE
                        </Button>
                      </div>
                    ) : (
                      <StatusPill status={s.packageChangeRequest!.status} />
                    )}
                  </div>
                ))}
            </div>
          )}
        </div>
      )}

      {/* TAB 2: GROUP COHORTS & PROPOSED REVIEW */}
      {subTab === 'groups' && (
        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <p className="font-sans text-xs text-[#555555]">
              Same-level cohorts with automatic uniform dynamic tier pricing as seats fill.
            </p>
            <Button
              size="sm"
              variant={showCreateGroup ? 'secondary' : 'teacher'}
              icon={<Plus className="w-3.5 h-3.5" />}
              onClick={() => setShowCreateGroup((p) => !p)}
            >
              {showCreateGroup ? 'CLOSE FORM' : 'CREATE GROUP COHORT'}
            </Button>
          </div>

          {showCreateGroup && (
            <div className="p-4 border border-[#111111] bg-[#F7F7F7] space-y-3">
              <h4 className="font-mono text-xs uppercase font-bold text-[#8655FF]">
                NEW SAME-LEVEL GROUP COHORT
              </h4>
            <div className="grid grid-cols-1 sm:grid-cols-3 lg:grid-cols-4 gap-2.5">
              <input
                type="text"
                value={grpSkill}
                onChange={(e) => setGrpSkill(e.target.value)}
                placeholder="Skill (e.g. Violin)"
                className="h-9 px-2.5 border border-[#111111] bg-white text-xs"
              />
              <input
                type="text"
                value={grpTopic}
                onChange={(e) => setGrpTopic(e.target.value)}
                placeholder="Cohort Topic Title"
                className="sm:col-span-2 h-9 px-2.5 border border-[#111111] bg-white text-xs"
              />
              <select
                value={grpLevel}
                onChange={(e) => setGrpLevel(e.target.value as SkillLevel)}
                className="h-9 px-2.5 border border-[#111111] bg-white text-xs"
              >
                <option value="Beginner">Beginner Only</option>
                <option value="Intermediate">Intermediate Only</option>
                <option value="Advanced">Advanced Only</option>
              </select>
              <input
                type="date"
                value={grpDate}
                onChange={(e) => setGrpDate(e.target.value)}
                className="h-9 px-2.5 border border-[#111111] bg-white text-xs"
              />
              <input
                type="time"
                value={grpStart}
                onChange={(e) => setGrpStart(e.target.value)}
                className="h-9 px-2.5 border border-[#111111] bg-white text-xs"
              />
              <input
                type="time"
                value={grpEnd}
                onChange={(e) => setGrpEnd(e.target.value)}
                className="h-9 px-2.5 border border-[#111111] bg-white text-xs"
              />
              <div className="flex gap-2">
                <input
                  type="number"
                  min={2}
                  max={10}
                  value={grpMax}
                  onChange={(e) => setGrpMax(Number(e.target.value))}
                  title="Max Capacity"
                  className="w-1/2 h-9 px-2 border border-[#111111] bg-white text-xs"
                />
                <input
                  type="number"
                  min={100}
                  value={grpIndPrice}
                  onChange={(e) => setGrpIndPrice(Number(e.target.value))}
                  title="1-on-1 Base Price"
                  className="w-1/2 h-9 px-2 border border-[#111111] bg-white text-xs"
                />
              </div>
            </div>
            <Button size="sm" variant="teacher" onClick={handleCreateGroup} icon={<Users className="w-3.5 h-3.5" />}>
              PUBLISH GROUP COHORT
            </Button>
          </div>
          )}

          {/* Existing Teacher Group Classes */}
          <div className="space-y-3">
            {groups.map((grp) => {
              const enrolled = grp.enrolledLearners.filter((l) => l.status === 'Enrolled');
              const currPrice = storageService.calculateDynamicGroupPrice(
                grp.individualPrice,
                grp.pricingTiers,
                Math.max(1, enrolled.length)
              ).currentPrice;

              return (
                <div key={grp.id} className="p-4 border border-[#111111] bg-white space-y-2.5">
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <div>
                      <div className="flex flex-wrap items-center gap-2 mb-1">
                        <StatusPill status={grp.status} />
                        <span className="px-2 py-0.5 bg-[#111111] text-[#D7FF38] font-mono text-[10px] font-bold">
                          {grp.level.toUpperCase()}
                        </span>
                        <span className="font-mono text-xs text-[#666666]">
                          {enrolled.length}/{grp.maxCapacity} seats • Current Uniform Rate ₹{currPrice}
                        </span>
                      </div>
                      <h4 className="font-anton text-lg uppercase text-[#111111]">{grp.topic}</h4>
                      <p className="font-mono text-xs text-[#555555]">
                        {grp.scheduledDate} • {grp.timeSlot}
                      </p>
                    </div>

                    <div className="flex flex-wrap gap-2">
                      {grp.status === 'Proposed' && (
                        <>
                          <Button
                            size="sm"
                            variant="teacher"
                            onClick={() => {
                              storageService.reviewProposedGroup(grp.id, 'approve');
                              showToast('Proposed group approved & opened!', 'success');
                              bump();
                            }}
                          >
                            APPROVE GROUP
                          </Button>
                          <Button
                            size="sm"
                            variant="danger"
                            onClick={() => {
                              storageService.reviewProposedGroup(grp.id, 'decline');
                              bump();
                            }}
                          >
                            DECLINE
                          </Button>
                        </>
                      )}
                      {(grp.status === 'Scheduled' || grp.status === 'Full') && (
                        <Button
                          size="sm"
                          variant="teacher"
                          onClick={() => {
                            storageService.completeGroupClassSession(grp.id);
                            showToast('Group marked Completed! Assign separate per-learner progress or group quiz.', 'success');
                            bump();
                          }}
                        >
                          MARK GROUP COMPLETED
                        </Button>
                      )}
                      {grp.status === 'Completed' && (
                        <Button
                          size="sm"
                          variant="primary"
                          icon={<BookOpen className="w-3.5 h-3.5" />}
                          onClick={() =>
                            setQuizTarget({
                              type: 'group',
                              id: grp.id,
                              title: grp.topic,
                              skill: grp.skill,
                              date: grp.scheduledDate,
                            })
                          }
                        >
                          PUBLISH GROUP QUIZ
                        </Button>
                      )}
                    </div>
                  </div>

                  {enrolled.length > 0 && (
                    <div className="flex flex-wrap gap-2 pt-2 border-t border-[#E5E5E5]">
                      {enrolled.map((e) => (
                        <span key={e.learnerId} className="px-2.5 py-1 bg-[#F7F7F7] border border-[#E5E5E5] font-mono text-[11px] text-[#111111]">
                          {e.learnerName} • ₹{e.pricePaid} • {e.attendance}
                        </span>
                      ))}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* TAB 3: MULTI-SLOT AVAILABILITY, BLOCKED DATES & DYNAMIC TIERS */}
      {subTab === 'availability' && (
        <div className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="p-4 border border-[#111111] bg-[#F7F7F7] space-y-2.5">
              <div className="flex items-center justify-between">
                <h4 className="font-mono text-xs font-bold uppercase text-[#111111]">Weekday Multi-Slots (Mon–Fri)</h4>
                <Button
                  size="sm"
                  variant="secondary"
                  onClick={() =>
                    setWeekdaySlots((prev) => [
                      ...prev,
                      { id: `wd_${Date.now()}`, startTime: '14:00', endTime: '16:00' },
                    ])
                  }
                  icon={<Plus className="w-3 h-3" />}
                >
                  ADD SLOT
                </Button>
              </div>
              {weekdaySlots.map((slot, idx) => (
                <div key={slot.id} className="flex items-center gap-2">
                  <input
                    type="time"
                    value={slot.startTime}
                    onChange={(e) =>
                      setWeekdaySlots((prev) =>
                        prev.map((s, i) => (i === idx ? { ...s, startTime: e.target.value } : s))
                      )
                    }
                    className="h-8 px-2 border border-[#111111] bg-white text-xs"
                  />
                  <span className="font-mono text-xs">to</span>
                  <input
                    type="time"
                    value={slot.endTime}
                    onChange={(e) =>
                      setWeekdaySlots((prev) =>
                        prev.map((s, i) => (i === idx ? { ...s, endTime: e.target.value } : s))
                      )
                    }
                    className="h-8 px-2 border border-[#111111] bg-white text-xs"
                  />
                  {weekdaySlots.length > 1 && (
                    <button
                      type="button"
                      onClick={() => setWeekdaySlots((prev) => prev.filter((_, i) => i !== idx))}
                      className="text-red-600 p-1"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>
              ))}
            </div>

            <div className="p-4 border border-[#111111] bg-[#F7F7F7] space-y-2.5">
              <div className="flex items-center justify-between">
                <h4 className="font-mono text-xs font-bold uppercase text-[#111111]">Weekend Slots (Sat–Sun)</h4>
                <Button
                  size="sm"
                  variant="secondary"
                  onClick={() =>
                    setWeekendSlots((prev) => [
                      ...prev,
                      { id: `we_${Date.now()}`, startTime: '15:00', endTime: '18:00' },
                    ])
                  }
                  icon={<Plus className="w-3 h-3" />}
                >
                  ADD SLOT
                </Button>
              </div>
              {weekendSlots.map((slot, idx) => (
                <div key={slot.id} className="flex items-center gap-2">
                  <input
                    type="time"
                    value={slot.startTime}
                    onChange={(e) =>
                      setWeekendSlots((prev) =>
                        prev.map((s, i) => (i === idx ? { ...s, startTime: e.target.value } : s))
                      )
                    }
                    className="h-8 px-2 border border-[#111111] bg-white text-xs"
                  />
                  <span className="font-mono text-xs">to</span>
                  <input
                    type="time"
                    value={slot.endTime}
                    onChange={(e) =>
                      setWeekendSlots((prev) =>
                        prev.map((s, i) => (i === idx ? { ...s, endTime: e.target.value } : s))
                      )
                    }
                    className="h-8 px-2 border border-[#111111] bg-white text-xs"
                  />
                </div>
              ))}

              <div className="pt-2 border-t border-[#E5E5E5] space-y-1.5">
                <label className="block font-mono text-[10px] uppercase font-bold text-[#111111]">
                  Mark Specific Dates Unavailable
                </label>
                <div className="flex gap-2">
                  <input
                    type="date"
                    value={newBlockedDate}
                    onChange={(e) => setNewBlockedDate(e.target.value)}
                    className="h-8 px-2 border border-[#111111] bg-white text-xs"
                  />
                  <Button
                    size="sm"
                    variant="secondary"
                    onClick={() => {
                      if (!newBlockedDate) return;
                      if (!unavailableDates.includes(newBlockedDate)) {
                        setUnavailableDates((prev) => [...prev, newBlockedDate]);
                      }
                      setNewBlockedDate('');
                    }}
                  >
                    BLOCK DATE
                  </Button>
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {unavailableDates.map((d) => (
                    <span key={d} className="px-2 py-0.5 bg-red-100 border border-red-300 font-mono text-[10px] text-red-800 inline-flex items-center gap-1">
                      {d}
                      <button
                        type="button"
                        onClick={() => setUnavailableDates((prev) => prev.filter((x) => x !== d))}
                      >
                        ×
                      </button>
                    </span>
                  ))}
                </div>
              </div>
            </div>
          </div>

          {/* Monthly Continuity Advance + Group Pricing Tiers */}
          <div className="p-4 border border-[#111111] bg-white space-y-3">
            <h4 className="font-mono text-xs font-bold uppercase text-[#8655FF]">
              MONTHLY PACKAGE ADVANCE & DYNAMIC GROUP PRICING TIERS
            </h4>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div>
                <label className="block font-mono text-[10px] uppercase font-bold mb-1">
                  Advance Fee (₹ • Simulated)
                </label>
                <input
                  type="number"
                  min={50}
                  value={advanceAmt}
                  onChange={(e) => setAdvanceAmt(Number(e.target.value))}
                  className="w-full h-9 px-2.5 border border-[#111111] text-xs"
                />
              </div>
              <div>
                <label className="block font-mono text-[10px] uppercase font-bold mb-1">
                  Classes Included / Month
                </label>
                <input
                  type="number"
                  min={2}
                  value={packageClasses}
                  onChange={(e) => setPackageClasses(Number(e.target.value))}
                  className="w-full h-9 px-2.5 border border-[#111111] text-xs"
                />
              </div>
              <div>
                <label className="block font-mono text-[10px] uppercase font-bold mb-1">
                  Reschedule Deadline (Hours Prior)
                </label>
                <input
                  type="number"
                  min={1}
                  value={reschedHours}
                  onChange={(e) => setReschedHours(Number(e.target.value))}
                  className="w-full h-9 px-2.5 border border-[#111111] text-xs"
                />
              </div>
            </div>

            <div className="flex flex-wrap gap-2">
              {tiers.map((t, idx) => (
                <div key={t.participantsCount} className="p-2 border border-[#E5E5E5] bg-[#F7F7F7]">
                  <span className="block font-mono text-[10px] font-bold">
                    {t.participantsCount} Learner{t.participantsCount > 1 ? 's' : ''} (₹)
                  </span>
                  <input
                    type="number"
                    min={50}
                    value={t.pricePerLearner}
                    onChange={(e) =>
                      setTiers((prev) =>
                        prev.map((item, i) =>
                          i === idx ? { ...item, pricePerLearner: Number(e.target.value) } : item
                        )
                      )
                    }
                    className="w-20 h-8 px-1.5 border border-[#111111] bg-white text-xs mt-1"
                  />
                </div>
              ))}
            </div>

            <Button variant="teacher" onClick={handleSaveAvailability}>
              SAVE AVAILABILITY & PACKAGE RULES
            </Button>
          </div>
        </div>
      )}

      {/* TAB 4: PER-LEARNER INDIVIDUAL PROGRESS TRACKER */}
      {subTab === 'progress' && (
        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <p className="font-sans text-xs text-[#555555]">
              Separate per-student performance logs &amp; attendance (never shared across peers in group classes).
            </p>
            <Button
              size="sm"
              variant={showProgressForm ? 'secondary' : 'teacher'}
              icon={<Plus className="w-3.5 h-3.5" />}
              onClick={() => setShowProgressForm((p) => !p)}
            >
              {showProgressForm ? 'CLOSE REPORT FORM' : 'LOG LEARNER PROGRESS'}
            </Button>
          </div>

          {showProgressForm && (
            <div className="p-4 border border-[#111111] bg-[#F7F7F7] space-y-3">
              <h4 className="font-mono text-xs font-bold uppercase text-[#8655FF]">
                RECORD INDIVIDUAL PERFORMANCE
              </h4>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
              <select
                value={selectedLearnerKey}
                onChange={(e) => setSelectedLearnerKey(e.target.value)}
                className="sm:col-span-2 h-9 px-2.5 border border-[#111111] bg-white text-xs"
              >
                <option value="">-- Select Learner & Class Session --</option>
                {knownLearners.map((k) => {
                  const key = `${k.learnerId}_${k.bookingId || k.groupSessionId}`;
                  return (
                    <option key={key} value={key}>
                      {k.learnerName} — {k.sessionTitle} ({k.sessionDate})
                    </option>
                  );
                })}
              </select>
              <select
                value={progAttendance}
                onChange={(e) => setProgAttendance(e.target.value as any)}
                className="h-9 px-2.5 border border-[#111111] bg-white text-xs"
              >
                <option value="Present">Attendance: Present</option>
                <option value="Absent">Attendance: Absent</option>
                <option value="Excused">Attendance: Excused</option>
              </select>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
              <input
                type="text"
                value={progTopics}
                onChange={(e) => setProgTopics(e.target.value)}
                placeholder="Topics Covered (comma separated)"
                className="h-9 px-2.5 border border-[#111111] bg-white text-xs"
              />
              <input
                type="text"
                value={progSkillsDone}
                onChange={(e) => setProgSkillsDone(e.target.value)}
                placeholder="Skills Completed"
                className="h-9 px-2.5 border border-[#111111] bg-white text-xs"
              />
              <input
                type="text"
                value={progImprove}
                onChange={(e) => setProgImprove(e.target.value)}
                placeholder="Areas Needing Improvement"
                className="h-9 px-2.5 border border-[#111111] bg-white text-xs"
              />
              <input
                type="text"
                value={progPractical}
                onChange={(e) => setProgPractical(e.target.value)}
                placeholder="Practical Performance Label"
                className="h-9 px-2.5 border border-[#111111] bg-white text-xs"
              />
              <input
                type="number"
                min={0}
                max={100}
                value={progScore}
                onChange={(e) => setProgScore(Number(e.target.value))}
                placeholder="Score (0-100)"
                className="h-9 px-2.5 border border-[#111111] bg-white text-xs"
              />
              <input
                type="number"
                min={0}
                max={100}
                value={progPercent}
                onChange={(e) => setProgPercent(Number(e.target.value))}
                placeholder="Milestone %"
                className="h-9 px-2.5 border border-[#111111] bg-white text-xs"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              <textarea
                rows={2}
                value={progFeedback}
                onChange={(e) => setProgFeedback(e.target.value)}
                placeholder="Individualized teacher feedback..."
                className="p-2.5 border border-[#111111] bg-white text-xs"
              />
              <textarea
                rows={2}
                value={progGoals}
                onChange={(e) => setProgGoals(e.target.value)}
                placeholder="Next goals (comma separated)..."
                className="p-2.5 border border-[#111111] bg-white text-xs"
              />
            </div>

            <Button size="sm" variant="teacher" onClick={handleSaveLearnerProgress} icon={<TrendingUp className="w-3.5 h-3.5" />}>
              SAVE INDIVIDUAL LEARNER REPORT
            </Button>
          </div>
          )}

          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {progressRecords.map((rec) => (
              <div key={rec.id} className="p-4 border border-[#111111] bg-white space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-sans text-sm font-bold text-[#111111]">
                    {rec.learnerName} ({rec.skill})
                  </span>
                  <StatusPill status={rec.attendance} />
                </div>
                <p className="font-mono text-[10px] text-[#666666]">
                  {rec.sessionTitle} • {rec.sessionDate} • Score: {rec.performanceScore}/100 ({rec.progressPercent}%)
                </p>
                <p className="font-sans text-xs text-[#333333]">{rec.teacherFeedback}</p>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* TAB 5: POST-CLASS QUIZZES & MANUAL SUBJECTIVE EVALUATION */}
      {subTab === 'quizzes' && (
        <div className="space-y-4">
          <div className="p-4 border border-[#111111] bg-[#F7F7F7] space-y-2.5">
            <h4 className="font-mono text-xs font-bold uppercase text-[#8655FF]">
              COMPLETED CLASSES ELIGIBLE FOR POST-CLASS QUIZ
            </h4>
            {completedClassesForQuiz.length === 0 ? (
              <p className="font-sans text-xs text-[#666666]">Mark any class Completed first to unlock quiz publishing.</p>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                {completedClassesForQuiz.map((item) => (
                  <div key={`${item.type}_${item.id}`} className="p-3 border border-[#111111] bg-white flex items-center justify-between gap-2">
                    <div>
                      <p className="font-sans text-xs font-bold text-[#111111]">{item.title}</p>
                      <p className="font-mono text-[10px] text-[#666666]">
                        {item.date} • {item.learnerLabel}
                      </p>
                    </div>
                    <Button
                      size="sm"
                      variant="primary"
                      onClick={() => setQuizTarget(item)}
                      icon={<Award className="w-3.5 h-3.5" />}
                    >
                      CREATE QUIZ
                    </Button>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="space-y-3">
            {quizzes.map((quiz) => (
              <div key={quiz.id} className="p-4 border border-[#111111] bg-white space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <h4 className="font-anton text-lg uppercase text-[#111111]">{quiz.title}</h4>
                    <p className="font-mono text-[10px] text-[#666666]">
                      Class: {quiz.classTopic} • Due {quiz.deadline} • Assigned to {quiz.assignedLearnerIds.length} learner(s)
                    </p>
                  </div>
                  <span className="px-2 py-0.5 bg-[#F7F7F7] border border-[#111111] font-mono text-[10px]">
                    {quiz.questions.length} Qs
                  </span>
                </div>

                {/* Per-Learner Attempts & Subjective Evaluation */}
                <div className="space-y-2">
                  {quiz.attempts.map((att) => {
                    const subjQs = quiz.questions.filter((q) => q.type === 'subjective');
                    return (
                      <div key={att.id} className="p-3 border border-[#E5E5E5] bg-[#F7F7F7] space-y-2">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <span className="font-sans text-xs font-bold text-[#111111]">
                            {att.learnerName} — Score: {att.totalScore}/{att.maxScore} ({att.percentage}%)
                          </span>
                          <StatusPill status={att.status} />
                        </div>

                        {att.status === 'Submitted' && subjQs.length > 0 && (
                          <div className="p-2.5 border border-[#8655FF] bg-white space-y-2">
                            {subjQs.map((sq) => (
                              <div key={sq.id} className="space-y-1">
                                <p className="font-mono text-[10px] uppercase font-bold text-[#8655FF]">
                                  Subjective Prompt ({sq.marks} pts): {sq.question}
                                </p>
                                <p className="font-sans text-xs bg-[#F7F7F7] p-2 border border-[#E5E5E5]">
                                  Learner Answer: "{att.subjectiveAnswers[sq.id] || '(No response)'}"
                                </p>
                                <div className="flex flex-wrap gap-2">
                                  <input
                                    type="number"
                                    min={0}
                                    max={sq.marks}
                                    value={evalMarks[`${att.id}_${sq.id}`] ?? sq.marks}
                                    onChange={(e) =>
                                      setEvalMarks((p) => ({ ...p, [`${att.id}_${sq.id}`]: Number(e.target.value) }))
                                    }
                                    className="w-24 h-8 px-2 border border-[#111111] text-xs"
                                    placeholder={`0-${sq.marks}`}
                                  />
                                  <input
                                    type="text"
                                    value={evalFeedbackMap[`${att.id}_${sq.id}`] || ''}
                                    onChange={(e) =>
                                      setEvalFeedbackMap((p) => ({ ...p, [`${att.id}_${sq.id}`]: e.target.value }))
                                    }
                                    className="flex-1 h-8 px-2 border border-[#111111] text-xs"
                                    placeholder="Feedback on answer..."
                                  />
                                </div>
                              </div>
                            ))}
                            <div className="flex gap-2">
                              <input
                                type="text"
                                value={evalOverallNote[att.id] || ''}
                                onChange={(e) => setEvalOverallNote((p) => ({ ...p, [att.id]: e.target.value }))}
                                placeholder="Overall quiz evaluation note..."
                                className="flex-1 h-8 px-2 border border-[#111111] text-xs"
                              />
                              <Button
                                size="sm"
                                variant="teacher"
                                onClick={() => {
                                  const scores: Record<string, number> = {};
                                  const fbs: Record<string, string> = {};
                                  subjQs.forEach((sq) => {
                                    scores[sq.id] = evalMarks[`${att.id}_${sq.id}`] ?? sq.marks;
                                    fbs[sq.id] = evalFeedbackMap[`${att.id}_${sq.id}`] || 'Reviewed cleanly.';
                                  });
                                  storageService.evaluatePostClassQuizSubjective(
                                    quiz.id,
                                    att.learnerId,
                                    user.id,
                                    scores,
                                    fbs,
                                    evalOverallNote[att.id] || 'Great effort on post-class review!'
                                  );
                                  showToast(`Evaluated & published final score to ${att.learnerName}!`, 'success');
                                  bump();
                                }}
                              >
                                GRADE & PUBLISH
                              </Button>
                            </div>
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {quizTarget && (
        <PostClassQuizBuilderModal
          teacherId={user.id}
          target={quizTarget}
          isOpen={Boolean(quizTarget)}
          onClose={() => setQuizTarget(null)}
          onCreated={bump}
        />
      )}
    </Card>
  );
};
