import { Router } from 'express';
import {
  getTeacherAvailability,
  updateTeacherAvailability,
  getClassBookings,
  createClassBooking,
  requestBookingReschedule,
  respondBookingReschedule,
  cancelClassBooking,
  completeClassBooking,
  getGroupClasses,
  createGroupClass,
  joinGroupClass,
  leaveGroupClass,
  completeGroupClass,
  getWaitlistEntries,
  joinWaitlist,
  respondWaitlistOffer,
  getStudentProgressRecords,
  upsertStudentProgress,
  getPostClassQuizzes,
  createPostClassQuiz,
  submitPostClassQuiz,
  evaluatePostClassQuiz,
} from '../controllers/schedulingController.js';
import { protect, authorize } from '../middleware/auth.js';

const router = Router();

router.get('/availability/:teacherId', getTeacherAvailability);
router.put('/availability', protect, authorize('teacher', 'admin'), updateTeacherAvailability);

router.get('/bookings', protect, getClassBookings);
router.post('/bookings', protect, createClassBooking);
router.post('/bookings/:id/reschedule', protect, requestBookingReschedule);
router.put('/bookings/:id/reschedule/respond', protect, respondBookingReschedule);
router.post('/bookings/:id/cancel', protect, cancelClassBooking);
router.post('/bookings/:id/complete', protect, authorize('teacher', 'admin'), completeClassBooking);

router.get('/groups', getGroupClasses);
router.post('/groups', protect, authorize('teacher', 'admin'), createGroupClass);
router.post('/groups/:id/join', protect, joinGroupClass);
router.post('/groups/:id/leave', protect, leaveGroupClass);
router.post('/groups/:id/complete', protect, authorize('teacher', 'admin'), completeGroupClass);

router.get('/waitlist', protect, getWaitlistEntries);
router.post('/waitlist', protect, joinWaitlist);
router.post('/waitlist/:id/respond', protect, respondWaitlistOffer);

router.get('/progress', protect, getStudentProgressRecords);
router.post('/progress', protect, authorize('teacher', 'admin'), upsertStudentProgress);

router.get('/quizzes', protect, getPostClassQuizzes);
router.post('/quizzes', protect, authorize('teacher', 'admin'), createPostClassQuiz);
router.post('/quizzes/:id/submit', protect, submitPostClassQuiz);
router.post('/quizzes/:id/evaluate', protect, authorize('teacher', 'admin'), evaluatePostClassQuiz);

export default router;
