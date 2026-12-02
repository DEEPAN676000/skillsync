export type UserRole = 'learner' | 'teacher';

export type KYCStatus = 'Not Started' | 'Pending' | 'Under Review' | 'Verified';
export type CertificateStatus = 'Pending Review' | 'Under Review' | 'Verified' | 'Rejected';
export type TeacherVerificationStatus = 'Incomplete' | 'In Review' | 'Verified';
export type DemoStatus =
  | 'Requested'
  | 'Accepted'
  | 'Rejected'
  | 'Rescheduled'
  | 'Completed'
  | 'Cancelled';
export type DemoDecision = 'pending' | 'Continue Learning' | 'Not Interested';
export type SubscriptionStatus = 'Active' | 'Cancelled' | 'Payment Failed' | 'Ended';
export type PayoutStatus = 'Scheduled' | 'Processing' | 'Paid' | 'On hold';

export interface AvailabilitySlot {
  dayOfWeek: number;
  dayName?: string;
  startTime: string;
  endTime: string;
  isAvailable: boolean;
}

export interface LearnerRoleProfile {
  interests: string[];
  level: 'Beginner' | 'Intermediate' | 'Advanced';
  mode: 'Online';
  timings: 'Morning' | 'Afternoon' | 'Evening' | 'Weekend';
  goals: string;
  budgetPerMonth: number;
  savedCourses?: string[];
  savedTeachers?: string[];
  followedTeachers?: string[];
  likedReels?: string[];
  progressNotes?: Array<{
    teacherId: string;
    teacherName: string;
    skill: string;
    attended: number;
    total: number;
    note: string;
    updatedAt: string;
  }>;
}

export interface CertificateAICheckResult {
  status: 'Checking' | 'Completed';
  indicator:
    | 'Possible AI-generated content'
    | 'Possible editing or alteration indicators'
    | 'Unable to determine';
  aiProbabilityEstimate: number;
  summary: string;
  checkedAt: string;
}

export interface TeacherCertificate {
  id: string;
  name: string;
  issuingOrganization: string;
  issueDate: string;
  type: string;
  fileName: string;
  status: CertificateStatus;
  rejectionReason?: string;
  aiCheck?: CertificateAICheckResult;
  uploadedAt: string;
}

export interface LiveSessionItem {
  id: string;
  teacherId: string;
  teacherName: string;
  teacherAvatar: string;
  teacherVerified: boolean;
  title: string;
  skill: string;
  description: string;
  scheduledAt: string;
  durationMinutes: number;
  status: 'Live Now' | 'Scheduled' | 'Ended';
  participantsCount: number;
  createdAt: string;
}

export interface PortfolioItem {
  id: string;
  title: string;
  type: 'video' | 'image' | 'link';
  categoryTag: string;
  caption: string;
  mediaUrl?: string;
  externalUrl?: string;
  fileName?: string;
  mediaId?: string;
  createdAt: string;
}

export interface TeacherRoleProfile {
  id: string;
  _id: string;
  title: string;
  bio: string;
  skills: string[];
  experienceYears: number;
  teachingExperience: string;
  currentProfession: string;
  previousTeachingExperience: string;
  mode: 'Online';
  languages: string[];
  location: string;
  availableDays: string[];
  startTime: string;
  endTime: string;
  classDurationMinutes: number; // 30 | 45 | 60 | 90
  pricePerClass: number;
  monthlyFee: number;
  hasFreeDemo: boolean;
  demoDurationMinutes: 15 | 30;
  verificationStatus: TeacherVerificationStatus;
  certificates: TeacherCertificate[];
  portfolio: PortfolioItem[];
  rating: number;
  numReviews: number;
  followersCount: number;
  bankDetails?: {
    accountHolderName: string;
    bankName: string;
    maskedAccountNumber: string;
    ifsc: string;
    linkedAt: string;
  };
}

export interface User {
  id: string;
  _id: string;
  fullName: string;
  name: string;
  email: string;
  passwordHash: string;
  phone: string;
  dob: string;
  location: string;
  avatar: string;
  bio?: string;
  kycStatus: KYCStatus;
  maskedIdRef?: string;
  emailVerified: boolean;
  phoneVerified: boolean;
  isEmailVerified?: boolean;
  activeRole: UserRole;
  role: UserRole; // active role mirror for existing components
  learnerProfile?: LearnerRoleProfile;
  teacherProfile?: TeacherRoleProfile;
  createdAt: string;
}

export interface Category {
  _id: string;
  id?: string;
  name: string;
  slug: string;
  description: string;
  icon: string;
  featured: boolean;
  order: number;
  courseCount?: number;
  teacherCount?: number;
}

export interface TeacherDirectoryItem {
  _id: string;
  id: string;
  userId: string;
  user: User;
  title: string;
  bio: string;
  skills: string[];
  experienceYears: number;
  teachingExperience: string;
  currentProfession: string;
  previousTeachingExperience: string;
  mode: 'Online';
  languages: string[];
  location: string;
  availableDays: string[];
  startTime: string;
  endTime: string;
  classDurationMinutes: number;
  pricePerClass: number;
  hourlyRate: number;
  monthlyFee: number;
  hasFreeDemo: boolean;
  demoDurationMinutes: 15 | 30;
  verificationStatus: TeacherVerificationStatus;
  kycStatus: KYCStatus;
  certificates: TeacherCertificate[];
  portfolio: PortfolioItem[];
  rating: number;
  numReviews: number;
  followersCount: number;
  totalStudentsCount: number;
  featured?: boolean;
  subscriptionTier?: 'basic' | 'premium' | 'pro';
  categories: Category[];
  qualifications: string[];
}

export type TeacherProfile = TeacherDirectoryItem;

export interface ReelComment {
  id: string;
  authorId: string;
  authorName: string;
  authorRole: UserRole;
  text: string;
  createdAt: string;
}

export interface ReelItem {
  _id: string;
  id: string;
  teacherId: string;
  teacherName: string;
  teacherAvatar: string;
  teacherVerified: boolean;
  title: string;
  description: string;
  videoUrl: string;
  mediaId?: string;
  thumbnailUrl: string;
  durationSeconds: number;
  skillTags: string[];
  hashtags: string[];
  likesCount: number;
  comments?: ReelComment[];
  views: number;
  createdAt: string;
}

export interface DemoSessionBooking {
  _id: string;
  id: string;
  learnerId: string;
  learnerFirstName: string;
  learnerFullName: string;
  teacherId: string;
  teacherName: string;
  teacherAvatar: string;
  teacherLocation: string;
  skill: string;
  courseId?: string;
  courseTitle?: string;
  scheduledDate: string; // YYYY-MM-DD
  timeSlot: string; // e.g. "05:00 PM - 05:30 PM IST"
  durationMinutes: number;
  mode: 'Online';
  meetingLink?: string;
  status: DemoStatus;
  suggestedDate?: string;
  suggestedTimeSlot?: string;
  rejectionReason?: string;
  notes?: string;
  instructorNotes?: string;
  learnerDecision: DemoDecision;
  notInterestedReason?: string;
  completedAt?: string;
  createdAt: string;
}

export interface MonthlySubscription {
  id: string;
  learnerId: string;
  learnerName: string;
  teacherId: string;
  teacherName: string;
  teacherAvatar: string;
  skill: string;
  courseTitle: string;
  monthlyPrice: number;
  startDate: string;
  nextPaymentDate: string;
  accessUntilDate?: string;
  status: SubscriptionStatus;
  paymentMethodSummary: string;
  cancelReason?: string;
  classesAttended: number;
  totalClassesGoal: number;
  progressNote?: string;
  createdAt: string;
}

export interface SubscriptionPaymentRecord {
  id: string;
  transactionId: string; // e.g. DEMO-2026-000123
  subscriptionId: string;
  learnerId: string;
  learnerName: string;
  teacherId: string;
  teacherName: string;
  courseTitle: string;
  amount: number;
  methodType: 'UPI' | 'Debit Card' | 'Bank Account';
  maskedMethod: string;
  status: 'Paid' | 'Failed';
  date: string;
}

export interface TeacherReviewRecord {
  id: string;
  teacherId: string;
  learnerId: string;
  learnerPublicName: string; // First name + initial only
  overallRating: number;
  teachingQuality: number;
  communication: number;
  classExperience: number;
  feedback: string;
  createdAt: string;
  updatedAt?: string;
}

export interface RoleNotification {
  _id: string;
  id: string;
  userId: string;
  role: UserRole;
  title: string;
  message: string;
  type: 'demo' | 'booking' | 'payment' | 'review' | 'kyc' | 'certificate' | 'payout' | 'reminder' | 'system';
  link?: string;
  isRead: boolean;
  createdAt: string;
}

export type NotificationItem = RoleNotification;

export interface LessonMaterial {
  title: string;
  fileUrl: string;
  fileType: string;
  fileSize?: string;
}

export interface Lesson {
  _id: string;
  course: string;
  title: string;
  description: string;
  orderIndex: number;
  durationMinutes: number;
  videoUrl?: string;
  thumbnailUrl?: string;
  content?: string;
  isFreePreview: boolean;
  materials?: LessonMaterial[];
}

export interface Course {
  _id: string;
  id?: string;
  teacher: User;
  title: string;
  slug: string;
  description: string;
  category: Category;
  subCategory?: string;
  thumbnail: string;
  promoVideo?: string;
  price: number;
  durationMinutes: number;
  difficulty: 'all_levels' | 'beginner' | 'intermediate' | 'advanced';
  lessonsCount: number;
  requirements: string[];
  whatYouWillLearn: string[];
  status: 'draft' | 'published' | 'archived';
  isApproved: boolean;
  rating: number;
  numReviews: number;
  enrolledCount: number;
  tags: string[];
  createdAt: string;
  hasDemo?: boolean;
}

export interface VideoShowcase {
  _id: string;
  teacher: User;
  title: string;
  description: string;
  category: Category;
  videoUrl: string;
  thumbnailUrl: string;
  durationSeconds: number;
  likes: string[];
  likesCount: number;
  isLiked?: boolean;
  isSaved?: boolean;
  views: number;
  relatedCourse?: Course;
  tags: string[];
  createdAt: string;
}

export interface LiveClass {
  _id: string;
  teacher: User;
  title: string;
  description: string;
  category: Category;
  course?: Course;
  scheduledAt: string;
  durationMinutes: number;
  price: number;
  maxCapacity: number;
  enrolledLearners: Array<{ learner: User; enrolledAt: string }>;
  meetingRoomId: string;
  meetingUrl: string;
  status: 'scheduled' | 'live' | 'completed' | 'cancelled';
  cancellationReason?: string;
}

export interface Booking {
  _id: string;
  learner: User;
  teacher: User;
  course?: Course;
  liveClass?: LiveClass;
  type: 'course_enrollment' | 'live_class' | '1_on_1_session';
  bookingDate: string;
  status: 'pending' | 'confirmed' | 'cancelled' | 'completed' | 'refunded';
  amount: number;
  meetingLink?: string;
  cancellationReason?: string;
  createdAt: string;
}

export interface PaymentTransaction {
  _id: string;
  user: User;
  orderId: string;
  paymentId?: string;
  amount: number;
  currency: string;
  status: 'created' | 'paid' | 'failed' | 'refunded';
  itemType: 'course' | 'live_class' | 'subscription' | 'booking';
  receipt: string;
  createdAt: string;
}

export interface CourseProgress {
  completedLessons: string[] | Lesson[];
  progressPercentage: number;
  lastWatchedLesson?: string;
  isCompleted: boolean;
}

export interface Review {
  _id: string;
  user: User;
  course: string;
  rating: number;
  comment: string;
  isVerifiedLearner: boolean;
  createdAt: string;
}

export interface QuizQuestion {
  _id?: string;
  question: string;
  options: string[];
  correctAnswerIndex: number;
  explanation?: string;
}

export interface Quiz {
  _id: string;
  course: string;
  title: string;
  description?: string;
  passingScore: number;
  questions: QuizQuestion[];
}

export interface Assignment {
  _id: string;
  course: string;
  title: string;
  description: string;
  dueDate: string;
  maxScore: number;
}

export interface SubscriptionPlan {
  id: 'basic' | 'premium' | 'pro';
  name: string;
  price: number;
  billingCycle: string;
  description: string;
  features: string[];
  popular?: boolean;
  limits: {
    maxCourses: number;
    maxVideos: number;
    commissionRate: number;
    priorityDiscovery: boolean;
    analyticsEnabled: boolean;
  };
}

export interface DemoBooking {
  _id: string;
  id?: string;
  learner: User;
  teacher: User;
  course: Course;
  scheduledDate: string;
  timeSlot: string;
  status: 'requested' | 'accepted' | 'rejected' | 'rescheduled' | 'completed' | 'cancelled';
  suggestedTime?: string;
  rejectionReason?: string;
  meetingRoomId?: string;
  meetingLink?: string;
  learnerFeedback?: 'pending' | 'enrolled' | 'not_interested';
  notes?: string;
  instructorNotes?: string;
  completedAt?: string;
  createdAt: string;
}
