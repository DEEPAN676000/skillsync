import { Response } from 'express';
import mongoose from 'mongoose';
import { AuthRequest } from '../middleware/auth.js';
import localStore from '../utils/localStore.js';
import TeacherProfile from '../models/TeacherProfile.js';
import WaitlistEntry from '../models/WaitlistEntry.js';
import StudentProgress from '../models/StudentProgress.js';

const toMins = (hhmm: string): number => {
  const [h, m] = (hhmm || '09:00').split(':').map((n) => parseInt(n, 10));
  return (isNaN(h) ? 9 : h) * 60 + (isNaN(m) ? 0 : m);
};

const overlaps = (s1: string, e1: string, s2: string, e2: string): boolean =>
  toMins(s1) < toMins(e2) && toMins(s2) < toMins(e1);

const uidOf = (u: any): string => String(u?._id || u?.id || '');

const computeDynamicPrice = (
  individualPrice: number,
  tiers: Array<{ participantsCount: number; pricePerLearner: number }>,
  count: number
): number => {
  const sorted = [...(tiers || [])].sort((a, b) => a.participantsCount - b.participantsCount);
  let price = individualPrice || 500;
  for (const t of sorted) {
    if (count >= t.participantsCount) {
      price = Math.min(price, t.pricePerLearner);
    }
  }
  return price;
};

const notifyUser = (
  userId: string,
  title: string,
  message: string,
  type: string,
  link = '/dashboard/learner'
) => {
  localStore.notifications.unshift({
    _id: `notif_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
    recipient: userId,
    title,
    message,
    type,
    link,
    isRead: false,
    createdAt: new Date(),
  });
};

const triggerNextSlotWaitlist = (teacherId: string, scheduledDate: string, startTime: string) => {
  const activeOffer = localStore.waitlistEntries.find(
    (w) =>
      w.targetType === 'slot' &&
      w.teacherId === teacherId &&
      w.scheduledDate === scheduledDate &&
      w.startTime === startTime &&
      w.status === 'Offered'
  );
  if (activeOffer) return activeOffer;

  const next = localStore.waitlistEntries
    .filter(
      (w) =>
        w.targetType === 'slot' &&
        w.teacherId === teacherId &&
        w.scheduledDate === scheduledDate &&
        w.startTime === startTime &&
        w.status === 'Waiting'
    )
    .sort((a, b) => a.position - b.position)[0];
  if (!next) return null;

  next.status = 'Offered';
  next.offeredAt = new Date().toISOString();
  next.offerDeadline = new Date(Date.now() + 18 * 3600 * 1000).toISOString();
  notifyUser(
    next.learnerId,
    'Priority Waitlist Slot Offered',
    `Slot ${scheduledDate} (${next.startTime}-${next.endTime}) with ${next.teacherName || 'your teacher'} is open! Claim before deadline.`,
    'waitlist'
  );
  return next;
};

const triggerNextGroupWaitlist = (groupId: string) => {
  const grp = localStore.groupClasses.find((g) => g.id === groupId);
  if (!grp) return null;
  const activeCount = grp.enrolledLearners.filter((e: any) => e.status === 'Enrolled').length;
  if (activeCount >= grp.maxCapacity) return null;

  const activeOffer = localStore.waitlistEntries.find(
    (w) => w.targetType === 'group' && w.groupSessionId === groupId && w.status === 'Offered'
  );
  if (activeOffer) return activeOffer;

  const next = localStore.waitlistEntries
    .filter((w) => w.targetType === 'group' && w.groupSessionId === groupId && w.status === 'Waiting')
    .sort((a, b) => a.position - b.position)[0];
  if (!next) return null;

  next.status = 'Offered';
  next.offeredAt = new Date().toISOString();
  next.offerDeadline = new Date(Date.now() + 18 * 3600 * 1000).toISOString();
  notifyUser(
    next.learnerId,
    'Group Seat Waitlist Offer',
    `A seat opened in group "${grp.topic}" (${grp.scheduledDate}). Respond before deadline to claim!`,
    'waitlist'
  );
  return next;
};

// GET /api/scheduling/availability/:teacherId
export const getTeacherAvailability = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { teacherId } = req.params;
    const { date } = req.query as { date?: string };

    if (mongoose.connection.readyState === 1) {
      const profile = await TeacherProfile.findOne({ $or: [{ _id: teacherId }, { user: teacherId }] });
      if (!profile) {
        res.status(404).json({ success: false, message: 'Teacher profile not found' });
        return;
      }
      res.status(200).json({ success: true, data: profile.availabilityConfig || {} });
      return;
    }

    const tp = localStore.teacherProfiles.find(
      (p) => p._id === teacherId || uidOf(p.user) === teacherId
    );
    if (!tp) {
      res.status(404).json({ success: false, message: 'Teacher profile not found' });
      return;
    }

    const cfg = tp.availabilityConfig || {
      weekdaySlots: [
        { id: 'wd_1', startTime: '09:00', endTime: '12:00' },
        { id: 'wd_2', startTime: '17:00', endTime: '20:00' },
      ],
      weekendSlots: [{ id: 'we_1', startTime: '10:00', endTime: '14:00' }],
      unavailableDates: [],
      rescheduleDeadlineHours: 6,
      cancellationDeadlineHours: 12,
    };

    const resolvedTeacherId = uidOf(tp.user) || tp._id;
    const checkDate = date || new Date(Date.now() + 86400000).toISOString().split('T')[0];
    const blocked = (cfg.unavailableDates || []).includes(checkDate);
    const dow = new Date(`${checkDate}T12:00:00Z`).getUTCDay();
    const isWeekend = dow === 0 || dow === 6;
    const windows = blocked ? [] : isWeekend ? cfg.weekendSlots || [] : cfg.weekdaySlots || [];

    const slots: Array<{ startTime: string; endTime: string; isBooked: boolean }> = [];
    for (const w of windows) {
      for (let m = toMins(w.startTime); m + 60 <= toMins(w.endTime); m += 60) {
        const s = `${String(Math.floor(m / 60)).padStart(2, '0')}:${String(m % 60).padStart(2, '0')}`;
        const e = `${String(Math.floor((m + 60) / 60)).padStart(2, '0')}:${String((m + 60) % 60).padStart(2, '0')}`;
        const booked =
          localStore.classBookings.some(
            (b) =>
              b.teacherId === resolvedTeacherId &&
              b.scheduledDate === checkDate &&
              (b.status === 'Confirmed' || b.status === 'Reschedule Requested') &&
              overlaps(s, e, b.startTime, b.endTime)
          ) ||
          localStore.groupClasses.some(
            (g) =>
              g.teacherId === resolvedTeacherId &&
              g.scheduledDate === checkDate &&
              g.status !== 'Cancelled' &&
              overlaps(s, e, g.startTime, g.endTime)
          );
        slots.push({ startTime: s, endTime: e, isBooked: booked });
      }
    }

    res.status(200).json({
      success: true,
      data: { config: cfg, date: checkDate, blocked, slots },
    });
  } catch (err: any) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// PUT /api/scheduling/availability
export const updateTeacherAvailability = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const userId = uidOf(req.user);
    const payload = req.body;

    if (mongoose.connection.readyState === 1) {
      const tp = await TeacherProfile.findOneAndUpdate(
        { user: userId },
        {
          availabilityConfig: payload.availabilityConfig ?? payload,
          ...(payload.advanceAmount !== undefined ? { advanceAmount: payload.advanceAmount } : {}),
          ...(payload.packageClassesCount !== undefined ? { packageClassesCount: payload.packageClassesCount } : {}),
        },
        { new: true }
      );
      res.status(200).json({ success: true, data: tp });
      return;
    }

    const tp = localStore.teacherProfiles.find((p) => uidOf(p.user) === userId);
    if (!tp) {
      res.status(404).json({ success: false, message: 'Teacher profile not found' });
      return;
    }
    tp.availabilityConfig = payload.availabilityConfig ?? payload;
    if (payload.advanceAmount !== undefined) tp.advanceAmount = payload.advanceAmount;
    if (payload.packageClassesCount !== undefined) tp.packageClassesCount = payload.packageClassesCount;
    res.status(200).json({ success: true, data: tp });
  } catch (err: any) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// GET /api/scheduling/bookings
export const getClassBookings = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const userId = uidOf(req.user);
    const list = localStore.classBookings.filter(
      (b) => b.learnerId === userId || b.teacherId === userId
    );
    res.status(200).json({ success: true, data: list });
  } catch (err: any) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// POST /api/scheduling/bookings
export const createClassBooking = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const learnerId = uidOf(req.user);
    const {
      teacherId,
      skill,
      topic = 'Live 1-on-1 Session',
      level = 'Beginner',
      scheduleType = 'per_class',
      scheduledDate,
      startTime,
      endTime,
      recurringWeeks = 3,
      monthlyDates,
    } = req.body;

    if (!teacherId || !skill) {
      res.status(400).json({ success: false, message: 'teacherId and skill are required' });
      return;
    }

    const tp = localStore.teacherProfiles.find((p) => uidOf(p.user) === teacherId || p._id === teacherId);
    const resolvedTeacherId = uidOf(tp?.user) || teacherId;
    const unavailableDates: string[] = tp?.availabilityConfig?.unavailableDates || [];

    let dates: Array<{ date: string; startTime: string; endTime: string }> = [];
    if (scheduleType === 'monthly_plan' && Array.isArray(monthlyDates) && monthlyDates.length > 0) {
      dates = monthlyDates;
    } else if (scheduleType === 'weekly_recurring') {
      const base = new Date(`${scheduledDate}T12:00:00Z`);
      for (let i = 0; i < Math.max(2, recurringWeeks); i++) {
        const d = new Date(base);
        d.setUTCDate(d.getUTCDate() + i * 7);
        dates.push({ date: d.toISOString().split('T')[0], startTime, endTime });
      }
    } else {
      dates = [{ date: scheduledDate, startTime, endTime }];
    }

    for (const item of dates) {
      if (unavailableDates.includes(item.date)) {
        res.status(400).json({ success: false, message: `Date ${item.date} is unavailable.` });
        return;
      }
      const conflict = localStore.classBookings.find(
        (b) =>
          (b.teacherId === resolvedTeacherId || b.learnerId === learnerId) &&
          b.scheduledDate === item.date &&
          (b.status === 'Confirmed' || b.status === 'Reschedule Requested') &&
          overlaps(item.startTime, item.endTime, b.startTime, b.endTime)
      );
      if (conflict) {
        res.status(409).json({
          success: false,
          message: `Slot conflict on ${item.date} (${item.startTime}-${item.endTime}). Join Waiting List instead.`,
        });
        return;
      }
    }

    const seriesId = scheduleType === 'per_class' ? undefined : `series_${Date.now()}`;
    const created = dates.map((item, idx) => {
      const obj = {
        id: `cb_${Date.now()}_${idx}`,
        bookingKind: 'individual',
        scheduleType,
        seriesId,
        teacherId: resolvedTeacherId,
        teacherName: tp?.user?.name || 'Teacher',
        learnerId,
        learnerName: req.user?.name || 'Learner',
        skill,
        topic: dates.length > 1 ? `${topic} (#${idx + 1})` : topic,
        level,
        scheduledDate: item.date,
        startTime: item.startTime,
        endTime: item.endTime,
        status: 'Confirmed',
        attendanceStatus: 'Pending',
        createdAt: new Date().toISOString(),
      };
      localStore.classBookings.unshift(obj);
      return obj;
    });

    notifyUser(resolvedTeacherId, 'New Class Booking', `${req.user?.name} booked ${skill}.`, 'booking', '/dashboard/teacher');
    res.status(201).json({ success: true, data: created });
  } catch (err: any) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// POST /api/scheduling/bookings/:id/reschedule
export const requestBookingReschedule = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { id } = req.params;
    const { proposedDate, proposedStartTime, proposedEndTime, reason } = req.body;
    const booking = localStore.classBookings.find((b) => b.id === id);
    if (!booking) {
      res.status(404).json({ success: false, message: 'Booking not found' });
      return;
    }

    const conflict = localStore.classBookings.find(
      (b) =>
        b.id !== id &&
        (b.teacherId === booking.teacherId || b.learnerId === booking.learnerId) &&
        b.scheduledDate === proposedDate &&
        (b.status === 'Confirmed' || b.status === 'Reschedule Requested') &&
        overlaps(proposedStartTime, proposedEndTime, b.startTime, b.endTime)
    );
    if (conflict) {
      res.status(409).json({ success: false, message: 'Proposed replacement slot is already reserved.' });
      return;
    }

    booking.status = 'Reschedule Requested';
    booking.rescheduleRequest = {
      requestedBy: req.user?.role === 'teacher' ? 'teacher' : 'learner',
      proposedDate,
      proposedStartTime,
      proposedEndTime,
      reason: reason || 'Schedule adjustment',
      deadlineAt: new Date(Date.now() + 6 * 3600 * 1000).toISOString(),
      status: 'Pending',
    };
    res.status(200).json({ success: true, data: booking });
  } catch (err: any) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// PUT /api/scheduling/bookings/:id/reschedule/respond
export const respondBookingReschedule = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { id } = req.params;
    const { decision } = req.body;
    const booking = localStore.classBookings.find((b) => b.id === id);
    if (!booking || !booking.rescheduleRequest) {
      res.status(404).json({ success: false, message: 'Reschedule request not found' });
      return;
    }
    const oldDate = booking.scheduledDate;
    const oldStart = booking.startTime;
    if (decision === 'accept') {
      booking.scheduledDate = booking.rescheduleRequest.proposedDate;
      booking.startTime = booking.rescheduleRequest.proposedStartTime;
      booking.endTime = booking.rescheduleRequest.proposedEndTime;
      booking.status = 'Confirmed';
      booking.rescheduleRequest.status = 'Accepted';
      triggerNextSlotWaitlist(booking.teacherId, oldDate, oldStart);
    } else {
      booking.status = 'Confirmed';
      booking.rescheduleRequest.status = 'Declined';
    }
    res.status(200).json({ success: true, data: booking });
  } catch (err: any) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// POST /api/scheduling/bookings/:id/cancel
export const cancelClassBooking = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { id } = req.params;
    const booking = localStore.classBookings.find((b) => b.id === id);
    if (!booking) {
      res.status(404).json({ success: false, message: 'Booking not found' });
      return;
    }
    booking.status = 'Cancelled';
    const offeredWaitlist = triggerNextSlotWaitlist(booking.teacherId, booking.scheduledDate, booking.startTime);
    res.status(200).json({ success: true, data: booking, offeredWaitlist });
  } catch (err: any) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// POST /api/scheduling/bookings/:id/complete
export const completeClassBooking = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { id } = req.params;
    const booking = localStore.classBookings.find((b) => b.id === id);
    if (!booking) {
      res.status(404).json({ success: false, message: 'Booking not found' });
      return;
    }
    booking.status = 'Completed';
    booking.attendanceStatus = req.body.attendanceStatus || 'Present';
    res.status(200).json({ success: true, data: booking });
  } catch (err: any) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// GET /api/scheduling/groups
export const getGroupClasses = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { level, skill } = req.query as { level?: string; skill?: string };
    let list = [...localStore.groupClasses];
    if (level) list = list.filter((g) => g.level === level);
    if (skill) list = list.filter((g) => g.skill.toLowerCase().includes(skill.toLowerCase()));
    res.status(200).json({ success: true, data: list });
  } catch (err: any) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// POST /api/scheduling/groups
export const createGroupClass = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const teacherId = uidOf(req.user);
    const {
      skill,
      topic,
      level = 'Beginner',
      scheduledDate,
      startTime,
      endTime,
      minParticipants = 2,
      maxCapacity = 5,
      individualPrice = 500,
      pricingTiers = [
        { participantsCount: 1, pricePerLearner: 500 },
        { participantsCount: 2, pricePerLearner: 450 },
        { participantsCount: 3, pricePerLearner: 400 },
      ],
    } = req.body;

    const grp = {
      id: `grp_${Date.now()}`,
      teacherId,
      teacherName: req.user?.name || 'Teacher',
      skill,
      topic,
      level,
      scheduledDate,
      startTime,
      endTime,
      minParticipants,
      maxCapacity,
      individualPrice,
      pricingTiers,
      enrolledLearners: [],
      status: 'Scheduled',
      createdAt: new Date().toISOString(),
    };
    localStore.groupClasses.unshift(grp);
    res.status(201).json({ success: true, data: grp });
  } catch (err: any) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// POST /api/scheduling/groups/:id/join
export const joinGroupClass = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { id } = req.params;
    const learnerId = uidOf(req.user);
    const grp = localStore.groupClasses.find((g) => g.id === id);
    if (!grp) {
      res.status(404).json({ success: false, message: 'Group class not found' });
      return;
    }
    const active = grp.enrolledLearners.filter((l: any) => l.status === 'Enrolled');
    if (active.some((l: any) => l.learnerId === learnerId)) {
      res.status(409).json({ success: false, message: 'Already enrolled in this group cohort' });
      return;
    }
    if (active.length >= grp.maxCapacity) {
      res.status(409).json({ success: false, message: 'Group full — join the waiting list' });
      return;
    }

    const newCount = active.length + 1;
    const finalPrice = computeDynamicPrice(grp.individualPrice, grp.pricingTiers, newCount);
    grp.enrolledLearners.push({
      learnerId,
      learnerName: req.user?.name || 'Learner',
      pricePaid: finalPrice,
      status: 'Enrolled',
      attendance: 'Pending',
    });
    // Reconcile uniform group price across all active participants
    grp.enrolledLearners.forEach((p: any) => {
      if (p.status === 'Enrolled') p.pricePaid = finalPrice;
    });
    if (newCount >= grp.maxCapacity) grp.status = 'Full';

    res.status(200).json({ success: true, data: grp, currentPrice: finalPrice });
  } catch (err: any) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// POST /api/scheduling/groups/:id/leave
export const leaveGroupClass = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { id } = req.params;
    const learnerId = uidOf(req.user);
    const grp = localStore.groupClasses.find((g) => g.id === id);
    if (!grp) {
      res.status(404).json({ success: false, message: 'Group class not found' });
      return;
    }
    const entry = grp.enrolledLearners.find((l: any) => l.learnerId === learnerId && l.status === 'Enrolled');
    if (!entry) {
      res.status(404).json({ success: false, message: 'Enrollment not found' });
      return;
    }
    entry.status = 'Cancelled';
    if (grp.status === 'Full') grp.status = 'Scheduled';
    const remaining = grp.enrolledLearners.filter((l: any) => l.status === 'Enrolled');
    const recalculated = computeDynamicPrice(grp.individualPrice, grp.pricingTiers, Math.max(1, remaining.length));
    remaining.forEach((p: any) => (p.pricePaid = recalculated));

    const offeredWaitlist = triggerNextGroupWaitlist(grp.id);
    res.status(200).json({ success: true, data: grp, offeredWaitlist });
  } catch (err: any) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// POST /api/scheduling/groups/:id/complete
export const completeGroupClass = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { id } = req.params;
    const grp = localStore.groupClasses.find((g) => g.id === id);
    if (!grp) {
      res.status(404).json({ success: false, message: 'Group class not found' });
      return;
    }
    grp.status = 'Completed';
    grp.enrolledLearners.forEach((l: any) => {
      if (l.status === 'Enrolled') l.attendance = 'Present';
    });
    res.status(200).json({ success: true, data: grp });
  } catch (err: any) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// GET /api/scheduling/waitlist & POST /api/scheduling/waitlist
export const getWaitlistEntries = async (req: AuthRequest, res: Response): Promise<void> => {
  const userId = uidOf(req.user);
  const items = localStore.waitlistEntries.filter(
    (w) => w.learnerId === userId || w.teacherId === userId
  );
  res.status(200).json({ success: true, data: items });
};

export const joinWaitlist = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const learnerId = uidOf(req.user);
    const { targetType, teacherId, skill, scheduledDate, startTime, endTime, groupSessionId } = req.body;

    const existing = localStore.waitlistEntries.find(
      (w) =>
        w.learnerId === learnerId &&
        (w.status === 'Waiting' || w.status === 'Offered') &&
        (targetType === 'group'
          ? w.groupSessionId === groupSessionId
          : w.teacherId === teacherId && w.scheduledDate === scheduledDate && w.startTime === startTime)
    );
    if (existing) {
      res.status(409).json({ success: false, message: 'Already waiting for this slot/group' });
      return;
    }

    const pos =
      localStore.waitlistEntries.filter(
        (w) =>
          (w.status === 'Waiting' || w.status === 'Offered') &&
          (targetType === 'group'
            ? w.groupSessionId === groupSessionId
            : w.teacherId === teacherId && w.scheduledDate === scheduledDate && w.startTime === startTime)
      ).length + 1;

    const entry = {
      id: `wl_${Date.now()}_${pos}`,
      targetType,
      teacherId,
      learnerId,
      learnerName: req.user?.name || 'Learner',
      skill,
      scheduledDate,
      startTime,
      endTime,
      groupSessionId,
      position: pos,
      status: 'Waiting',
      createdAt: new Date().toISOString(),
    };

    if (mongoose.connection.readyState === 1) {
      await WaitlistEntry.create({
        ...entry,
        teacher: teacherId,
        learner: learnerId,
        timeSlot: `${startTime} - ${endTime}`,
      });
    }
    localStore.waitlistEntries.push(entry);
    res.status(201).json({ success: true, data: entry });
  } catch (err: any) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// POST /api/scheduling/waitlist/:id/respond
export const respondWaitlistOffer = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { id } = req.params;
    const { decision } = req.body;
    const learnerId = uidOf(req.user);
    const entry = localStore.waitlistEntries.find((w) => w.id === id && w.learnerId === learnerId);
    if (!entry) {
      res.status(404).json({ success: false, message: 'Waitlist entry not found' });
      return;
    }
    if (entry.status !== 'Offered') {
      res.status(409).json({ success: false, message: `Offer cannot be claimed (status: ${entry.status})` });
      return;
    }

    if (decision === 'decline') {
      entry.status = 'Declined';
      const cascadedTo =
        entry.targetType === 'group' && entry.groupSessionId
          ? triggerNextGroupWaitlist(entry.groupSessionId)
          : triggerNextSlotWaitlist(entry.teacherId, entry.scheduledDate, entry.startTime);
      res.status(200).json({ success: true, data: entry, cascadedTo });
      return;
    }

    if (entry.targetType === 'group' && entry.groupSessionId) {
      const grp = localStore.groupClasses.find((g) => g.id === entry.groupSessionId);
      const active = grp?.enrolledLearners.filter((l: any) => l.status === 'Enrolled') || [];
      if (!grp || active.length >= grp.maxCapacity) {
        res.status(409).json({ success: false, message: 'Seat already claimed by another learner.' });
        return;
      }
      const pricePaid = computeDynamicPrice(grp.individualPrice, grp.pricingTiers, active.length + 1);
      grp.enrolledLearners.push({ learnerId, learnerName: req.user?.name, pricePaid, status: 'Enrolled', attendance: 'Pending' });
      if (active.length + 1 >= grp.maxCapacity) grp.status = 'Full';
      entry.status = 'Accepted';
      res.status(200).json({ success: true, data: entry, group: grp });
      return;
    }

    // Slot claim atomic check
    const conflict = localStore.classBookings.find(
      (b) =>
        b.teacherId === entry.teacherId &&
        b.scheduledDate === entry.scheduledDate &&
        b.status === 'Confirmed' &&
        overlaps(entry.startTime, entry.endTime, b.startTime, b.endTime)
    );
    if (conflict) {
      res.status(409).json({ success: false, message: 'Slot already claimed.' });
      return;
    }
    entry.status = 'Accepted';
    const booking = {
      id: `cb_wl_${Date.now()}`,
      bookingKind: 'individual',
      scheduleType: 'per_class',
      teacherId: entry.teacherId,
      learnerId,
      learnerName: req.user?.name || 'Learner',
      skill: entry.skill,
      topic: `Waitlist Claimed: ${entry.skill}`,
      scheduledDate: entry.scheduledDate,
      startTime: entry.startTime,
      endTime: entry.endTime,
      status: 'Confirmed',
      createdAt: new Date().toISOString(),
    };
    localStore.classBookings.unshift(booking);
    res.status(200).json({ success: true, data: entry, booking });
  } catch (err: any) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// GET & POST /api/scheduling/progress (Strict Per-Learner Isolation)
export const getStudentProgressRecords = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const userId = uidOf(req.user);
    if (mongoose.connection.readyState === 1) {
      const recs = await StudentProgress.find({ $or: [{ learner: userId }, { teacher: userId }] });
      res.status(200).json({ success: true, data: recs });
      return;
    }
    const recs = localStore.studentProgress.filter(
      (p) => p.learnerId === userId || p.teacherId === userId
    );
    res.status(200).json({ success: true, data: recs });
  } catch (err: any) {
    res.status(500).json({ success: false, message: err.message });
  }
};

export const upsertStudentProgress = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const teacherId = uidOf(req.user);
    const {
      learnerId,
      skill,
      level = 'Beginner',
      bookingId,
      groupSessionId,
      sessionTitle,
      sessionDate,
      attendance = 'Present',
      topicsCovered = [],
      skillsCompleted = [],
      practicalPerformance = '',
      performanceScore = 80,
      areasForImprovement = [],
      teacherFeedback = '',
      nextGoals = [],
      progressPercent = 40,
    } = req.body;

    if (!learnerId || !skill) {
      res.status(400).json({ success: false, message: 'learnerId and skill are required' });
      return;
    }

    if (mongoose.connection.readyState === 1) {
      const created = await StudentProgress.create({
        teacher: teacherId,
        learner: learnerId,
        skill,
        level,
        bookingId,
        groupSessionId,
        sessionTitle,
        sessionDate,
        attendance,
        topicsCovered,
        skillsCompleted,
        practicalPerformance,
        performanceScore,
        areasForImprovement,
        teacherFeedback,
        nextGoals,
        progressPercent,
      });
      res.status(201).json({ success: true, data: created });
      return;
    }

    const existing = localStore.studentProgress.find(
      (p) =>
        p.learnerId === learnerId &&
        p.teacherId === teacherId &&
        ((groupSessionId && p.groupSessionId === groupSessionId) ||
          (bookingId && p.bookingId === bookingId))
    );
    if (existing) {
      Object.assign(existing, {
        attendance,
        topicsCovered,
        skillsCompleted,
        practicalPerformance,
        performanceScore,
        areasForImprovement,
        teacherFeedback,
        nextGoals,
        progressPercent,
        updatedAt: new Date().toISOString(),
      });
      res.status(200).json({ success: true, data: existing });
      return;
    }

    const rec = {
      id: `prog_${Date.now()}_${Math.random().toString(36).slice(2, 5)}`,
      teacherId,
      learnerId,
      skill,
      level,
      bookingId,
      groupSessionId,
      sessionTitle,
      sessionDate,
      attendance,
      topicsCovered,
      skillsCompleted,
      practicalPerformance,
      performanceScore,
      areasForImprovement,
      teacherFeedback,
      nextGoals,
      progressPercent,
      createdAt: new Date().toISOString(),
    };
    localStore.studentProgress.unshift(rec);
    res.status(201).json({ success: true, data: rec });
  } catch (err: any) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// POST-CLASS QUIZZES (/api/scheduling/quizzes)
export const getPostClassQuizzes = async (req: AuthRequest, res: Response): Promise<void> => {
  const userId = uidOf(req.user);
  const role = req.user?.role;
  if (role === 'teacher') {
    const owned = localStore.postClassQuizzes.filter((q) => q.teacherId === userId);
    res.status(200).json({ success: true, data: owned });
    return;
  }
  // Learner: strictly private per-learner attempt view!
  const assigned = localStore.postClassQuizzes
    .filter((q) => q.assignedLearnerIds.includes(userId))
    .map((q) => {
      const { attempts, ...rest } = q;
      const myAttempt = attempts.find((a: any) => a.learnerId === userId) || null;
      return { ...rest, myAttempt };
    });
  res.status(200).json({ success: true, data: assigned });
};

export const createPostClassQuiz = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const teacherId = uidOf(req.user);
    const {
      title,
      bookingId,
      groupSessionId,
      topicsCovered = [],
      durationMinutes = 10,
      deadline,
      allowRetake = false,
      questions = [],
    } = req.body;

    let assignedLearnerIds: string[] = [];
    let skill = 'Skill';
    if (groupSessionId) {
      const grp = localStore.groupClasses.find((g) => g.id === groupSessionId && g.teacherId === teacherId);
      if (!grp || grp.status !== 'Completed') {
        res.status(400).json({ success: false, message: 'Completed group class not found' });
        return;
      }
      skill = grp.skill;
      assignedLearnerIds = grp.enrolledLearners
        .filter((l: any) => l.status === 'Enrolled')
        .map((l: any) => l.learnerId);
    } else if (bookingId) {
      const bk = localStore.classBookings.find((b) => b.id === bookingId && b.teacherId === teacherId);
      if (!bk || bk.status !== 'Completed') {
        res.status(400).json({ success: false, message: 'Completed booking not found' });
        return;
      }
      skill = bk.skill;
      assignedLearnerIds = [bk.learnerId];
    } else {
      res.status(400).json({ success: false, message: 'bookingId or groupSessionId is required' });
      return;
    }

    const qId = `quiz_${Date.now()}`;
    const qList = questions.map((q: any, idx: number) => ({
      ...q,
      id: q.id || `qq_${idx}_${Date.now()}`,
      marks: q.marks || (q.type === 'mcq' ? 2 : 4),
    }));
    const objectiveTotal = qList.filter((x: any) => x.type === 'mcq').reduce((s: number, x: any) => s + x.marks, 0);
    const subjectiveTotal = qList
      .filter((x: any) => x.type === 'subjective')
      .reduce((s: number, x: any) => s + x.marks, 0);

    const quiz = {
      id: qId,
      title,
      teacherId,
      skill,
      bookingId,
      groupSessionId,
      topicsCovered,
      durationMinutes,
      deadline,
      allowRetake,
      assignedLearnerIds,
      questions: qList,
      attempts: assignedLearnerIds.map((lid) => ({
        learnerId: lid,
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
      })),
      createdAt: new Date().toISOString(),
    };

    localStore.postClassQuizzes.unshift(quiz);
    assignedLearnerIds.forEach((lid) =>
      notifyUser(lid, 'New Post-Class Quiz Assigned', `${title} (${skill})`, 'quiz')
    );
    res.status(201).json({ success: true, data: quiz });
  } catch (err: any) {
    res.status(500).json({ success: false, message: err.message });
  }
};

export const submitPostClassQuiz = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { id } = req.params;
    const learnerId = uidOf(req.user);
    const { mcqAnswers = {}, subjectiveAnswers = {} } = req.body;
    const quiz = localStore.postClassQuizzes.find((q) => q.id === id && q.assignedLearnerIds.includes(learnerId));
    if (!quiz) {
      res.status(404).json({ success: false, message: 'Assigned quiz not found' });
      return;
    }
    const att = quiz.attempts.find((a: any) => a.learnerId === learnerId);
    if (!att) {
      res.status(404).json({ success: false, message: 'Attempt not initialized' });
      return;
    }
    if ((att.status === 'Submitted' || att.status === 'Evaluated') && !quiz.allowRetake) {
      res.status(409).json({ success: false, message: 'Quiz already submitted (retake disabled)' });
      return;
    }

    let objScore = 0;
    let objTotal = 0;
    let subjTotal = 0;
    let hasSubj = false;
    quiz.questions.forEach((q: any) => {
      if (q.type === 'mcq') {
        objTotal += q.marks || 2;
        if (mcqAnswers[q.id] === q.correctAnswerIndex) objScore += q.marks || 2;
      } else {
        hasSubj = true;
        subjTotal += q.marks || 4;
      }
    });

    att.mcqAnswers = mcqAnswers;
    att.subjectiveAnswers = subjectiveAnswers;
    att.objectiveScore = objScore;
    att.objectiveTotal = objTotal;
    att.subjectiveTotal = subjTotal;
    att.totalScore = objScore;
    att.maxScore = objTotal + subjTotal;
    att.percentage = att.maxScore > 0 ? Math.round((objScore / att.maxScore) * 100) : 0;
    att.status = hasSubj ? 'Submitted' : 'Evaluated';
    att.submittedAt = new Date().toISOString();

    res.status(200).json({ success: true, data: att });
  } catch (err: any) {
    res.status(500).json({ success: false, message: err.message });
  }
};

export const evaluatePostClassQuiz = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { id } = req.params;
    const teacherId = uidOf(req.user);
    const { learnerId, subjectiveScores = {}, teacherEvaluationNote = '' } = req.body;
    const quiz = localStore.postClassQuizzes.find((q) => q.id === id && q.teacherId === teacherId);
    if (!quiz) {
      res.status(404).json({ success: false, message: 'Quiz not found for teacher' });
      return;
    }
    const att = quiz.attempts.find((a: any) => a.learnerId === learnerId);
    if (!att) {
      res.status(404).json({ success: false, message: 'Learner attempt not found' });
      return;
    }
    const subjScore = Object.values(subjectiveScores).reduce((s: number, v: any) => s + Number(v || 0), 0);
    att.subjectiveScore = subjScore;
    att.totalScore = att.objectiveScore + subjScore;
    att.percentage = att.maxScore > 0 ? Math.round((att.totalScore / att.maxScore) * 100) : 0;
    att.teacherEvaluationNote = teacherEvaluationNote;
    att.status = 'Evaluated';
    att.evaluatedAt = new Date().toISOString();

    res.status(200).json({ success: true, data: att });
  } catch (err: any) {
    res.status(500).json({ success: false, message: err.message });
  }
};
