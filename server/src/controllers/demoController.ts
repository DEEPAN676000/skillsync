import { Response } from 'express';
import mongoose from 'mongoose';
import DemoBooking from '../models/DemoBooking.js';
import Course from '../models/Course.js';
import User from '../models/User.js';
import { AuthRequest } from '../middleware/auth.js';
import { createNotification } from '../utils/notificationHelper.js';
import localStore from '../utils/localStore.js';

// @desc    Request a free demo class for a course
// @route   POST /api/demos/request
export const requestDemo = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const learnerId = (req.user!._id || req.user!.id).toString();
    const { courseId, scheduledDate, timeSlot, notes } = req.body;

    if (!courseId || !scheduledDate || !timeSlot) {
      res.status(400).json({ success: false, message: 'Course ID, scheduled date, and time slot are required.' });
      return;
    }

    if (mongoose.connection.readyState === 1) {
      const course = await Course.findById(courseId);
      if (!course) {
        res.status(404).json({ success: false, message: 'Course not found.' });
        return;
      }

      // Check if duplicate demo booking exists
      const existingDemo = await DemoBooking.findOne({
        learner: learnerId,
        course: courseId,
        status: { $ne: 'cancelled' },
      });

      if (existingDemo) {
        res.status(400).json({
          success: false,
          message: 'You have already requested or booked a free demo class for this course.',
          demo: existingDemo,
        });
        return;
      }

      const teacherId = (course.teacher?._id || course.teacher).toString();

      const newDemo = await DemoBooking.create({
        learner: learnerId,
        teacher: teacherId,
        course: courseId,
        scheduledDate,
        timeSlot,
        notes: notes || '',
        status: 'requested',
        meetingRoomId: '',
        meetingLink: '',
        learnerFeedback: 'pending',
      });

      await createNotification({
        recipientId: teacherId,
        title: 'New Free Demo Request 🎓',
        message: `A learner requested a free demo for "${course.title}" on ${scheduledDate} at ${timeSlot}.`,
        type: 'booking',
        link: '/dashboard/teacher',
        sendEmailAlert: true,
      });

      res.status(201).json({
        success: true,
        message: 'Free demo class requested successfully! Waiting for instructor confirmation.',
        data: newDemo,
      });
    } else {
      const course = localStore.courses.find((c) => c._id === courseId || c.id === courseId);
      if (!course) {
        res.status(404).json({ success: false, message: 'Course not found.' });
        return;
      }

      const existingDemo = localStore.demoBookings.find((d) => {
        const lId = d.learner?._id?.toString() || d.learner?.id?.toString() || d.learner?.toString();
        const cId = d.course?._id?.toString() || d.course?.id?.toString() || d.course?.toString();
        return lId === learnerId && cId === courseId && d.status !== 'cancelled';
      });

      if (existingDemo) {
        res.status(400).json({
          success: false,
          message: 'You have already requested or booked a free demo class for this course.',
          demo: existingDemo,
        });
        return;
      }

      const teacherUser = course.teacher;
      const teacherId = (teacherUser?._id || teacherUser?.id || teacherUser).toString();
      const demoId = `demo_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`;

      const newDemo = {
        _id: demoId,
        id: demoId,
        learner: req.user,
        teacher: teacherUser,
        course: course,
        scheduledDate,
        timeSlot,
        notes: notes || '',
        status: 'requested',
        meetingRoomId: '',
        meetingLink: '',
        learnerFeedback: 'pending',
        createdAt: new Date(),
      };

      localStore.demoBookings.push(newDemo);

      await createNotification({
        recipientId: teacherId,
        title: 'New Free Demo Request 🎓',
        message: `A learner requested a free demo for "${course.title}" on ${scheduledDate} at ${timeSlot}.`,
        type: 'booking',
        link: '/dashboard/teacher',
        sendEmailAlert: true,
      });

      res.status(201).json({
        success: true,
        message: 'Free demo class requested successfully! Waiting for instructor confirmation.',
        data: newDemo,
      });
    }
  } catch (error: any) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Get my demo bookings (as learner or teacher)
// @route   GET /api/demos/my
export const getMyDemos = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const userId = (req.user!._id || req.user!.id).toString();
    const isTeacher = req.user!.role === 'teacher';
    const { status } = req.query;

    if (mongoose.connection.readyState === 1) {
      const query: any = isTeacher ? { teacher: userId } : { learner: userId };
      if (status && status !== 'all') {
        query.status = status;
      }

      const demos = await DemoBooking.find(query)
        .populate('learner', 'name email avatar phone')
        .populate('teacher', 'name email avatar phone')
        .populate('course', 'title slug thumbnail price difficulty durationMinutes')
        .sort({ createdAt: -1 });

      res.status(200).json({ success: true, data: demos });
    } else {
      let demos = localStore.demoBookings.filter((d) => {
        const learnerId = d.learner?._id?.toString() || d.learner?.id?.toString() || d.learner?.toString();
        const teacherId = d.teacher?._id?.toString() || d.teacher?.id?.toString() || d.teacher?.toString();
        return isTeacher ? teacherId === userId : learnerId === userId;
      });

      if (status && status !== 'all') {
        demos = demos.filter((d) => d.status === status);
      }

      res.status(200).json({ success: true, data: demos });
    }
  } catch (error: any) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Get demo booking by ID
// @route   GET /api/demos/:id
export const getDemoById = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const userId = (req.user!._id || req.user!.id).toString();
    const isAdmin = req.user!.role === 'admin';

    if (mongoose.connection.readyState === 1) {
      const demo = await DemoBooking.findById(req.params.id)
        .populate('learner', 'name email avatar phone')
        .populate('teacher', 'name email avatar phone')
        .populate('course');

      if (!demo) {
        res.status(404).json({ success: false, message: 'Demo booking not found' });
        return;
      }

      const learnerId = (demo.learner?._id || demo.learner).toString();
      const teacherId = (demo.teacher?._id || demo.teacher).toString();

      if (!isAdmin && learnerId !== userId && teacherId !== userId) {
        res.status(403).json({ success: false, message: 'Not authorized to view this demo' });
        return;
      }

      res.status(200).json({ success: true, data: demo });
    } else {
      const demo = localStore.demoBookings.find((d) => d._id === req.params.id || d.id === req.params.id);
      if (!demo) {
        res.status(404).json({ success: false, message: 'Demo booking not found' });
        return;
      }

      const learnerId = (demo.learner?._id || demo.learner?.id || demo.learner).toString();
      const teacherId = (demo.teacher?._id || demo.teacher?.id || demo.teacher).toString();

      if (!isAdmin && learnerId !== userId && teacherId !== userId) {
        res.status(403).json({ success: false, message: 'Not authorized to view this demo' });
        return;
      }

      res.status(200).json({ success: true, data: demo });
    }
  } catch (error: any) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Instructor actions: Accept, Reject, Suggest time, or Mark Complete
// @route   PUT /api/demos/:id/status
export const updateDemoStatus = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { action, suggestedTime, rejectionReason, notes } = req.body;
    const userId = (req.user!._id || req.user!.id).toString();
    const isAdmin = req.user!.role === 'admin';

    if (!['accept', 'reject', 'suggest_time', 'complete', 'cancel'].includes(action)) {
      res.status(400).json({ success: false, message: 'Invalid action provided.' });
      return;
    }

    if (mongoose.connection.readyState === 1) {
      const demo = await DemoBooking.findById(req.params.id)
        .populate('learner', 'name email')
        .populate('course', 'title');

      if (!demo) {
        res.status(404).json({ success: false, message: 'Demo booking not found' });
        return;
      }

      const isTeacher = demo.teacher.toString() === userId;
      const isLearner = demo.learner?._id?.toString() === userId;

      if (!isTeacher && !isAdmin && !(action === 'cancel' && isLearner)) {
        res.status(403).json({ success: false, message: 'Not authorized to update this demo booking' });
        return;
      }

      const courseTitle = (demo.course as any)?.title || 'Course';

      if (action === 'accept') {
        const roomId = `SkillSync_Demo_${demo.course._id}_${demo._id.toString().slice(-6)}`;
        demo.status = 'accepted';
        demo.meetingRoomId = roomId;
        demo.meetingLink = `https://meet.jit.si/${roomId}`;
        if (notes) demo.instructorNotes = notes;

        await createNotification({
          recipientId: (demo.learner as any)._id,
          title: 'Demo Class Accepted! 🎉',
          message: `Your free demo class for "${courseTitle}" has been confirmed! Video conference room link is now available.`,
          type: 'booking',
          link: '/dashboard/learner',
          sendEmailAlert: true,
        });
      } else if (action === 'reject') {
        demo.status = 'rejected';
        demo.rejectionReason = rejectionReason || 'Instructor is unavailable at the requested time slot.';

        await createNotification({
          recipientId: (demo.learner as any)._id,
          title: 'Demo Class Update',
          message: `Your demo request for "${courseTitle}" could not be scheduled: ${demo.rejectionReason}`,
          type: 'booking',
          link: '/dashboard/learner',
          sendEmailAlert: true,
        });
      } else if (action === 'suggest_time') {
        demo.status = 'rescheduled';
        demo.suggestedTime = suggestedTime || 'Please check new suggested timing';

        await createNotification({
          recipientId: (demo.learner as any)._id,
          title: 'Alternative Demo Time Suggested ⏰',
          message: `Instructor suggested another time for "${courseTitle}": ${demo.suggestedTime}`,
          type: 'booking',
          link: '/dashboard/learner',
          sendEmailAlert: true,
        });
      } else if (action === 'complete') {
        demo.status = 'completed';
        demo.completedAt = new Date();

        await createNotification({
          recipientId: (demo.learner as any)._id,
          title: 'Demo Class Completed! 🌟',
          message: `How was your demo experience for "${courseTitle}"? Please select Enrol in Course or Not Interested in your dashboard.`,
          type: 'system',
          link: '/dashboard/learner',
          sendEmailAlert: true,
        });
      } else if (action === 'cancel') {
        demo.status = 'cancelled';
      }

      await demo.save();
      res.status(200).json({ success: true, message: `Demo status updated to ${demo.status}`, data: demo });
    } else {
      const demo = localStore.demoBookings.find((d) => d._id === req.params.id || d.id === req.params.id);
      if (!demo) {
        res.status(404).json({ success: false, message: 'Demo booking not found' });
        return;
      }

      const teacherId = (demo.teacher?._id || demo.teacher?.id || demo.teacher).toString();
      const learnerId = (demo.learner?._id || demo.learner?.id || demo.learner).toString();
      const isTeacher = teacherId === userId;
      const isLearner = learnerId === userId;

      if (!isTeacher && !isAdmin && !(action === 'cancel' && isLearner)) {
        res.status(403).json({ success: false, message: 'Not authorized to update this demo booking' });
        return;
      }

      const courseTitle = demo.course?.title || 'Course';

      if (action === 'accept') {
        const roomId = `SkillSync_Demo_${demo.course?._id || 'crs'}_${demo._id.slice(-6)}`;
        demo.status = 'accepted';
        demo.meetingRoomId = roomId;
        demo.meetingLink = `https://meet.jit.si/${roomId}`;
        if (notes) demo.instructorNotes = notes;

        await createNotification({
          recipientId: learnerId,
          title: 'Demo Class Accepted! 🎉',
          message: `Your free demo class for "${courseTitle}" has been confirmed! Video conference room link is now available.`,
          type: 'booking',
          link: '/dashboard/learner',
          sendEmailAlert: true,
        });
      } else if (action === 'reject') {
        demo.status = 'rejected';
        demo.rejectionReason = rejectionReason || 'Instructor is unavailable at the requested time slot.';

        await createNotification({
          recipientId: learnerId,
          title: 'Demo Class Update',
          message: `Your demo request for "${courseTitle}" could not be scheduled: ${demo.rejectionReason}`,
          type: 'booking',
          link: '/dashboard/learner',
          sendEmailAlert: true,
        });
      } else if (action === 'suggest_time') {
        demo.status = 'rescheduled';
        demo.suggestedTime = suggestedTime || 'Please check new suggested timing';

        await createNotification({
          recipientId: learnerId,
          title: 'Alternative Demo Time Suggested ⏰',
          message: `Instructor suggested another time for "${courseTitle}": ${demo.suggestedTime}`,
          type: 'booking',
          link: '/dashboard/learner',
          sendEmailAlert: true,
        });
      } else if (action === 'complete') {
        demo.status = 'completed';
        demo.completedAt = new Date();

        await createNotification({
          recipientId: learnerId,
          title: 'Demo Class Completed! 🌟',
          message: `How was your demo experience for "${courseTitle}"? Please select Enrol in Course or Not Interested in your dashboard.`,
          type: 'system',
          link: '/dashboard/learner',
          sendEmailAlert: true,
        });
      } else if (action === 'cancel') {
        demo.status = 'cancelled';
      }

      res.status(200).json({ success: true, message: `Demo status updated to ${demo.status}`, data: demo });
    }
  } catch (error: any) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Learner post-demo prompt feedback ('enrolled' or 'not_interested')
// @route   POST /api/demos/:id/feedback
export const submitFeedback = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { feedback } = req.body;
    const userId = (req.user!._id || req.user!.id).toString();

    if (!['enrolled', 'not_interested'].includes(feedback)) {
      res.status(400).json({ success: false, message: 'Feedback must be either "enrolled" or "not_interested".' });
      return;
    }

    if (mongoose.connection.readyState === 1) {
      const demo = await DemoBooking.findById(req.params.id);
      if (!demo) {
        res.status(404).json({ success: false, message: 'Demo booking not found' });
        return;
      }

      if (demo.learner.toString() !== userId) {
        res.status(403).json({ success: false, message: 'Not authorized to provide feedback on this demo' });
        return;
      }

      demo.learnerFeedback = feedback;
      await demo.save();

      res.status(200).json({
        success: true,
        message: feedback === 'enrolled'
          ? 'Great! You can now proceed to complete course enrollment.'
          : 'Thank you for your feedback! No charges have been applied.',
        data: demo,
      });
    } else {
      const demo = localStore.demoBookings.find((d) => d._id === req.params.id || d.id === req.params.id);
      if (!demo) {
        res.status(404).json({ success: false, message: 'Demo booking not found' });
        return;
      }

      const learnerId = (demo.learner?._id || demo.learner?.id || demo.learner).toString();
      if (learnerId !== userId) {
        res.status(403).json({ success: false, message: 'Not authorized to provide feedback on this demo' });
        return;
      }

      demo.learnerFeedback = feedback;

      res.status(200).json({
        success: true,
        message: feedback === 'enrolled'
          ? 'Great! You can now proceed to complete course enrollment.'
          : 'Thank you for your feedback! No charges have been applied.',
        data: demo,
      });
    }
  } catch (error: any) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Check demo status for learner & course
// @route   GET /api/demos/check/:courseId
export const checkCourseDemoStatus = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const userId = (req.user!._id || req.user!.id).toString();
    const { courseId } = req.params;

    if (mongoose.connection.readyState === 1) {
      const demo = await DemoBooking.findOne({
        learner: userId,
        course: courseId,
        status: { $ne: 'cancelled' },
      }).sort({ createdAt: -1 });

      res.status(200).json({
        success: true,
        hasDemo: !!demo,
        demo: demo || null,
      });
    } else {
      const demo = localStore.demoBookings.find((d) => {
        const lId = (d.learner?._id || d.learner?.id || d.learner).toString();
        const cId = (d.course?._id || d.course?.id || d.course).toString();
        return lId === userId && cId === courseId && d.status !== 'cancelled';
      });

      res.status(200).json({
        success: true,
        hasDemo: !!demo,
        demo: demo || null,
      });
    }
  } catch (error: any) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Admin: get all demo bookings across platform
// @route   GET /api/demos/all
export const getAllDemos = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    if (mongoose.connection.readyState === 1) {
      const demos = await DemoBooking.find()
        .populate('learner', 'name email avatar phone')
        .populate('teacher', 'name email avatar phone')
        .populate('course', 'title price thumbnail slug')
        .sort({ createdAt: -1 });

      const stats = {
        total: demos.length,
        requested: demos.filter((d) => d.status === 'requested').length,
        accepted: demos.filter((d) => d.status === 'accepted').length,
        completed: demos.filter((d) => d.status === 'completed').length,
        rejected: demos.filter((d) => d.status === 'rejected').length,
        rescheduled: demos.filter((d) => d.status === 'rescheduled').length,
      };

      res.status(200).json({ success: true, stats, data: demos });
    } else {
      const demos = localStore.demoBookings;
      const stats = {
        total: demos.length,
        requested: demos.filter((d) => d.status === 'requested').length,
        accepted: demos.filter((d) => d.status === 'accepted').length,
        completed: demos.filter((d) => d.status === 'completed').length,
        rejected: demos.filter((d) => d.status === 'rejected').length,
        rescheduled: demos.filter((d) => d.status === 'rescheduled').length,
      };

      res.status(200).json({ success: true, stats, data: demos });
    }
  } catch (error: any) {
    res.status(500).json({ success: false, message: error.message });
  }
};
