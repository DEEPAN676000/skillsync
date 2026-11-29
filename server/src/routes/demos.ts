import { Router } from 'express';
import {
  requestDemo,
  getMyDemos,
  getDemoById,
  updateDemoStatus,
  submitFeedback,
  checkCourseDemoStatus,
  getAllDemos,
} from '../controllers/demoController.js';
import { protect, authorize } from '../middleware/auth.js';

const router = Router();

router.post('/request', protect, requestDemo);
router.get('/my', protect, getMyDemos);
router.get('/check/:courseId', protect, checkCourseDemoStatus);
router.get('/all', protect, authorize('admin'), getAllDemos);
router.get('/:id', protect, getDemoById);
router.put('/:id/status', protect, updateDemoStatus);
router.post('/:id/feedback', protect, submitFeedback);

export default router;
