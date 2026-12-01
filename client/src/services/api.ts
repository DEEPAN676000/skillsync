import storageService from './storageService.js';
import localDataService from './localDataService.js';

interface MockResponse<T = any> {
  data: T;
  status: number;
  statusText: string;
}

const ok = <T>(data: T): MockResponse<T> => ({
  data,
  status: 200,
  statusText: 'OK (SkillSync Mock Store)',
});

const handleMockRequest = async (method: string, rawUrl: string, body?: any, params?: any): Promise<MockResponse> => {
  const url = rawUrl.replace(/^\/api/, '');
  const currentUser = storageService.getCurrentUser();
  const currentUserId = currentUser?.id || 'usr_aarav';

  // 1. Categories
  if (url === '/categories' && method === 'get') {
    return ok({ success: true, data: storageService.getCategories() });
  }

  // 2. Courses
  if (url === '/courses' && method === 'get') {
    const list = storageService.getCourses(params);
    return ok({
      success: true,
      data: list,
      pagination: { page: 1, pages: 1, total: list.length },
    });
  }
  if (url.match(/^\/courses\/[^/]+$/) && method === 'get') {
    const id = url.split('/')[2];
    const details = storageService.getCourseById(id);
    if (!details) {
      throw new Error('Course not found');
    }
    const isSubscribed = currentUser
      ? storageService.getSubscriptionsForLearner(currentUser.id).some(
          (s) => s.teacherId === details.course.teacher.id && s.status === 'Active'
        )
      : false;
    return ok({
      success: true,
      course: details.course,
      lessons: details.lessons,
      teacherProfile: details.teacherProfile,
      reviews: details.reviews,
      isEnrolled: isSubscribed,
    });
  }

  // 3. Teachers
  if (url === '/teachers' && method === 'get') {
    const all = storageService.getAllTeachers();
    const limit = params?.limit ? Number(params.limit) : all.length;
    return ok({
      success: true,
      data: all.slice(0, limit),
      pagination: { page: 1, pages: 1, total: all.length },
    });
  }
  if (url.match(/^\/teachers\/[^/]+$/) && method === 'get') {
    const id = url.split('/')[2];
    const profile = storageService.getTeacherById(id);
    if (!profile) throw new Error('Teacher not found');
    const courses = storageService.getCourses().filter((c) => c.teacher.id === profile.userId);
    const reels = storageService.getTeacherReels(profile.userId);
    const reviews = storageService.getReviewsForTeacher(profile.userId);
    return ok({ success: true, profile, courses, videos: reels, reviews });
  }

  // 4. Live Classes
  if (url === '/live-classes' && method === 'get') {
    return ok({ success: true, data: storageService.getLiveClasses() });
  }
  if (url.match(/^\/live-classes\/[^/]+$/) && method === 'get') {
    const id = url.split('/')[2];
    const lc = storageService.getLiveClasses().find((l) => l._id === id);
    return ok({ success: true, data: lc });
  }

  // 5. Notifications
  if (url === '/notifications' && method === 'get') {
    if (!currentUser) return ok({ success: true, data: [], unreadCount: 0 });
    const data = storageService.getNotificationsForUserRole(currentUser.id, currentUser.activeRole);
    const unreadCount = storageService.getUnreadCountForUserRole(currentUser.id, currentUser.activeRole);
    return ok({ success: true, data, unreadCount });
  }
  if (url.match(/^\/notifications\/[^/]+\/read$/) && method === 'put') {
    const id = url.split('/')[2];
    storageService.markNotificationRead(id);
    return ok({ success: true });
  }
  if ((url === '/notifications/read-all' || url === '/notifications/mark-all-read') && method === 'put') {
    if (currentUser) storageService.markAllNotificationsRead(currentUser.id, currentUser.activeRole);
    return ok({ success: true });
  }

  // 6. Videos / Reels
  if (url === '/videos' && method === 'get') {
    return ok({ success: true, data: storageService.getReels(params?.category) });
  }

  // Fallback for quizzes / assignments / course lessons in legacy CourseLearnPage
  if (url.match(/^\/lessons\/[^/]+\/complete$/) && method === 'post') {
    return ok(localDataService.markLessonComplete(url.split('/')[2], currentUserId));
  }

  return ok({ success: true, data: [] });
};

const API = {
  get: (url: string, config?: { params?: any; headers?: any }) => handleMockRequest('get', url, undefined, config?.params),
  post: (url: string, data?: any, config?: { params?: any; headers?: any }) => handleMockRequest('post', url, data, config?.params),
  put: (url: string, data?: any, config?: { params?: any; headers?: any }) => handleMockRequest('put', url, data, config?.params),
  delete: (url: string, config?: { params?: any; headers?: any }) => handleMockRequest('delete', url, undefined, config?.params),
};

export default API;
