import {
  ClassBooking,
  DynamicPricingTier,
  GroupClassSession,
  PostClassQuiz,
  PostClassQuizAttempt,
  PostClassQuizQuestion,
  RoleNotification,
  SchedulingOption,
  SkillLevel,
  StudentProgressRecord,
  TeacherAvailabilityConfig,
  User,
  UserRole,
  WaitlistEntry,
} from '../types';
import { buildDefaultAvailabilityForTeacher, DEFAULT_GROUP_TIERS } from '../mockData/seedModules';

export interface EngineDbContext {
  users: User[];
  demoBookings: any[];
  subscriptions: any[];
  payments: any[];
  notifications: RoleNotification[];
  classBookings: ClassBooking[];
  groupClasses: GroupClassSession[];
  waitlistEntries: WaitlistEntry[];
  studentProgress: StudentProgressRecord[];
  postClassQuizzes: PostClassQuiz[];
  payoutCounter: number;
}

export interface NotifyFn {
  (
    userId: string,
    role: UserRole,
    title: string,
    message: string,
    type: RoleNotification['type'],
    link?: string
  ): void;
}

export const parseTimeMinutes = (hhmm: string): number => {
  const [h, m] = (hhmm || '09:00').split(':').map((n) => parseInt(n, 10));
  return (isNaN(h) ? 9 : h) * 60 + (isNaN(m) ? 0 : m);
};

export const minutesToHHMM = (mins: number): string => {
  const clamped = ((mins % 1440) + 1440) % 1440;
  const h = Math.floor(clamped / 60);
  const m = clamped % 60;
  return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`;
};

export const format12h = (hhmm: string): string => {
  const [hRaw, mRaw] = (hhmm || '09:00').split(':').map((n) => parseInt(n, 10));
  const h = isNaN(hRaw) ? 9 : hRaw;
  const m = isNaN(mRaw) ? 0 : mRaw;
  const suffix = h >= 12 ? 'PM' : 'AM';
  const h12 = h % 12 === 0 ? 12 : h % 12;
  return `${String(h12).padStart(2, '0')}:${String(m).padStart(2, '0')} ${suffix}`;
};

export const formatTimeSlotLabel = (startHHMM: string, endHHMM: string): string =>
  `${format12h(startHHMM)} - ${format12h(endHHMM)} IST`;

export const timesOverlap = (s1: string, e1: string, s2: string, e2: string): boolean => {
  const a1 = parseTimeMinutes(s1);
  const b1 = parseTimeMinutes(e1);
  const a2 = parseTimeMinutes(s2);
  const b2 = parseTimeMinutes(e2);
  return a1 < b2 && a2 < b1;
};

export const getTeacherAvailabilityConfig = (teacherUser: User): TeacherAvailabilityConfig => {
  const tp = teacherUser.teacherProfile;
  if (tp?.availabilityConfig) return tp.availabilityConfig;
  return buildDefaultAvailabilityForTeacher(
    teacherUser.id,
    tp?.startTime || '10:00',
    tp?.endTime || '18:00'
  );
};

export interface CalendarSlotOption {
  startTime: string;
  endTime: string;
  label: string;
  isBooked: boolean;
  conflictReason?: string;
  matchingGroupSessionId?: string;
  matchingGroupTopic?: string;
}

export const getAvailableSlotsForTeacherDate = (
  db: EngineDbContext,
  teacherId: string,
  dateStr: string
): {
  blocked: boolean;
  blockedReason?: string;
  dayType: 'weekday' | 'weekend';
  slots: CalendarSlotOption[];
} => {
  const teacher = db.users.find((u) => u.id === teacherId || u.teacherProfile?.id === teacherId);
  if (!teacher || !teacher.teacherProfile) {
    return { blocked: true, blockedReason: 'Teacher unavailable', dayType: 'weekday', slots: [] };
  }
  const config = getTeacherAvailabilityConfig(teacher);
  const d = new Date(`${dateStr}T12:00:00Z`);
  const dow = d.getUTCDay();
  const isWeekend = dow === 0 || dow === 6;
  const dayType: 'weekday' | 'weekend' = isWeekend ? 'weekend' : 'weekday';

  if (config.unavailableDates?.includes(dateStr)) {
    return {
      blocked: true,
      blockedReason: 'Teacher marked this date as unavailable.',
      dayType,
      slots: [],
    };
  }

  const dayNames = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
  const dayName = dayNames[dow];
  const windows =
    (config.daySpecificSlots && config.daySpecificSlots[dayName]) ||
    (isWeekend ? config.weekendSlots : config.weekdaySlots) ||
    [];

  const duration = teacher.teacherProfile.classDurationMinutes || 60;
  const generated: CalendarSlotOption[] = [];

  for (const win of windows) {
    const startM = parseTimeMinutes(win.startTime);
    const endM = parseTimeMinutes(win.endTime);
    for (let cursor = startM; cursor + duration <= endM; cursor += duration) {
      const s = minutesToHHMM(cursor);
      const e = minutesToHHMM(cursor + duration);
      const label = formatTimeSlotLabel(s, e);

      // Check existing individual class bookings
      const classConflict = (db.classBookings || []).find(
        (b) =>
          b.teacherId === teacher.id &&
          b.bookingKind === 'individual' &&
          b.scheduledDate === dateStr &&
          (b.status === 'Confirmed' || b.status === 'Reschedule Requested' || b.status === 'Waiting Approval') &&
          timesOverlap(s, e, b.startTime, b.endTime)
      );

      // Check active demo bookings overlapping
      const demoConflict = (db.demoBookings || []).find(
        (dm: any) =>
          dm.teacherId === teacher.id &&
          dm.scheduledDate === dateStr &&
          dm.status !== 'Cancelled' &&
          dm.status !== 'Rejected' &&
          dm.timeSlot === label
      );

      // Check active group classes overlapping
      const groupConflict = (db.groupClasses || []).find(
        (g) =>
          g.teacherId === teacher.id &&
          g.scheduledDate === dateStr &&
          g.status !== 'Cancelled' &&
          timesOverlap(s, e, g.startTime, g.endTime)
      );

      let isBooked = false;
      let conflictReason: string | undefined;
      if (classConflict) {
        isBooked = true;
        conflictReason = '1-on-1 Class Booked';
      } else if (demoConflict) {
        isBooked = true;
        conflictReason = 'Demo Reserved';
      } else if (groupConflict) {
        isBooked = true;
        conflictReason =
          groupConflict.status === 'Full'
            ? `Group Class Full (${groupConflict.level})`
            : `Group Cohort Slot (${groupConflict.level})`;
      }

      generated.push({
        startTime: s,
        endTime: e,
        label,
        isBooked,
        conflictReason,
        matchingGroupSessionId: groupConflict?.id,
        matchingGroupTopic: groupConflict?.topic,
      });
    }
  }

  return { blocked: false, dayType, slots: generated };
};

export const getNearbyAlternativeSlots = (
  db: EngineDbContext,
  teacherId: string,
  targetDateStr: string,
  limit = 4
): Array<{ date: string; startTime: string; endTime: string; label: string }> => {
  const results: Array<{ date: string; startTime: string; endTime: string; label: string }> = [];
  const todayStr = new Date().toISOString().split('T')[0];
  const base = new Date(`${targetDateStr}T12:00:00Z`);

  for (let delta = 0; delta <= 10 && results.length < limit; delta++) {
    const offsets = delta === 0 ? [0] : [delta, -delta];
    for (const off of offsets) {
      const cand = new Date(base);
      cand.setUTCDate(cand.getUTCDate() + off);
      const dateStr = cand.toISOString().split('T')[0];
      if (dateStr < todayStr) continue;
      const dayRes = getAvailableSlotsForTeacherDate(db, teacherId, dateStr);
      if (dayRes.blocked) continue;
      for (const s of dayRes.slots) {
        if (!s.isBooked) {
          results.push({ date: dateStr, startTime: s.startTime, endTime: s.endTime, label: s.label });
          if (results.length >= limit) break;
        }
      }
      if (results.length >= limit) break;
    }
  }
  return results;
};

export const calculateDynamicGroupPrice = (
  individualPrice: number,
  pricingTiers: DynamicPricingTier[],
  participantCount: number
): {
  currentPrice: number;
  savingsVsIndividual: number;
  nextTier?: { participantsCount: number; pricePerLearner: number };
} => {
  const sorted = [...(pricingTiers && pricingTiers.length > 0 ? pricingTiers : DEFAULT_GROUP_TIERS)].sort(
    (a, b) => a.participantsCount - b.participantsCount
  );
  const effectiveCount = Math.max(1, participantCount);
  let matched = sorted[0]?.pricePerLearner ?? individualPrice;
  for (const tier of sorted) {
    if (effectiveCount >= tier.participantsCount) {
      matched = Math.min(individualPrice, tier.pricePerLearner);
    }
  }
  const nextTier = sorted.find((t) => t.participantsCount > effectiveCount);
  return {
    currentPrice: matched,
    savingsVsIndividual: Math.max(0, individualPrice - matched),
    nextTier,
  };
};

export const reconcileGroupPricing = (group: GroupClassSession, db: EngineDbContext): number => {
  const active = group.enrolledLearners.filter((l) => l.status === 'Enrolled');
  const { currentPrice } = calculateDynamicGroupPrice(
    group.individualPrice,
    group.pricingTiers,
    Math.max(1, active.length)
  );
  group.enrolledLearners.forEach((participant) => {
    if (participant.status !== 'Enrolled') return;
    const prevPaid = participant.pricePaid;
    participant.reconciledDiff = Number((currentPrice - prevPaid).toFixed(2));
    participant.pricePaid = currentPrice;
    const linkedBooking = db.classBookings.find((b) => b.id === participant.bookingId);
    if (linkedBooking) {
      linkedBooking.reconciledDifference = participant.reconciledDiff;
      linkedBooking.pricePaid = currentPrice;
    }
  });
  return currentPrice;
};

const assertNoLearnerConflict = (
  db: EngineDbContext,
  learnerId: string,
  dateStr: string,
  startTime: string,
  endTime: string,
  ignoreBookingId?: string
) => {
  const conflict = db.classBookings.find(
    (b) =>
      b.id !== ignoreBookingId &&
      b.learnerId === learnerId &&
      b.scheduledDate === dateStr &&
      (b.status === 'Confirmed' || b.status === 'Reschedule Requested') &&
      timesOverlap(startTime, endTime, b.startTime, b.endTime)
  );
  if (conflict) {
    throw new Error(
      `Schedule overlap: You already have "${conflict.topic}" with ${conflict.teacherName} on ${dateStr} (${conflict.timeSlot}).`
    );
  }
};

export const bookClassSchedule = (
  db: EngineDbContext,
  notify: NotifyFn,
  payload: {
    teacherId: string;
    learnerId: string;
    skill: string;
    topic: string;
    level: SkillLevel;
    scheduleType: SchedulingOption;
    scheduledDate: string;
    startTime: string;
    endTime: string;
    recurringWeeks?: number;
    monthlyDates?: Array<{ date: string; startTime: string; endTime: string }>;
    packageId?: string;
    notes?: string;
  }
): ClassBooking[] => {
  const teacher = db.users.find((u) => u.id === payload.teacherId || u.teacherProfile?.id === payload.teacherId);
  const learner = db.users.find((u) => u.id === payload.learnerId);
  if (!teacher || !teacher.teacherProfile || !learner) {
    throw new Error('Selected teacher or learner account could not be found.');
  }

  let sessionsToCreate: Array<{ date: string; startTime: string; endTime: string }> = [];
  if (payload.scheduleType === 'per_class') {
    sessionsToCreate = [{ date: payload.scheduledDate, startTime: payload.startTime, endTime: payload.endTime }];
  } else if (payload.scheduleType === 'weekly_recurring') {
    const weeks = Math.min(8, Math.max(2, payload.recurringWeeks || 4));
    const base = new Date(`${payload.scheduledDate}T12:00:00Z`);
    for (let w = 0; w < weeks; w++) {
      const nextD = new Date(base);
      nextD.setUTCDate(nextD.getUTCDate() + w * 7);
      sessionsToCreate.push({
        date: nextD.toISOString().split('T')[0],
        startTime: payload.startTime,
        endTime: payload.endTime,
      });
    }
  } else {
    if (!payload.monthlyDates || payload.monthlyDates.length === 0) {
      throw new Error('Select at least 2 flexible class dates for Monthly Class Planning.');
    }
    sessionsToCreate = payload.monthlyDates;
  }

  // Validate ALL requested slots atomically before booking any
  for (const item of sessionsToCreate) {
    const dayAvail = getAvailableSlotsForTeacherDate(db, teacher.id, item.date);
    if (dayAvail.blocked) {
      throw new Error(`Date ${item.date} is unavailable: ${dayAvail.blockedReason}`);
    }
    const matchingSlot = dayAvail.slots.find(
      (s) => s.startTime === item.startTime && s.endTime === item.endTime
    );
    if (!matchingSlot) {
      throw new Error(
        `Slot ${formatTimeSlotLabel(item.startTime, item.endTime)} on ${item.date} is outside ${teacher.fullName}'s configured availability.`
      );
    }
    if (matchingSlot.isBooked) {
      throw new Error(
        `Slot ${matchingSlot.label} on ${item.date} is already reserved (${matchingSlot.conflictReason || 'Booked'}). Join the Waiting List or pick an open alternative.`
      );
    }
    assertNoLearnerConflict(db, learner.id, item.date, item.startTime, item.endTime);
  }

  const seriesId =
    payload.scheduleType === 'per_class' ? undefined : `series_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`;
  const activePackage = payload.packageId
    ? db.subscriptions.find((s: any) => s.id === payload.packageId && s.status === 'Active')
    : db.subscriptions.find(
        (s: any) =>
          s.learnerId === learner.id &&
          s.teacherId === teacher.id &&
          s.status === 'Active' &&
          s.classesAttended < s.totalClassesGoal
      );

  const unitPrice = activePackage ? 0 : teacher.teacherProfile.pricePerClass || 500;
  const durationMinutes = Math.max(30, parseTimeMinutes(sessionsToCreate[0].endTime) - parseTimeMinutes(sessionsToCreate[0].startTime));
  const createdBookings: ClassBooking[] = [];

  sessionsToCreate.forEach((item, idx) => {
    const id = `cb_${Date.now()}_${idx}_${Math.random().toString(36).slice(2, 6)}`;
    const newBooking: ClassBooking = {
      id,
      bookingKind: 'individual',
      scheduleType: payload.scheduleType,
      seriesId,
      packageId: activePackage?.id,
      teacherId: teacher.id,
      teacherName: teacher.fullName,
      teacherAvatar: teacher.avatar,
      learnerId: learner.id,
      learnerName: learner.fullName,
      skill: payload.skill,
      topic:
        sessionsToCreate.length > 1 ? `${payload.topic} (Session ${idx + 1}/${sessionsToCreate.length})` : payload.topic,
      level: payload.level,
      scheduledDate: item.date,
      startTime: item.startTime,
      endTime: item.endTime,
      timeSlot: formatTimeSlotLabel(item.startTime, item.endTime),
      durationMinutes,
      mode: 'Online',
      meetingLink: `https://meet.skillsync.demo/class/${id}`,
      status: 'Confirmed',
      attendanceStatus: 'Pending',
      pricePaid: unitPrice,
      baseIndividualPrice: teacher.teacherProfile?.pricePerClass || 500,
      notes: payload.notes?.trim() || undefined,
      createdAt: new Date().toISOString(),
    };
    db.classBookings.unshift(newBooking);
    createdBookings.push(newBooking);
  });

  if (unitPrice > 0) {
    const txn = `DEMO-CLS-${String(db.payoutCounter++).padStart(6, '0')}`;
    db.payments.unshift({
      id: `pay_${Date.now()}`,
      transactionId: txn,
      subscriptionId: activePackage?.id || createdBookings[0].id,
      learnerId: learner.id,
      learnerName: learner.fullName,
      teacherId: teacher.id,
      teacherName: teacher.fullName,
      courseTitle: `${payload.skill}: ${payload.topic}`,
      amount: unitPrice * createdBookings.length,
      methodType: 'UPI',
      maskedMethod: 'Simulated Booking',
      status: 'Paid',
      date: new Date().toISOString(),
    });
  }

  const modeLabel =
    payload.scheduleType === 'weekly_recurring'
      ? `Weekly Recurring (${createdBookings.length} weeks)`
      : payload.scheduleType === 'monthly_plan'
      ? `Monthly Planned (${createdBookings.length} classes)`
      : 'Single Class';

  notify(
    teacher.id,
    'teacher',
    'New Class Booking Confirmed',
    `${learner.fullName} booked ${modeLabel} for ${payload.skill} starting ${createdBookings[0].scheduledDate} (${createdBookings[0].timeSlot}).`,
    'booking',
    '/dashboard/teacher'
  );
  notify(
    learner.id,
    'learner',
    'Class Schedule Confirmed',
    `Confirmed ${modeLabel} with ${teacher.fullName} for ${payload.skill} on ${createdBookings[0].scheduledDate}.`,
    'booking',
    '/dashboard/learner'
  );

  return createdBookings;
};

export const requestRescheduleBooking = (
  db: EngineDbContext,
  notify: NotifyFn,
  bookingId: string,
  requestedBy: 'learner' | 'teacher',
  payload: {
    proposedDate: string;
    proposedStartTime: string;
    proposedEndTime: string;
    reason: string;
  }
): ClassBooking => {
  const booking = db.classBookings.find((b) => b.id === bookingId);
  if (!booking) throw new Error('Class booking not found.');
  if (booking.status === 'Completed' || booking.status === 'Cancelled') {
    throw new Error(`Cannot reschedule a ${booking.status.toLowerCase()} class.`);
  }
  if (booking.bookingKind === 'group') {
    throw new Error('Group cohort times cannot be moved individually; leave cohort or join another open batch.');
  }

  const teacher = db.users.find((u) => u.id === booking.teacherId);
  const config = teacher ? getTeacherAvailabilityConfig(teacher) : undefined;
  const deadlineHours = config?.rescheduleDeadlineHours ?? 6;

  // Validate new proposed slot availability
  const dayAvail = getAvailableSlotsForTeacherDate(db, booking.teacherId, payload.proposedDate);
  if (dayAvail.blocked) {
    throw new Error(`Proposed date ${payload.proposedDate} is blocked: ${dayAvail.blockedReason}`);
  }
  const slotObj = dayAvail.slots.find(
    (s) => s.startTime === payload.proposedStartTime && s.endTime === payload.proposedEndTime
  );
  if (!slotObj || slotObj.isBooked) {
    throw new Error(
      `Proposed slot ${formatTimeSlotLabel(payload.proposedStartTime, payload.proposedEndTime)} on ${payload.proposedDate} is not available.`
    );
  }
  assertNoLearnerConflict(
    db,
    booking.learnerId,
    payload.proposedDate,
    payload.proposedStartTime,
    payload.proposedEndTime,
    booking.id
  );

  const proposedLabel = formatTimeSlotLabel(payload.proposedStartTime, payload.proposedEndTime);
  const deadlineAt = new Date(Date.now() + Math.max(2, deadlineHours) * 3600 * 1000).toISOString();

  booking.status = 'Reschedule Requested';
  booking.rescheduleRequest = {
    requestedBy,
    proposedDate: payload.proposedDate,
    proposedStartTime: payload.proposedStartTime,
    proposedEndTime: payload.proposedEndTime,
    proposedTimeSlot: proposedLabel,
    reason: payload.reason.trim() || 'Schedule adjustment needed',
    deadlineAt,
    status: 'Pending',
    requestedAt: new Date().toISOString(),
  };
  booking.updatedAt = new Date().toISOString();

  notify(
    booking.teacherId,
    'teacher',
    'Reschedule Request Received',
    `${booking.learnerName} asked to move ${booking.skill} (${booking.scheduledDate}) to ${payload.proposedDate} (${proposedLabel}).`,
    'reschedule',
    '/dashboard/teacher'
  );
  notify(
    booking.learnerId,
    'learner',
    'Reschedule Request Sent',
    `Your reschedule request with ${booking.teacherName} for ${payload.proposedDate} (${proposedLabel}) is awaiting response.`,
    'reschedule',
    '/dashboard/learner'
  );
  return booking;
};

export const respondRescheduleRequest = (
  db: EngineDbContext,
  notify: NotifyFn,
  bookingId: string,
  decision: 'accept' | 'decline'
): ClassBooking => {
  const booking = db.classBookings.find((b) => b.id === bookingId);
  if (!booking || !booking.rescheduleRequest) {
    throw new Error('Reschedule request not found.');
  }
  const req = booking.rescheduleRequest;
  const oldDate = booking.scheduledDate;
  const oldStart = booking.startTime;

  if (decision === 'accept') {
    const dayAvail = getAvailableSlotsForTeacherDate(db, booking.teacherId, req.proposedDate);
    const stillOpen = !dayAvail.blocked && dayAvail.slots.some((s) => s.startTime === req.proposedStartTime && !s.isBooked);
    if (!stillOpen) {
      throw new Error('The proposed replacement slot was just claimed. Pick another open slot.');
    }
    booking.scheduledDate = req.proposedDate;
    booking.startTime = req.proposedStartTime;
    booking.endTime = req.proposedEndTime;
    booking.timeSlot = req.proposedTimeSlot;
    booking.status = 'Confirmed';
    req.status = 'Accepted';

    // Free old slot -> notify waiting list!
    triggerWaitlistForSlot(db, notify, booking.teacherId, oldDate, oldStart);

    notify(
      booking.learnerId,
      'learner',
      'Reschedule Confirmed',
      `${booking.teacherName} accepted moving "${booking.topic}" to ${booking.scheduledDate} (${booking.timeSlot}).`,
      'reschedule',
      '/dashboard/learner'
    );
    notify(
      booking.teacherId,
      'teacher',
      'Reschedule Updated',
      `Session with ${booking.learnerName} moved to ${booking.scheduledDate} (${booking.timeSlot}).`,
      'reschedule',
      '/dashboard/teacher'
    );
  } else {
    booking.status = 'Confirmed';
    req.status = 'Declined';
    notify(
      booking.learnerId,
      'learner',
      'Reschedule Declined',
      `${booking.teacherName} could not accept ${req.proposedDate} (${req.proposedTimeSlot}). Original slot ${oldDate} (${booking.timeSlot}) remains active.`,
      'reschedule',
      '/dashboard/learner'
    );
  }
  booking.updatedAt = new Date().toISOString();
  return booking;
};

export const cancelClassBooking = (
  db: EngineDbContext,
  notify: NotifyFn,
  bookingId: string,
  reason = 'Cancelled by user'
): { booking: ClassBooking; offeredWaitlistEntry: WaitlistEntry | null } => {
  const booking = db.classBookings.find((b) => b.id === bookingId);
  if (!booking) throw new Error('Class booking not found.');
  if (booking.status === 'Cancelled' || booking.status === 'Completed') {
    throw new Error(`Booking is already ${booking.status.toLowerCase()}.`);
  }

  booking.status = 'Cancelled';
  booking.notes = `${booking.notes ? booking.notes + ' | ' : ''}Cancelled: ${reason}`;
  booking.updatedAt = new Date().toISOString();

  notify(
    booking.teacherId,
    'teacher',
    'Class Booking Cancelled',
    `${booking.learnerName} cancelled ${booking.skill} on ${booking.scheduledDate} (${booking.timeSlot}).`,
    'booking',
    '/dashboard/teacher'
  );
  notify(
    booking.learnerId,
    'learner',
    'Booking Cancelled',
    `Cancelled ${booking.skill} with ${booking.teacherName} (${booking.scheduledDate}).`,
    'booking',
    '/dashboard/learner'
  );

  const offeredWaitlistEntry = triggerWaitlistForSlot(
    db,
    notify,
    booking.teacherId,
    booking.scheduledDate,
    booking.startTime
  );
  return { booking, offeredWaitlistEntry };
};

export const markClassBookingCompleted = (
  db: EngineDbContext,
  notify: NotifyFn,
  bookingId: string,
  attendanceStatus: 'Present' | 'Absent' = 'Present'
): ClassBooking => {
  const booking = db.classBookings.find((b) => b.id === bookingId);
  if (!booking) throw new Error('Class booking not found.');
  booking.status = 'Completed';
  booking.attendanceStatus = attendanceStatus;
  booking.updatedAt = new Date().toISOString();

  if (booking.packageId) {
    const sub = db.subscriptions.find((s: any) => s.id === booking.packageId);
    if (sub && attendanceStatus === 'Present') {
      sub.classesAttended = (sub.classesAttended || 0) + 1;
      sub.sessionLogs = sub.sessionLogs || [];
      sub.sessionLogs.unshift({
        id: `log_${Date.now()}`,
        date: booking.scheduledDate,
        topic: booking.topic,
        durationMinutes: booking.durationMinutes,
        loggedBy: 'teacher',
        note: `Completed via flexible schedule (${booking.timeSlot}).`,
      });
    }
  }

  notify(
    booking.learnerId,
    'learner',
    'Class Marked Completed',
    `${booking.teacherName} marked "${booking.topic}" as completed (${attendanceStatus}). Watch for progress notes & quiz!`,
    'progress',
    '/dashboard/learner'
  );
  return booking;
};

// ============================================================
// MODULES 2 & 3: GROUP CLASSES & DYNAMIC PRICING
// ============================================================

export const createGroupClassSession = (
  db: EngineDbContext,
  notify: NotifyFn,
  payload: {
    teacherId: string;
    skill: string;
    topic: string;
    level: SkillLevel;
    description: string;
    scheduledDate: string;
    startTime: string;
    endTime: string;
    minParticipants: number;
    maxCapacity: number;
    individualPrice: number;
    pricingTiers?: DynamicPricingTier[];
    proposedByLearnerId?: string;
  }
): GroupClassSession => {
  const teacher = db.users.find((u) => u.id === payload.teacherId);
  if (!teacher || !teacher.teacherProfile) throw new Error('Teacher profile not found.');

  if (payload.minParticipants < 1 || payload.maxCapacity < payload.minParticipants) {
    throw new Error('Group capacity must be >= minimum participants.');
  }

  // Prevent overlapping class/group on teacher calendar
  const dayAvail = getAvailableSlotsForTeacherDate(db, teacher.id, payload.scheduledDate);
  if (dayAvail.blocked) {
    throw new Error(`Date ${payload.scheduledDate} is marked unavailable by teacher.`);
  }
  const hasOverlap =
    db.classBookings.some(
      (b) =>
        b.teacherId === teacher.id &&
        b.scheduledDate === payload.scheduledDate &&
        (b.status === 'Confirmed' || b.status === 'Reschedule Requested') &&
        timesOverlap(payload.startTime, payload.endTime, b.startTime, b.endTime)
    ) ||
    db.groupClasses.some(
      (g) =>
        g.teacherId === teacher.id &&
        g.scheduledDate === payload.scheduledDate &&
        g.status !== 'Cancelled' &&
        timesOverlap(payload.startTime, payload.endTime, g.startTime, g.endTime)
    );

  if (hasOverlap) {
    throw new Error(
      `Teacher already has a confirmed class or group cohort overlapping ${payload.scheduledDate} ${formatTimeSlotLabel(payload.startTime, payload.endTime)}.`
    );
  }

  const tiers =
    payload.pricingTiers && payload.pricingTiers.length > 0
      ? payload.pricingTiers
      : teacher.teacherProfile.defaultGroupPricingTiers || DEFAULT_GROUP_TIERS;

  const id = `grp_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`;
  const proposer = payload.proposedByLearnerId
    ? db.users.find((u) => u.id === payload.proposedByLearnerId)
    : undefined;

  const durationMinutes = Math.max(
    30,
    parseTimeMinutes(payload.endTime) - parseTimeMinutes(payload.startTime)
  );

  const session: GroupClassSession = {
    id,
    teacherId: teacher.id,
    teacherName: teacher.fullName,
    teacherAvatar: teacher.avatar,
    skill: payload.skill,
    topic: payload.topic.trim(),
    level: payload.level,
    description: payload.description.trim(),
    scheduledDate: payload.scheduledDate,
    startTime: payload.startTime,
    endTime: payload.endTime,
    timeSlot: formatTimeSlotLabel(payload.startTime, payload.endTime),
    durationMinutes,
    minParticipants: payload.minParticipants,
    maxCapacity: payload.maxCapacity,
    individualPrice: payload.individualPrice || teacher.teacherProfile.pricePerClass || 500,
    pricingTiers: tiers,
    enrolledLearners: [],
    proposedByLearnerId: proposer?.id,
    proposedByLearnerName: proposer?.fullName,
    teacherApprovalRequired: Boolean(proposer),
    status: proposer ? 'Proposed' : 'Scheduled',
    meetingLink: `https://meet.skillsync.demo/group/${id}`,
    mode: 'Online',
    createdAt: new Date().toISOString(),
  };

  if (proposer) {
    // Add proposer as initial seat pending teacher review
    const bookingId = `cb_${id}_${proposer.id}`;
    const initPrice = calculateDynamicGroupPrice(session.individualPrice, tiers, 1).currentPrice;
    session.enrolledLearners.push({
      learnerId: proposer.id,
      learnerName: proposer.fullName,
      learnerAvatar: proposer.avatar,
      learnerLevel: proposer.learnerProfile?.level || payload.level,
      bookedAt: new Date().toISOString(),
      pricePaid: initPrice,
      attendance: 'Pending',
      bookingId,
      status: 'Enrolled',
    });
    notify(
      teacher.id,
      'teacher',
      'New Group Class Proposed',
      `${proposer.fullName} proposed a ${payload.level} ${payload.skill} group cohort ("${payload.topic}") on ${payload.scheduledDate}.`,
      'group',
      '/dashboard/teacher'
    );
  }

  db.groupClasses.unshift(session);
  return session;
};

export const reviewProposedGroup = (
  db: EngineDbContext,
  notify: NotifyFn,
  groupId: string,
  decision: 'approve' | 'decline'
): GroupClassSession => {
  const grp = db.groupClasses.find((g) => g.id === groupId);
  if (!grp) throw new Error('Group session not found.');
  grp.teacherApprovalRequired = false;
  if (decision === 'approve') {
    grp.status = grp.enrolledLearners.filter((l) => l.status === 'Enrolled').length >= grp.maxCapacity ? 'Full' : 'Scheduled';
    grp.enrolledLearners.forEach((p) => {
      if (p.status === 'Enrolled' && !db.classBookings.some((b) => b.id === p.bookingId)) {
        db.classBookings.unshift({
          id: p.bookingId,
          bookingKind: 'group',
          scheduleType: 'per_class',
          groupSessionId: grp.id,
          teacherId: grp.teacherId,
          teacherName: grp.teacherName,
          teacherAvatar: grp.teacherAvatar,
          learnerId: p.learnerId,
          learnerName: p.learnerName,
          skill: grp.skill,
          topic: `[GROUP] ${grp.topic}`,
          level: grp.level,
          scheduledDate: grp.scheduledDate,
          startTime: grp.startTime,
          endTime: grp.endTime,
          timeSlot: grp.timeSlot,
          durationMinutes: grp.durationMinutes,
          mode: 'Online',
          meetingLink: grp.meetingLink,
          status: 'Confirmed',
          attendanceStatus: 'Pending',
          pricePaid: p.pricePaid,
          baseIndividualPrice: grp.individualPrice,
          createdAt: new Date().toISOString(),
        });
      }
    });
    if (grp.proposedByLearnerId) {
      notify(
        grp.proposedByLearnerId,
        'learner',
        'Proposed Group Class Approved',
        `${grp.teacherName} approved your ${grp.level} ${grp.skill} group "${grp.topic}" on ${grp.scheduledDate}.`,
        'group',
        '/dashboard/learner'
      );
    }
  } else {
    grp.status = 'Cancelled';
    if (grp.proposedByLearnerId) {
      notify(
        grp.proposedByLearnerId,
        'learner',
        'Proposed Group Declined',
        `${grp.teacherName} declined the proposed time for "${grp.topic}". Try another open slot.`,
        'group',
        '/dashboard/learner'
      );
    }
  }
  return grp;
};

export const joinGroupClassSession = (
  db: EngineDbContext,
  notify: NotifyFn,
  groupId: string,
  learnerId: string
): { group: GroupClassSession; booking: ClassBooking; pricePaid: number } => {
  const group = db.groupClasses.find((g) => g.id === groupId);
  const learner = db.users.find((u) => u.id === learnerId);
  if (!group || !learner) throw new Error('Group session or learner account not found.');
  if (group.status === 'Completed' || group.status === 'Cancelled' || group.status === 'Proposed') {
    throw new Error(`This group session is currently "${group.status}" and cannot be joined directly.`);
  }

  const activeEnrolled = group.enrolledLearners.filter((l) => l.status === 'Enrolled');
  if (activeEnrolled.some((l) => l.learnerId === learnerId)) {
    throw new Error('You are already enrolled in this group cohort.');
  }
  if (activeEnrolled.length >= group.maxCapacity) {
    throw new Error(`Group capacity reached (${group.maxCapacity}/${group.maxCapacity}). Join the Waiting List instead.`);
  }

  assertNoLearnerConflict(db, learnerId, group.scheduledDate, group.startTime, group.endTime);

  const newCount = activeEnrolled.length + 1;
  const { currentPrice } = calculateDynamicGroupPrice(
    group.individualPrice,
    group.pricingTiers,
    newCount
  );

  const bookingId = `cb_grp_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`;
  const booking: ClassBooking = {
    id: bookingId,
    bookingKind: 'group',
    scheduleType: 'per_class',
    groupSessionId: group.id,
    teacherId: group.teacherId,
    teacherName: group.teacherName,
    teacherAvatar: group.teacherAvatar,
    learnerId: learner.id,
    learnerName: learner.fullName,
    skill: group.skill,
    topic: `[GROUP] ${group.topic}`,
    level: group.level,
    scheduledDate: group.scheduledDate,
    startTime: group.startTime,
    endTime: group.endTime,
    timeSlot: group.timeSlot,
    durationMinutes: group.durationMinutes,
    mode: 'Online',
    meetingLink: group.meetingLink,
    status: 'Confirmed',
    attendanceStatus: 'Pending',
    pricePaid: currentPrice,
    baseIndividualPrice: group.individualPrice,
    createdAt: new Date().toISOString(),
  };

  group.enrolledLearners.push({
    learnerId: learner.id,
    learnerName: learner.fullName,
    learnerAvatar: learner.avatar,
    learnerLevel: learner.learnerProfile?.level || group.level,
    bookedAt: new Date().toISOString(),
    pricePaid: currentPrice,
    reconciledDiff: 0,
    attendance: 'Pending',
    bookingId,
    status: 'Enrolled',
  });

  db.classBookings.unshift(booking);
  const reconciledFinal = reconcileGroupPricing(group, db);

  if (group.enrolledLearners.filter((l) => l.status === 'Enrolled').length >= group.maxCapacity) {
    group.status = 'Full';
  }

  const txn = `DEMO-GRP-${String(db.payoutCounter++).padStart(6, '0')}`;
  db.payments.unshift({
    id: `pay_${Date.now()}`,
    transactionId: txn,
    subscriptionId: group.id,
    learnerId: learner.id,
    learnerName: learner.fullName,
    teacherId: group.teacherId,
    teacherName: group.teacherName,
    courseTitle: `[GROUP] ${group.skill}: ${group.topic}`,
    amount: reconciledFinal,
    methodType: 'UPI',
    maskedMethod: `Dynamic Tier (${newCount}/${group.maxCapacity})`,
    status: 'Paid',
    date: new Date().toISOString(),
  });

  notify(
    group.teacherId,
    'teacher',
    'Learner Joined Group Class',
    `${learner.fullName} joined "${group.topic}" (${newCount}/${group.maxCapacity} seats). Uniform rate updated to ₹${reconciledFinal}.`,
    'group',
    '/dashboard/teacher'
  );
  notify(
    learner.id,
    'learner',
    'Group Seat Confirmed',
    `Joined "${group.topic}" with ${group.teacherName} at ₹${reconciledFinal}/seat (1-on-1 savings ₹${Math.max(0, group.individualPrice - reconciledFinal)}).`,
    'group',
    '/dashboard/learner'
  );

  return { group, booking, pricePaid: reconciledFinal };
};

export const leaveGroupClassSession = (
  db: EngineDbContext,
  notify: NotifyFn,
  groupId: string,
  learnerId: string,
  reason = 'Learner withdrew from group'
): { group: GroupClassSession; offeredWaitlistEntry: WaitlistEntry | null } => {
  const group = db.groupClasses.find((g) => g.id === groupId);
  if (!group) throw new Error('Group session not found.');
  const part = group.enrolledLearners.find((l) => l.learnerId === learnerId && l.status === 'Enrolled');
  if (!part) throw new Error('You are not actively enrolled in this group class.');

  part.status = 'Cancelled';
  const bk = db.classBookings.find((b) => b.id === part.bookingId);
  if (bk) {
    bk.status = 'Cancelled';
    bk.notes = `${bk.notes ? bk.notes + ' | ' : ''}${reason}`;
  }

  if (group.status === 'Full') {
    group.status = 'Scheduled';
  }
  const finalRate = reconcileGroupPricing(group, db);

  notify(
    group.teacherId,
    'teacher',
    'Group Seat Released',
    `${part.learnerName} left "${group.topic}". Current rate adjusted to ₹${finalRate}. Checking waiting list...`,
    'group',
    '/dashboard/teacher'
  );

  const offeredWaitlistEntry = triggerWaitlistForGroupSeat(db, notify, group.id);
  return { group, offeredWaitlistEntry };
};

export const completeGroupClassSession = (
  db: EngineDbContext,
  notify: NotifyFn,
  groupId: string,
  attendanceMap: Record<string, 'Present' | 'Absent'> = {}
): GroupClassSession => {
  const group = db.groupClasses.find((g) => g.id === groupId);
  if (!group) throw new Error('Group session not found.');
  group.status = 'Completed';
  group.enrolledLearners.forEach((p) => {
    if (p.status !== 'Enrolled') return;
    const att = attendanceMap[p.learnerId] || 'Present';
    p.attendance = att;
    const bk = db.classBookings.find((b) => b.id === p.bookingId);
    if (bk) {
      bk.status = 'Completed';
      bk.attendanceStatus = att;
    }
    notify(
      p.learnerId,
      'learner',
      'Group Class Completed',
      `${group.teacherName} completed "${group.topic}" (${att}). Check your personal progress & post-class quiz!`,
      'progress',
      '/dashboard/learner'
    );
  });
  return group;
};

export const getRecommendedGroupsForLearner = (
  db: EngineDbContext,
  learnerId: string
): Array<
  GroupClassSession & {
    enrolledCount: number;
    remainingSeats: number;
    currentPrice: number;
    savingsVsIndividual: number;
    levelMatch: boolean;
    alreadyEnrolled: boolean;
  }
> => {
  const learner = db.users.find((u) => u.id === learnerId);
  const learnerLevel: SkillLevel = learner?.learnerProfile?.level || 'Beginner';
  const interests = (learner?.learnerProfile?.interests || []).map((s) => s.toLowerCase());

  return db.groupClasses
    .filter((g) => g.status === 'Scheduled' || g.status === 'Full')
    .filter((g) => g.level === learnerLevel) // STRICT SAME-LEVEL FILTER: Never mix disparate skill levels!
    .map((g) => {
      const enrolledCount = g.enrolledLearners.filter((l) => l.status === 'Enrolled').length;
      const pricing = calculateDynamicGroupPrice(g.individualPrice, g.pricingTiers, Math.max(1, enrolledCount));
      return {
        ...g,
        enrolledCount,
        remainingSeats: Math.max(0, g.maxCapacity - enrolledCount),
        currentPrice: pricing.currentPrice,
        savingsVsIndividual: pricing.savingsVsIndividual,
        levelMatch: g.level === learnerLevel,
        alreadyEnrolled: g.enrolledLearners.some((l) => l.learnerId === learnerId && l.status === 'Enrolled'),
      };
    })
    .sort((a, b) => {
      const aMatch = interests.some((i) => a.skill.toLowerCase().includes(i)) ? 1 : 0;
      const bMatch = interests.some((i) => b.skill.toLowerCase().includes(i)) ? 1 : 0;
      return bMatch - aMatch;
    });
};

// ============================================================
// MODULE 4: SMART WAITING LIST (FIFO + LOCK + ALTERNATIVES)
// ============================================================

export const expireStaleWaitlistOffers = (db: EngineDbContext, notify?: NotifyFn) => {
  const now = Date.now();
  const expiredOffers = (db.waitlistEntries || []).filter(
    (w) => w.status === 'Offered' && w.offerDeadline && Date.parse(w.offerDeadline) < now
  );
  for (const exp of expiredOffers) {
    exp.status = 'Expired';
    if (exp.targetType === 'group' && exp.groupSessionId && notify) {
      triggerWaitlistForGroupSeat(db, notify, exp.groupSessionId);
    } else if (exp.targetType === 'slot' && notify) {
      triggerWaitlistForSlot(db, notify, exp.teacherId, exp.scheduledDate, exp.startTime);
    }
  }
};

export const joinWaitlist = (
  db: EngineDbContext,
  notify: NotifyFn,
  payload: {
    targetType: 'slot' | 'group';
    teacherId: string;
    learnerId: string;
    skill: string;
    scheduledDate: string;
    startTime: string;
    endTime: string;
    groupSessionId?: string;
    notes?: string;
  }
): WaitlistEntry => {
  expireStaleWaitlistOffers(db, notify);
  const teacher = db.users.find((u) => u.id === payload.teacherId);
  const learner = db.users.find((u) => u.id === payload.learnerId);
  if (!teacher || !learner) throw new Error('Teacher or learner not found.');

  const duplicate = db.waitlistEntries.find(
    (w) =>
      w.learnerId === learner.id &&
      (w.status === 'Waiting' || w.status === 'Offered') &&
      w.targetType === payload.targetType &&
      (payload.targetType === 'group'
        ? w.groupSessionId === payload.groupSessionId
        : w.teacherId === teacher.id && w.scheduledDate === payload.scheduledDate && w.startTime === payload.startTime)
  );
  if (duplicate) {
    throw new Error(`You are already on this waiting list at FIFO position #${duplicate.position}.`);
  }

  const peersCount = db.waitlistEntries.filter(
    (w) =>
      (w.status === 'Waiting' || w.status === 'Offered') &&
      w.targetType === payload.targetType &&
      (payload.targetType === 'group'
        ? w.groupSessionId === payload.groupSessionId
        : w.teacherId === teacher.id && w.scheduledDate === payload.scheduledDate && w.startTime === payload.startTime)
  ).length;

  const grp = payload.groupSessionId ? db.groupClasses.find((g) => g.id === payload.groupSessionId) : undefined;
  const entry: WaitlistEntry = {
    id: `wl_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
    targetType: payload.targetType,
    teacherId: teacher.id,
    teacherName: teacher.fullName,
    learnerId: learner.id,
    learnerName: learner.fullName,
    learnerEmail: learner.email,
    skill: payload.skill || grp?.skill || teacher.teacherProfile?.skills?.[0] || 'Skill',
    level: grp?.level || learner.learnerProfile?.level || 'Beginner',
    scheduledDate: grp?.scheduledDate || payload.scheduledDate,
    startTime: grp?.startTime || payload.startTime,
    endTime: grp?.endTime || payload.endTime,
    timeSlot: grp?.timeSlot || formatTimeSlotLabel(payload.startTime, payload.endTime),
    groupSessionId: grp?.id,
    groupTopic: grp?.topic,
    position: peersCount + 1,
    status: 'Waiting',
    notes: payload.notes,
    createdAt: new Date().toISOString(),
  };

  db.waitlistEntries.push(entry);
  notify(
    learner.id,
    'learner',
    'Joined Smart Waiting List',
    `You are #${entry.position} in FIFO queue for ${grp ? `"${grp.topic}"` : `${teacher.fullName} on ${entry.scheduledDate} (${entry.timeSlot})`}.`,
    'waitlist',
    '/dashboard/learner'
  );
  notify(
    teacher.id,
    'teacher',
    'New Waitlist Entry',
    `${learner.fullName} joined the waiting list (#${entry.position}) for ${entry.scheduledDate} (${entry.timeSlot}).`,
    'waitlist',
    '/dashboard/teacher'
  );
  return entry;
};

export const triggerWaitlistForSlot = (
  db: EngineDbContext,
  notify: NotifyFn,
  teacherId: string,
  scheduledDate: string,
  startTime: string
): WaitlistEntry | null => {
  expireStaleWaitlistOffers(db);
  // Single active offer lock: never notify multiple learners for 1 freed slot simultaneously!
  const alreadyOffered = db.waitlistEntries.find(
    (w) =>
      w.targetType === 'slot' &&
      w.teacherId === teacherId &&
      w.scheduledDate === scheduledDate &&
      w.startTime === startTime &&
      w.status === 'Offered'
  );
  if (alreadyOffered) return alreadyOffered;

  const next = db.waitlistEntries
    .filter(
      (w) =>
        w.targetType === 'slot' &&
        w.teacherId === teacherId &&
        w.scheduledDate === scheduledDate &&
        w.startTime === startTime &&
        w.status === 'Waiting'
    )
    .sort((a, b) => a.position - b.position || Date.parse(a.createdAt) - Date.parse(b.createdAt))[0];

  if (!next) return null;

  next.status = 'Offered';
  next.offeredAt = new Date().toISOString();
  next.offerDeadline = new Date(Date.now() + 18 * 3600 * 1000).toISOString();

  notify(
    next.learnerId,
    'learner',
    'Priority Waitlist Slot Opened!',
    `Slot ${next.scheduledDate} (${next.timeSlot}) with ${next.teacherName} opened up! Accept within 18h before it moves to #${next.position + 1}.`,
    'waitlist',
    '/dashboard/learner'
  );
  return next;
};

export const triggerWaitlistForGroupSeat = (
  db: EngineDbContext,
  notify: NotifyFn,
  groupSessionId: string
): WaitlistEntry | null => {
  expireStaleWaitlistOffers(db);
  const grp = db.groupClasses.find((g) => g.id === groupSessionId);
  if (!grp || grp.status === 'Completed' || grp.status === 'Cancelled') return null;

  const activeSeats = grp.enrolledLearners.filter((l) => l.status === 'Enrolled').length;
  if (activeSeats >= grp.maxCapacity) return null;

  const alreadyOffered = db.waitlistEntries.find(
    (w) => w.targetType === 'group' && w.groupSessionId === groupSessionId && w.status === 'Offered'
  );
  if (alreadyOffered) return alreadyOffered;

  const next = db.waitlistEntries
    .filter((w) => w.targetType === 'group' && w.groupSessionId === groupSessionId && w.status === 'Waiting')
    .sort((a, b) => a.position - b.position || Date.parse(a.createdAt) - Date.parse(b.createdAt))[0];

  if (!next) return null;

  next.status = 'Offered';
  next.offeredAt = new Date().toISOString();
  next.offerDeadline = new Date(Date.now() + 18 * 3600 * 1000).toISOString();

  notify(
    next.learnerId,
    'learner',
    'Waitlist Group Seat Opened!',
    `A seat opened in "${grp.topic}" (${grp.teacherName}) on ${grp.scheduledDate}. Accept within 18h to claim it!`,
    'waitlist',
    '/dashboard/learner'
  );
  return next;
};

export const respondToWaitlistOffer = (
  db: EngineDbContext,
  notify: NotifyFn,
  entryId: string,
  learnerId: string,
  decision: 'accept' | 'decline'
): { entry: WaitlistEntry; booked?: ClassBooking | GroupClassSession; cascadedTo?: WaitlistEntry | null } => {
  const entry = db.waitlistEntries.find((w) => w.id === entryId);
  if (!entry || entry.learnerId !== learnerId) {
    throw new Error('Waitlist offer not found for your account.');
  }
  if (entry.status !== 'Offered') {
    throw new Error(`This waitlist offer is currently "${entry.status}" and cannot be acted on.`);
  }
  if (entry.offerDeadline && Date.parse(entry.offerDeadline) < Date.now()) {
    entry.status = 'Expired';
    const cascaded =
      entry.targetType === 'group' && entry.groupSessionId
        ? triggerWaitlistForGroupSeat(db, notify, entry.groupSessionId)
        : triggerWaitlistForSlot(db, notify, entry.teacherId, entry.scheduledDate, entry.startTime);
    throw new Error('Offer deadline expired — slot automatically passed to the next waiting learner.');
  }

  if (decision === 'decline') {
    entry.status = 'Declined';
    const cascadedTo =
      entry.targetType === 'group' && entry.groupSessionId
        ? triggerWaitlistForGroupSeat(db, notify, entry.groupSessionId)
        : triggerWaitlistForSlot(db, notify, entry.teacherId, entry.scheduledDate, entry.startTime);

    notify(
      entry.learnerId,
      'learner',
      'Waitlist Offer Declined',
      `Declined offer for ${entry.scheduledDate} (${entry.timeSlot}). Passing seat cleanly to next learner.`,
      'waitlist',
      '/dashboard/learner'
    );
    return { entry, cascadedTo };
  }

  // ACCEPT -> Atomic single-claim check!
  if (entry.targetType === 'group' && entry.groupSessionId) {
    const joined = joinGroupClassSession(db, notify, entry.groupSessionId, learnerId);
    entry.status = 'Accepted';
    return { entry, booked: joined.group };
  } else {
    const bookings = bookClassSchedule(db, notify, {
      teacherId: entry.teacherId,
      learnerId,
      skill: entry.skill,
      topic: `Waitlist Claimed: ${entry.skill} 1-on-1`,
      level: entry.level || 'Beginner',
      scheduleType: 'per_class',
      scheduledDate: entry.scheduledDate,
      startTime: entry.startTime,
      endTime: entry.endTime,
    });
    entry.status = 'Accepted';
    return { entry, booked: bookings[0] };
  }
};

// ============================================================
// MODULE 6: INDIVIDUAL PER-LEARNER PROGRESS (STRICT ISOLATION)
// ============================================================

export const upsertStudentProgressRecord = (
  db: EngineDbContext,
  notify: NotifyFn,
  teacherId: string,
  payload: {
    learnerId: string;
    skill: string;
    level: SkillLevel;
    bookingId?: string;
    groupSessionId?: string;
    sessionTitle: string;
    sessionDate: string;
    attendance: 'Present' | 'Absent' | 'Excused';
    topicsCovered: string[];
    skillsCompleted: string[];
    practicalPerformance: string;
    performanceScore: number;
    areasForImprovement: string[];
    teacherFeedback: string;
    nextGoals: string[];
    progressPercent: number;
  }
): StudentProgressRecord => {
  const teacher = db.users.find((u) => u.id === teacherId);
  const learner = db.users.find((u) => u.id === payload.learnerId);
  if (!teacher || !learner) throw new Error('Teacher or learner record not found.');

  // Match strictly on BOTH learnerId AND session reference so group peers never collide!
  const existing = db.studentProgress.find(
    (p) =>
      p.learnerId === learner.id &&
      p.teacherId === teacher.id &&
      ((payload.bookingId && p.bookingId === payload.bookingId) ||
        (payload.groupSessionId && p.groupSessionId === payload.groupSessionId) ||
        p.sessionDate === payload.sessionDate && p.sessionTitle === payload.sessionTitle)
  );

  if (existing) {
    existing.attendance = payload.attendance;
    existing.topicsCovered = payload.topicsCovered;
    existing.skillsCompleted = payload.skillsCompleted;
    existing.practicalPerformance = payload.practicalPerformance;
    existing.performanceScore = Math.max(0, Math.min(100, payload.performanceScore));
    existing.areasForImprovement = payload.areasForImprovement;
    existing.teacherFeedback = payload.teacherFeedback.trim();
    existing.nextGoals = payload.nextGoals;
    existing.progressPercent = Math.max(0, Math.min(100, payload.progressPercent));
    existing.updatedAt = new Date().toISOString();
    notify(
      learner.id,
      'learner',
      'Individual Progress Updated',
      `${teacher.fullName} updated your personal ${payload.skill} progress report (${existing.progressPercent}%).`,
      'progress',
      '/dashboard/learner'
    );
    return existing;
  }

  const record: StudentProgressRecord = {
    id: `prog_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
    teacherId: teacher.id,
    teacherName: teacher.fullName,
    learnerId: learner.id,
    learnerName: learner.fullName,
    skill: payload.skill,
    level: payload.level,
    bookingId: payload.bookingId,
    groupSessionId: payload.groupSessionId,
    sessionTitle: payload.sessionTitle,
    sessionDate: payload.sessionDate,
    attendance: payload.attendance,
    topicsCovered: payload.topicsCovered,
    skillsCompleted: payload.skillsCompleted,
    practicalPerformance: payload.practicalPerformance,
    performanceScore: Math.max(0, Math.min(100, payload.performanceScore)),
    areasForImprovement: payload.areasForImprovement,
    teacherFeedback: payload.teacherFeedback.trim(),
    nextGoals: payload.nextGoals,
    progressPercent: Math.max(0, Math.min(100, payload.progressPercent)),
    createdAt: new Date().toISOString(),
  };

  db.studentProgress.unshift(record);

  // Sync summary note cleanly on learner profile without sharing across students
  if (!learner.learnerProfile) {
    learner.learnerProfile = {
      interests: [payload.skill],
      level: payload.level,
      mode: 'Online',
      timings: 'Evening',
      goals: 'Active learner',
      budgetPerMonth: 2500,
    };
  }
  const summaryNotes = learner.learnerProfile.progressNotes || [];
  const subIdx = summaryNotes.findIndex((n) => n.teacherId === teacher.id && n.skill === payload.skill);
  const completedCount = db.studentProgress.filter(
    (r) => r.learnerId === learner.id && r.teacherId === teacher.id && r.attendance === 'Present'
  ).length;
  const noteObj = {
    teacherId: teacher.id,
    teacherName: teacher.fullName,
    skill: payload.skill,
    attended: completedCount,
    total: 8,
    note: payload.teacherFeedback.trim(),
    updatedAt: new Date().toISOString(),
  };
  if (subIdx >= 0) summaryNotes[subIdx] = noteObj;
  else summaryNotes.unshift(noteObj);
  learner.learnerProfile.progressNotes = summaryNotes;

  notify(
    learner.id,
    'learner',
    'New Performance Report Posted',
    `${teacher.fullName} logged your personal progress for "${payload.sessionTitle}" (${record.performanceScore}/100).`,
    'progress',
    '/dashboard/learner'
  );
  return record;
};

// ============================================================
// MODULE 7: POST-CLASS QUIZ SYSTEM (TARGETED & ISOLATED)
// ============================================================

export const createPostClassQuiz = (
  db: EngineDbContext,
  notify: NotifyFn,
  teacherId: string,
  payload: {
    title: string;
    bookingId?: string;
    groupSessionId?: string;
    topicsCovered: string[];
    durationMinutes: number;
    deadline: string;
    allowRetake: boolean;
    questions: Omit<PostClassQuizQuestion, 'id'>[];
  }
): PostClassQuiz => {
  const teacher = db.users.find((u) => u.id === teacherId);
  if (!teacher) throw new Error('Teacher account not found.');
  if (!payload.questions || payload.questions.length === 0) {
    throw new Error('Add at least one quiz question.');
  }

  let skill = 'Skill';
  let classTopic = 'Completed Class';
  let classDate = new Date().toISOString().split('T')[0];
  let targetType: 'individual' | 'group' = 'individual';
  let assignedLearnerIds: string[] = [];

  if (payload.groupSessionId) {
    const grp = db.groupClasses.find((g) => g.id === payload.groupSessionId && g.teacherId === teacherId);
    if (!grp) throw new Error('Completed group class not found for this teacher.');
    if (grp.status !== 'Completed') {
      throw new Error('Mark the group class Completed before publishing a post-class quiz.');
    }
    targetType = 'group';
    skill = grp.skill;
    classTopic = grp.topic;
    classDate = grp.scheduledDate;
    assignedLearnerIds = grp.enrolledLearners
      .filter((l) => l.status === 'Enrolled')
      .map((l) => l.learnerId);
  } else if (payload.bookingId) {
    const bk = db.classBookings.find((b) => b.id === payload.bookingId && b.teacherId === teacherId);
    if (!bk) throw new Error('Completed class booking not found for this teacher.');
    if (bk.status !== 'Completed') {
      throw new Error('Mark the class Completed before creating a post-class quiz.');
    }
    targetType = bk.bookingKind === 'group' ? 'group' : 'individual';
    skill = bk.skill;
    classTopic = bk.topic;
    classDate = bk.scheduledDate;
    assignedLearnerIds = [bk.learnerId];
  } else {
    throw new Error('A post-class quiz must be linked to a completed individual or group class.');
  }

  if (assignedLearnerIds.length === 0) {
    throw new Error('No enrolled learners found on that completed class to assign the quiz.');
  }

  const questions: PostClassQuizQuestion[] = payload.questions.map((q, idx) => ({
    ...q,
    id: `qq_${Date.now()}_${idx}`,
    marks: q.marks || (q.type === 'mcq' ? 2 : 4),
    topicTag: q.topicTag || payload.topicsCovered[0] || classTopic,
  }));

  const objectiveTotal = questions.filter((q) => q.type === 'mcq').reduce((s, q) => s + q.marks, 0);
  const subjectiveTotal = questions.filter((q) => q.type === 'subjective').reduce((s, q) => s + q.marks, 0);
  const quizId = `quiz_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`;

  const attempts: PostClassQuizAttempt[] = assignedLearnerIds.map((lid) => {
    const lu = db.users.find((u) => u.id === lid);
    return {
      id: `att_${quizId}_${lid}`,
      quizId,
      learnerId: lid,
      learnerName: lu?.fullName || 'Learner',
      status: 'Not Started',
      mcqAnswers: {},
      subjectiveAnswers: {},
      objectiveScore: 0,
      objectiveTotal,
      subjectiveScore: 0,
      subjectiveTotal,
      totalScore: 0,
      maxScore: objectiveTotal + subjectiveTotal,
      percentage: 0,
      topicsUnderstood: [],
      topicsNeedingRevision: [],
    };
  });

  const quiz: PostClassQuiz = {
    id: quizId,
    title: payload.title.trim(),
    teacherId: teacher.id,
    teacherName: teacher.fullName,
    skill,
    bookingId: payload.bookingId,
    groupSessionId: payload.groupSessionId,
    classTopic,
    classDate,
    topicsCovered: payload.topicsCovered,
    durationMinutes: Math.max(5, payload.durationMinutes || 10),
    deadline: payload.deadline,
    allowRetake: payload.allowRetake,
    targetType,
    assignedLearnerIds,
    questions,
    attempts,
    createdAt: new Date().toISOString(),
  };

  db.postClassQuizzes.unshift(quiz);

  assignedLearnerIds.forEach((lid) => {
    notify(
      lid,
      'learner',
      'New Post-Class Quiz Assigned',
      `${teacher.fullName} assigned "${quiz.title}" for "${classTopic}". Complete by ${quiz.deadline}.`,
      'quiz',
      '/dashboard/learner'
    );
  });

  return quiz;
};

export const savePostClassQuizDraft = (
  db: EngineDbContext,
  quizId: string,
  learnerId: string,
  mcqAnswers: Record<string, number>,
  subjectiveAnswers: Record<string, string>
): PostClassQuizAttempt => {
  const quiz = db.postClassQuizzes.find((q) => q.id === quizId);
  if (!quiz || !quiz.assignedLearnerIds.includes(learnerId)) {
    throw new Error('Quiz not assigned to your account.');
  }
  const att = quiz.attempts.find((a) => a.learnerId === learnerId);
  if (!att) throw new Error('Quiz attempt record missing.');
  if ((att.status === 'Submitted' || att.status === 'Evaluated') && !quiz.allowRetake) {
    throw new Error('Quiz already submitted; retakes are disabled.');
  }
  att.status = 'In Progress';
  att.mcqAnswers = { ...mcqAnswers };
  att.subjectiveAnswers = { ...subjectiveAnswers };
  att.startedAt = att.startedAt || new Date().toISOString();
  return att;
};

export const submitPostClassQuizAttempt = (
  db: EngineDbContext,
  notify: NotifyFn,
  quizId: string,
  learnerId: string,
  mcqAnswers: Record<string, number>,
  subjectiveAnswers: Record<string, string>
): PostClassQuizAttempt => {
  const quiz = db.postClassQuizzes.find((q) => q.id === quizId);
  if (!quiz || !quiz.assignedLearnerIds.includes(learnerId)) {
    throw new Error('Quiz not assigned to your account.');
  }
  const att = quiz.attempts.find((a) => a.learnerId === learnerId);
  if (!att) throw new Error('Quiz attempt record missing.');
  if ((att.status === 'Submitted' || att.status === 'Evaluated') && !quiz.allowRetake) {
    throw new Error('Duplicate submission blocked: this quiz allows only one submission.');
  }

  let objectiveScore = 0;
  let objectiveTotal = 0;
  let subjectiveTotal = 0;
  const understoodSet = new Set<string>();
  const revisionSet = new Set<string>();
  let hasSubjective = false;

  quiz.questions.forEach((q) => {
    if (q.type === 'mcq') {
      const m = q.marks || 2;
      objectiveTotal += m;
      const chosen = mcqAnswers[q.id];
      if (chosen !== undefined && chosen === q.correctAnswerIndex) {
        objectiveScore += m;
        understoodSet.add(q.topicTag);
      } else {
        revisionSet.add(q.topicTag);
      }
    } else {
      hasSubjective = true;
      subjectiveTotal += q.marks || 4;
    }
  });

  // Topics where learner missed any MCQ stay in revision even if another MCQ matched
  revisionSet.forEach((t) => understoodSet.delete(t));

  const maxScore = objectiveTotal + subjectiveTotal;
  att.mcqAnswers = { ...mcqAnswers };
  att.subjectiveAnswers = { ...subjectiveAnswers };
  att.objectiveScore = objectiveScore;
  att.objectiveTotal = objectiveTotal;
  att.subjectiveScore = 0;
  att.subjectiveTotal = subjectiveTotal;
  att.totalScore = objectiveScore;
  att.maxScore = maxScore;
  att.percentage = maxScore > 0 ? Math.round((objectiveScore / maxScore) * 100) : 0;
  att.topicsUnderstood = Array.from(understoodSet);
  att.topicsNeedingRevision = Array.from(revisionSet);
  att.startedAt = att.startedAt || new Date().toISOString();
  att.submittedAt = new Date().toISOString();

  if (!hasSubjective) {
    att.status = 'Evaluated';
    att.evaluatedAt = att.submittedAt;
  } else {
    att.status = 'Submitted';
  }

  notify(
    quiz.teacherId,
    'teacher',
    hasSubjective ? 'Quiz Submitted (Needs Subjective Review)' : 'Post-Class Quiz Evaluated',
    `${att.learnerName} submitted "${quiz.title}" — Auto MCQ score ${objectiveScore}/${objectiveTotal}.`,
    'quiz',
    '/dashboard/teacher'
  );
  notify(
    learnerId,
    'learner',
    hasSubjective ? 'Quiz Submitted' : 'Quiz Graded Automatically',
    `Submitted "${quiz.title}". Objective score: ${objectiveScore}/${objectiveTotal}${hasSubjective ? ' (subjective response pending teacher review)' : ''}.`,
    'quiz',
    '/dashboard/learner'
  );
  return att;
};

export const evaluatePostClassQuizSubjective = (
  db: EngineDbContext,
  notify: NotifyFn,
  quizId: string,
  learnerId: string,
  teacherId: string,
  subjectiveScores: Record<string, number>,
  subjectiveFeedback: Record<string, string>,
  teacherEvaluationNote: string
): PostClassQuizAttempt => {
  const quiz = db.postClassQuizzes.find((q) => q.id === quizId && q.teacherId === teacherId);
  if (!quiz) throw new Error('Quiz not found for this teacher.');
  const att = quiz.attempts.find((a) => a.learnerId === learnerId);
  if (!att) throw new Error('Learner attempt not found.');

  let subjScore = 0;
  quiz.questions
    .filter((q) => q.type === 'subjective')
    .forEach((q) => {
      const awarded = Math.max(0, Math.min(q.marks || 4, Number(subjectiveScores[q.id] ?? 0)));
      subjScore += awarded;
      if (awarded >= Math.ceil((q.marks || 4) * 0.6)) {
        if (!att.topicsNeedingRevision.includes(q.topicTag) && !att.topicsUnderstood.includes(q.topicTag)) {
          att.topicsUnderstood.push(q.topicTag);
        }
      } else if (!att.topicsNeedingRevision.includes(q.topicTag)) {
        att.topicsNeedingRevision.push(q.topicTag);
      }
    });

  att.subjectiveScores = { ...subjectiveScores };
  att.subjectiveFeedback = { ...subjectiveFeedback };
  att.subjectiveScore = subjScore;
  att.totalScore = att.objectiveScore + subjScore;
  att.percentage = att.maxScore > 0 ? Math.round((att.totalScore / att.maxScore) * 100) : 0;
  att.teacherEvaluationNote = teacherEvaluationNote.trim();
  att.status = 'Evaluated';
  att.evaluatedAt = new Date().toISOString();

  notify(
    learnerId,
    'learner',
    'Quiz Evaluation Complete',
    `${quiz.teacherName} evaluated "${quiz.title}" — Total score: ${att.totalScore}/${att.maxScore} (${att.percentage}%).`,
    'quiz',
    '/dashboard/learner'
  );
  return att;
};
