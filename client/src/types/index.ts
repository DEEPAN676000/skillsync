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

export interface ResumeMeta {
  fileName: string;
  fileSize: number;
  uploadedAt: string;
  summary?: string;
}

export interface TeacherVerificationBreakdown {
  identityKyc: 'Pending' | 'Verified';
  qualifications: 'Incomplete' | 'Pending Review' | 'Verified' | 'Rejected';
  skillAssessment: {
    status: 'Not Taken' | 'Pending Review' | 'Passed';
    score: number;
    completedAt?: string;
    primarySkill?: string;
  };
  demoEvaluation: {
    status: 'Not Started' | 'Pending Evaluation' | 'Passed' | 'Needs Improvement';
    score?: number;
    evaluatorId?: string;
    evaluatorName?: string;
    evaluatorCategory?: string;
    notes?: string;
    evaluatedAt?: string;
  };
  isNewSkillCategory?: boolean;
  newSkillNames?: string[];
  categoryReviewersAvailable?: string[];
}

export interface SkillExchangeRequest {
  id: string;
  fromUserId: string;
  fromUserName: string;
  fromUserAvatar: string;
  toUserId: string;
  toUserName: string;
  toUserAvatar: string;
  offeredSkill: string;
  requestedSkill: string;
  proposedSchedule: string;
  message?: string;
  mode: 'Online';
  status: 'Requested' | 'Accepted' | 'Completed' | 'Declined';
  createdAt: string;
  updatedAt?: string;
}

export interface ClassSessionLog {
  id: string;
  date: string;
  topic: string;
  durationMinutes: number;
  loggedBy: 'teacher' | 'learner';
  note?: string;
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
  advanceAmount?: number; // Configurable continuity advance (e.g. ₹50, ₹300)
  packageClassesCount?: number; // Classes included in monthly package (e.g. 8, 12)
  packageDurationDays?: number; // Default 30
  cancellationPolicy?: string;
  availabilityConfig?: TeacherAvailabilityConfig;
  defaultMaxGroupCapacity?: number;
  defaultGroupPricingTiers?: DynamicPricingTier[];
  hasFreeDemo: boolean;
  demoDurationMinutes: 15 | 30;
  verificationStatus: TeacherVerificationStatus;
  certificates: TeacherCertificate[];
  portfolio: PortfolioItem[];
  resume?: ResumeMeta;
  verificationBreakdown?: TeacherVerificationBreakdown;
  openToSkillExchange?: boolean;
  exchangeDesiredSkills?: string[];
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
  advanceAmount?: number;
  packageClassesCount?: number;
  packageDurationDays?: number;
  cancellationPolicy?: string;
  availabilityConfig?: TeacherAvailabilityConfig;
  defaultMaxGroupCapacity?: number;
  defaultGroupPricingTiers?: DynamicPricingTier[];
  hasFreeDemo: boolean;
  demoDurationMinutes: 15 | 30;
  verificationStatus: TeacherVerificationStatus;
  kycStatus: KYCStatus;
  certificates: TeacherCertificate[];
  portfolio: PortfolioItem[];
  resume?: ResumeMeta;
  verificationBreakdown?: TeacherVerificationBreakdown;
  openToSkillExchange?: boolean;
  exchangeDesiredSkills?: string[];
  joinedRecently?: boolean;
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
  sessionLogs?: ClassSessionLog[];
  packageDurationDays?: number;
  advanceAmount?: number;
  remainingBalance?: number;
  cancellationPolicy?: string;
  packageChangeRequest?: {
    id: string;
    type: 'change_teacher' | 'cancel_refund' | 'refund_request';
    reason: string;
    requestedTeacherId?: string;
    status: 'Pending' | 'Approved' | 'Resolved' | 'Declined';
    resolutionNote?: string;
    createdAt: string;
    resolvedAt?: string;
  };
  isDemoData?: boolean;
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
  type:
    | 'demo'
    | 'booking'
    | 'reschedule'
    | 'group'
    | 'waitlist'
    | 'progress'
    | 'quiz'
    | 'payment'
    | 'review'
    | 'kyc'
    | 'certificate'
    | 'payout'
    | 'reminder'
    | 'exchange'
    | 'system';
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

// ============================================================
// MODULES 1-7: FLEXIBLE SCHEDULING, GROUPS, PRICING, WAITLIST,
// CONTINUITY, PER-LEARNER PROGRESS & POST-CLASS QUIZZES
// ============================================================

export type SkillLevel = 'Beginner' | 'Intermediate' | 'Advanced';
export type SchedulingOption = 'per_class' | 'weekly_recurring' | 'monthly_plan';

export interface DailyTimeWindow {
  id: string;
  startTime: string; // "HH:mm" e.g. "09:00"
  endTime: string; // "HH:mm" e.g. "11:00"
}

export interface TeacherAvailabilityConfig {
  weekdaySlots: DailyTimeWindow[]; // Mon-Fri multi-slots
  weekendSlots: DailyTimeWindow[]; // Sat-Sun different schedule
  daySpecificSlots?: Record<string, DailyTimeWindow[]>; // optional Mon..Sun overrides
  unavailableDates: string[]; // YYYY-MM-DD blocked dates
  rescheduleDeadlineHours: number; // default e.g. 6
  cancellationDeadlineHours: number; // default e.g. 12
}

export interface DynamicPricingTier {
  participantsCount: number; // 1, 2, 3, 4, 5 (or min threshold)
  pricePerLearner: number;
}

export interface ClassBooking {
  id: string;
  bookingKind: 'individual' | 'group';
  scheduleType: SchedulingOption;
  seriesId?: string; // links recurring or monthly planned sessions
  packageId?: string; // links monthly continuity package if applicable
  groupSessionId?: string;
  teacherId: string;
  teacherName: string;
  teacherAvatar: string;
  learnerId: string;
  learnerName: string;
  skill: string;
  topic: string;
  level: SkillLevel;
  scheduledDate: string; // YYYY-MM-DD
  timeSlot: string; // e.g. "06:00 PM - 07:00 PM IST"
  startTime: string; // "18:00"
  endTime: string; // "19:00"
  durationMinutes: number;
  mode: 'Online';
  meetingLink?: string;
  status: 'Confirmed' | 'Completed' | 'Cancelled' | 'Reschedule Requested' | 'Waiting Approval';
  attendanceStatus?: 'Pending' | 'Present' | 'Absent';
  pricePaid: number;
  baseIndividualPrice: number;
  reconciledDifference?: number;
  notes?: string;
  rescheduleRequest?: {
    requestedBy: 'learner' | 'teacher';
    proposedDate: string;
    proposedTimeSlot: string;
    proposedStartTime: string;
    proposedEndTime: string;
    reason: string;
    deadlineAt: string;
    status: 'Pending' | 'Accepted' | 'Declined';
    requestedAt: string;
  };
  isDemoData?: boolean;
  createdAt: string;
  updatedAt?: string;
}

export interface GroupParticipantRecord {
  learnerId: string;
  learnerName: string;
  learnerAvatar: string;
  learnerLevel: SkillLevel;
  bookedAt: string;
  pricePaid: number;
  reconciledDiff?: number;
  attendance: 'Pending' | 'Present' | 'Absent';
  bookingId: string;
  status: 'Enrolled' | 'Cancelled';
}

export interface GroupClassSession {
  id: string;
  teacherId: string;
  teacherName: string;
  teacherAvatar: string;
  skill: string;
  topic: string;
  level: SkillLevel;
  description: string;
  scheduledDate: string; // YYYY-MM-DD
  startTime: string; // "19:00"
  endTime: string; // "20:00"
  timeSlot: string; // "07:00 PM - 08:00 PM IST"
  durationMinutes: number;
  minParticipants: number;
  maxCapacity: number;
  individualPrice: number;
  pricingTiers: DynamicPricingTier[];
  enrolledLearners: GroupParticipantRecord[];
  proposedByLearnerId?: string;
  proposedByLearnerName?: string;
  teacherApprovalRequired?: boolean;
  status: 'Scheduled' | 'Proposed' | 'Full' | 'Completed' | 'Cancelled';
  meetingLink: string;
  mode: 'Online';
  isDemoData?: boolean;
  createdAt: string;
}

export interface WaitlistEntry {
  id: string;
  targetType: 'slot' | 'group';
  teacherId: string;
  teacherName: string;
  learnerId: string;
  learnerName: string;
  learnerEmail?: string;
  skill: string;
  level?: SkillLevel;
  scheduledDate: string;
  timeSlot: string;
  startTime: string;
  endTime: string;
  groupSessionId?: string;
  groupTopic?: string;
  position: number;
  status: 'Waiting' | 'Offered' | 'Accepted' | 'Declined' | 'Expired';
  offeredAt?: string;
  offerDeadline?: string;
  notes?: string;
  createdAt: string;
}

export interface StudentProgressRecord {
  id: string;
  teacherId: string;
  teacherName: string;
  learnerId: string;
  learnerName: string;
  skill: string;
  level: SkillLevel;
  bookingId?: string;
  groupSessionId?: string;
  sessionTitle: string;
  sessionDate: string;
  attendance: 'Present' | 'Absent' | 'Excused';
  topicsCovered: string[];
  skillsCompleted: string[];
  practicalPerformance: string; // e.g. "Strong (4/5)", "Developing (3/5)", etc.
  performanceScore: number; // 1-100
  areasForImprovement: string[];
  teacherFeedback: string;
  nextGoals: string[];
  progressPercent: number; // 0-100 cumulative milestone
  isDemoData?: boolean;
  createdAt: string;
  updatedAt?: string;
}

export interface PostClassQuizQuestion {
  id: string;
  type: 'mcq' | 'subjective';
  question: string;
  topicTag: string;
  options?: string[];
  correctAnswerIndex?: number;
  explanation?: string;
  marks: number;
}

export interface PostClassQuizAttempt {
  id: string;
  quizId: string;
  learnerId: string;
  learnerName: string;
  status: 'Not Started' | 'In Progress' | 'Submitted' | 'Evaluated';
  mcqAnswers: Record<string, number>; // questionId -> chosen option index
  subjectiveAnswers: Record<string, string>; // questionId -> text response
  subjectiveScores?: Record<string, number>; // questionId -> teacher-assigned marks
  subjectiveFeedback?: Record<string, string>;
  objectiveScore: number;
  objectiveTotal: number;
  subjectiveScore: number;
  subjectiveTotal: number;
  totalScore: number;
  maxScore: number;
  percentage: number;
  topicsUnderstood: string[];
  topicsNeedingRevision: string[];
  teacherEvaluationNote?: string;
  startedAt?: string;
  submittedAt?: string;
  evaluatedAt?: string;
}

export interface PostClassQuiz {
  id: string;
  title: string;
  teacherId: string;
  teacherName: string;
  skill: string;
  bookingId?: string;
  groupSessionId?: string;
  classTopic: string;
  classDate: string;
  topicsCovered: string[];
  durationMinutes: number;
  deadline: string;
  allowRetake: boolean;
  targetType: 'individual' | 'group';
  assignedLearnerIds: string[];
  questions: PostClassQuizQuestion[];
  attempts: PostClassQuizAttempt[];
  isDemoData?: boolean;
  createdAt: string;
}
