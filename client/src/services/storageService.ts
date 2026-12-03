import {
  SEED_CATEGORIES,
  SEED_USERS,
  SEED_REELS,
  SEED_REVIEWS,
  SEED_DEMO_BOOKINGS,
  SEED_SUBSCRIPTIONS,
  SEED_SUBSCRIPTION_PAYMENTS,
  SEED_NOTIFICATIONS,
  SEED_COURSES,
  SEED_LESSONS,
  SEED_LIVE_CLASSES,
  SEED_LIVE_SESSIONS,
  SEED_SKILL_EXCHANGES,
  SEED_CLASS_BOOKINGS,
  SEED_GROUP_CLASSES,
  SEED_WAITLIST_ENTRIES,
  SEED_STUDENT_PROGRESS,
  SEED_POST_CLASS_QUIZZES,
  SEED_MODULE_NOTIFICATIONS,
  SEED_MODULE_SUBSCRIPTION_EXTRAS,
  applySeedModuleDefaultsToUsers,
} from '../mockData/index.js';
import {
  User,
  UserRole,
  KYCStatus,
  LearnerRoleProfile,
  TeacherRoleProfile,
  TeacherDirectoryItem,
  TeacherCertificate,
  CertificateAICheckResult,
  PortfolioItem,
  ReelItem,
  DemoSessionBooking,
  MonthlySubscription,
  SubscriptionPaymentRecord,
  TeacherReviewRecord,
  RoleNotification,
  Category,
  Course,
  Lesson,
  LiveClass,
  LiveSessionItem,
  SkillExchangeRequest,
  TeacherVerificationBreakdown,
  TeacherAvailabilityConfig,
  DynamicPricingTier,
  ClassBooking,
  GroupClassSession,
  WaitlistEntry,
  StudentProgressRecord,
  PostClassQuiz,
  PostClassQuizAttempt,
  PostClassQuizQuestion,
  SchedulingOption,
  SkillLevel,
} from '../types/index.js';
import * as engine from './platformEngine.js';
import {
  addOneMonth,
  formatCurrencyINR,
  formatDateIST,
  formatLearnerPublicName,
  maskAccountNumber,
  mockPasswordHash,
  normalizeIndianPhone,
} from '../utils/formatters.js';
import sessionMedia from './sessionMedia.js';

const STORAGE_KEY = 'skillsync_app_v5';
const SESSION_KEY = 'skillsync_session_v2';
const SCHEMA_VERSION = 5;

export interface SkillSyncDatabase {
  version: number;
  users: User[];
  categories: Category[];
  reels: ReelItem[];
  reviews: TeacherReviewRecord[];
  demoBookings: DemoSessionBooking[];
  subscriptions: MonthlySubscription[];
  payments: SubscriptionPaymentRecord[];
  notifications: RoleNotification[];
  courses: Course[];
  lessons: Lesson[];
  liveClasses: LiveClass[];
  liveSessions: LiveSessionItem[];
  skillExchanges: SkillExchangeRequest[];
  classBookings: ClassBooking[];
  groupClasses: GroupClassSession[];
  waitlistEntries: WaitlistEntry[];
  studentProgress: StudentProgressRecord[];
  postClassQuizzes: PostClassQuiz[];
  payoutCounter: number;
}

interface SessionData {
  userId: string;
  activeRole: UserRole;
  rememberMe?: boolean;
}

const cloneDefaultDb = (): SkillSyncDatabase =>
  JSON.parse(
    JSON.stringify({
      version: SCHEMA_VERSION,
      users: applySeedModuleDefaultsToUsers(SEED_USERS),
      categories: SEED_CATEGORIES,
      reels: SEED_REELS,
      reviews: SEED_REVIEWS,
      demoBookings: SEED_DEMO_BOOKINGS,
      subscriptions: [...SEED_SUBSCRIPTIONS, ...SEED_MODULE_SUBSCRIPTION_EXTRAS],
      payments: SEED_SUBSCRIPTION_PAYMENTS,
      notifications: [...SEED_MODULE_NOTIFICATIONS, ...SEED_NOTIFICATIONS],
      courses: SEED_COURSES,
      lessons: SEED_LESSONS,
      liveClasses: SEED_LIVE_CLASSES,
      liveSessions: SEED_LIVE_SESSIONS,
      skillExchanges: SEED_SKILL_EXCHANGES,
      classBookings: SEED_CLASS_BOOKINGS,
      groupClasses: SEED_GROUP_CLASSES,
      waitlistEntries: SEED_WAITLIST_ENTRIES,
      studentProgress: SEED_STUDENT_PROGRESS,
      postClassQuizzes: SEED_POST_CLASS_QUIZZES,
      payoutCounter: 108,
    })
  );

class StorageService {
  private db: SkillSyncDatabase;
  public wasResetNotice = false;

  constructor() {
    this.db = this.loadDatabase();
  }

  private emitChange() {
    window.dispatchEvent(new CustomEvent('skillsync-storage-update'));
  }

  private normalizeOnlineOnly(db: SkillSyncDatabase): SkillSyncDatabase {
    db.users = applySeedModuleDefaultsToUsers(db.users || []);
    db.users.forEach((u) => {
      if (u.learnerProfile) {
        u.learnerProfile.mode = 'Online';
      }
      if (u.teacherProfile) {
        u.teacherProfile.mode = 'Online';
      }
    });
    if (!Array.isArray(db.classBookings)) db.classBookings = [];
    if (!Array.isArray(db.groupClasses)) db.groupClasses = [];
    if (!Array.isArray(db.waitlistEntries)) db.waitlistEntries = [];
    if (!Array.isArray(db.studentProgress)) db.studentProgress = [];
    if (!Array.isArray(db.postClassQuizzes)) db.postClassQuizzes = [];
    if (Array.isArray(db.demoBookings)) {
      db.demoBookings.forEach((d) => {
        d.mode = 'Online';
        if ('locationNote' in d) {
          delete (d as DemoSessionBooking & { locationNote?: string }).locationNote;
        }
        if (!d.meetingLink) {
          d.meetingLink = `https://meet.skillsync.demo/session-${d.id.slice(-5)}`;
        }
      });
    }
    return db;
  }

  private loadDatabase(): SkillSyncDatabase {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) {
        const fresh = this.normalizeOnlineOnly(cloneDefaultDb());
        localStorage.setItem(STORAGE_KEY, JSON.stringify(fresh));
        return fresh;
      }
      const parsed = JSON.parse(raw);
      if (!parsed || parsed.version !== SCHEMA_VERSION || !Array.isArray(parsed.users)) {
        const fresh = this.normalizeOnlineOnly(cloneDefaultDb());
        localStorage.setItem(STORAGE_KEY, JSON.stringify(fresh));
        this.wasResetNotice = true;
        return fresh;
      }
      return this.normalizeOnlineOnly(parsed);
    } catch {
      const fresh = this.normalizeOnlineOnly(cloneDefaultDb());
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(fresh));
      } catch {
        // Storage blocked/full - run in memory
      }
      this.wasResetNotice = true;
      return fresh;
    }
  }

  private saveDatabase() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(this.db));
    } catch {
      // Ignore quota/storage errors cleanly
    }
    this.emitChange();
  }

  public resetDemoData(): void {
    sessionMedia.clearAll();
    this.db = cloneDefaultDb();
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(this.db));
      localStorage.removeItem(SESSION_KEY);
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      sessionStorage.removeItem('skillsync_session_user');
      sessionStorage.removeItem('skillsync_learner_draft');
      sessionStorage.removeItem('skillsync_teacher_draft');
    } catch {
      // ignore
    }
    this.emitChange();
  }

  // ------------------------------------------------------------------
  // SESSION & AUTH
  // ------------------------------------------------------------------
  public getSession(): SessionData | null {
    try {
      const raw = localStorage.getItem(SESSION_KEY) || sessionStorage.getItem('skillsync_session_user');
      if (!raw) return null;
      return JSON.parse(raw);
    } catch {
      return null;
    }
  }

  private saveSession(session: SessionData, rememberMe = true) {
    try {
      const serialized = JSON.stringify({ ...session, rememberMe });
      if (rememberMe) {
        localStorage.setItem(SESSION_KEY, serialized);
        localStorage.setItem('token', `demo_token_${session.userId}`);
      } else {
        sessionStorage.setItem('skillsync_session_user', serialized);
        localStorage.removeItem(SESSION_KEY);
      }
      const user = this.getUserById(session.userId);
      if (user) {
        localStorage.setItem('user', JSON.stringify(this.sanitizeUserForLegacy(user)));
      }
    } catch {
      // ignore
    }
  }

  private sanitizeUserForLegacy(u: User): User {
    return {
      ...u,
      name: u.fullName,
      role: u.activeRole,
    };
  }

  public getUserById(userId: string): User | null {
    return this.db.users.find((u) => u.id === userId || u._id === userId) || null;
  }

  public getCurrentUser(): User | null {
    const sess = this.getSession();
    if (!sess) return null;
    const u = this.getUserById(sess.userId);
    if (!u) return null;
    return {
      ...u,
      activeRole: sess.activeRole || u.activeRole,
      role: sess.activeRole || u.activeRole,
    };
  }

  public login(email: string, password: string, rememberMe = true): User {
    const normalizedEmail = email.trim().toLowerCase();
    const user = this.db.users.find((u) => u.email.toLowerCase() === normalizedEmail);
    const enteredHash = mockPasswordHash(password);

    if (!user || user.passwordHash !== enteredHash) {
      throw new Error('Email or password is incorrect');
    }

    // Determine valid active role (remember last used role if user has that profile)
    let activeRole: UserRole = user.activeRole || 'learner';
    if (activeRole === 'teacher' && !user.teacherProfile && user.learnerProfile) {
      activeRole = 'learner';
    } else if (activeRole === 'learner' && !user.learnerProfile && user.teacherProfile) {
      activeRole = 'teacher';
    }

    user.activeRole = activeRole;
    user.role = activeRole;
    this.saveDatabase();
    this.saveSession({ userId: user.id, activeRole }, rememberMe);
    return this.sanitizeUserForLegacy(user);
  }

  public logout() {
    try {
      localStorage.removeItem(SESSION_KEY);
      sessionStorage.removeItem('skillsync_session_user');
      localStorage.removeItem('token');
      localStorage.removeItem('user');
    } catch {
      // ignore
    }
    this.emitChange();
  }

  public switchActiveRole(targetRole: UserRole): User | null {
    const current = this.getCurrentUser();
    if (!current) return null;

    if (targetRole === 'teacher' && !current.teacherProfile) {
      return null;
    }
    if (targetRole === 'learner' && !current.learnerProfile) {
      return null;
    }

    const dbUser = this.getUserById(current.id);
    if (!dbUser) return null;
    dbUser.activeRole = targetRole;
    dbUser.role = targetRole;
    this.saveDatabase();
    const sess = this.getSession();
    this.saveSession({ userId: dbUser.id, activeRole: targetRole }, sess?.rememberMe ?? true);
    return this.sanitizeUserForLegacy(dbUser);
  }

  public checkDuplicateIdentity(params: {
    email?: string;
    phone?: string;
    maskedIdRef?: string;
    excludeUserId?: string;
  }): string | null {
    const cleanEmail = params.email?.trim().toLowerCase();
    const cleanPhone = params.phone ? normalizeIndianPhone(params.phone) : '';
    const cleanRef = params.maskedIdRef?.trim();

    const duplicate = this.db.users.find((u) => {
      if (params.excludeUserId && u.id === params.excludeUserId) return false;
      const emailMatch = cleanEmail && u.email.toLowerCase() === cleanEmail;
      const phoneMatch = cleanPhone && normalizeIndianPhone(u.phone) === cleanPhone;
      const idMatch = cleanRef && u.maskedIdRef && u.maskedIdRef === cleanRef;
      return Boolean(emailMatch || phoneMatch || idMatch);
    });

    if (duplicate) {
      return 'This identity is already registered. Please log in.';
    }
    return null;
  }

  public registerLearner(payload: {
    fullName: string;
    email: string;
    password: string;
    phone: string;
    dob: string;
    location: string;
    avatar?: string;
    kycStatus: KYCStatus;
    maskedIdRef?: string;
    learnerProfile: LearnerRoleProfile;
  }): User {
    const dup = this.checkDuplicateIdentity({
      email: payload.email,
      phone: payload.phone,
      maskedIdRef: payload.maskedIdRef,
    });
    if (dup) throw new Error(dup);

    const id = `usr_${Date.now()}`;
    const newUser: User = {
      id,
      _id: id,
      fullName: payload.fullName.trim(),
      name: payload.fullName.trim(),
      email: payload.email.trim().toLowerCase(),
      passwordHash: mockPasswordHash(payload.password),
      phone: normalizeIndianPhone(payload.phone),
      dob: payload.dob,
      location: payload.location.trim(),
      avatar:
        payload.avatar ||
        'https://images.unsplash.com/photo-1522075469751-3a6694fb2f61?auto=format&fit=crop&q=80&w=300',
      kycStatus: payload.kycStatus,
      maskedIdRef: payload.maskedIdRef,
      emailVerified: true,
      phoneVerified: true,
      isEmailVerified: true,
      activeRole: 'learner',
      role: 'learner',
      learnerProfile: { ...payload.learnerProfile, mode: 'Online' },
      createdAt: new Date().toISOString(),
    };

    this.db.users.push(newUser);
    this.addNotificationInternal(
      id,
      'learner',
      'Welcome to SkillSync',
      'Your learner account is ready. Book a free demo anytime.',
      'system',
      '/teachers'
    );
    this.saveDatabase();
    this.saveSession({ userId: id, activeRole: 'learner' }, true);
    return this.sanitizeUserForLegacy(newUser);
  }

  public activateLearnerRoleForExistingUser(userId: string, learnerProfile: LearnerRoleProfile): User {
    const user = this.getUserById(userId);
    if (!user) throw new Error('User not found');
    user.learnerProfile = { ...learnerProfile, mode: 'Online' };
    user.activeRole = 'learner';
    user.role = 'learner';
    this.addNotificationInternal(
      user.id,
      'learner',
      'Learner Profile Ready',
      'Your learner profile is active using your verified identity.',
      'system',
      '/teachers'
    );
    this.saveDatabase();
    const sess = this.getSession();
    this.saveSession({ userId: user.id, activeRole: 'learner' }, sess?.rememberMe ?? true);
    return this.sanitizeUserForLegacy(user);
  }

  public registerTeacher(payload: {
    fullName: string;
    email: string;
    password: string;
    phone: string;
    dob: string;
    location: string;
    avatar?: string;
    bio: string;
    kycStatus: KYCStatus;
    maskedIdRef?: string;
    emailVerified: boolean;
    phoneVerified: boolean;
    teacherProfileData: Omit<TeacherRoleProfile, 'id' | '_id' | 'rating' | 'numReviews' | 'followersCount'>;
  }): User {
    const dup = this.checkDuplicateIdentity({
      email: payload.email,
      phone: payload.phone,
      maskedIdRef: payload.maskedIdRef,
    });
    if (dup) throw new Error(dup);

    const id = `usr_${Date.now()}`;
    const tpId = `tp_${id}`;
    const coverage = this.analyzeSkillCategoryCoverage(payload.teacherProfileData.skills);
    const breakdown = payload.teacherProfileData.verificationBreakdown;
    const isNewCategoryPending = coverage.isNewSkillCategory && breakdown?.demoEvaluation?.status !== 'Passed';
    const hasVerifiedCert = payload.teacherProfileData.certificates.some((c) => c.status === 'Verified');
    const assessmentOk = breakdown ? breakdown.skillAssessment?.status === 'Passed' : true;
    const demoOk = breakdown ? breakdown.demoEvaluation?.status === 'Passed' : !isNewCategoryPending;
    const overallStatus =
      !isNewCategoryPending && payload.kycStatus === 'Verified' && hasVerifiedCert && assessmentOk && demoOk
        ? 'Verified'
        : payload.teacherProfileData.certificates.length > 0 || payload.kycStatus !== 'Not Started'
        ? 'In Review'
        : 'Incomplete';

    const newUser: User = {
      id,
      _id: id,
      fullName: payload.fullName.trim(),
      name: payload.fullName.trim(),
      email: payload.email.trim().toLowerCase(),
      passwordHash: mockPasswordHash(payload.password),
      phone: normalizeIndianPhone(payload.phone),
      dob: payload.dob,
      location: payload.location.trim(),
      avatar:
        payload.avatar ||
        'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&q=80&w=300',
      bio: payload.bio,
      kycStatus: payload.kycStatus,
      maskedIdRef: payload.maskedIdRef,
      emailVerified: payload.emailVerified,
      phoneVerified: payload.phoneVerified,
      isEmailVerified: payload.emailVerified,
      activeRole: 'teacher',
      role: 'teacher',
      teacherProfile: {
        ...payload.teacherProfileData,
        mode: 'Online',
        id: tpId,
        _id: tpId,
        verificationStatus: overallStatus,
        rating: 0,
        numReviews: 0,
        followersCount: 0,
      },
      createdAt: new Date().toISOString(),
    };

    this.db.users.push(newUser);
    this.addNotificationInternal(
      id,
      'teacher',
      'Teacher Profile Created',
      `Status: ${overallStatus}. Upload a reel or review availability.`,
      'system',
      '/dashboard/teacher'
    );
    this.saveDatabase();
    this.saveSession({ userId: id, activeRole: 'teacher' }, true);
    return this.sanitizeUserForLegacy(newUser);
  }

  public activateTeacherRoleForExistingUser(
    userId: string,
    teacherProfileData: Omit<TeacherRoleProfile, 'id' | '_id' | 'rating' | 'numReviews' | 'followersCount'>,
    bioUpdate?: string
  ): User {
    const user = this.getUserById(userId);
    if (!user) throw new Error('User not found');
    if (bioUpdate) user.bio = bioUpdate;

    const tpId = `tp_${user.id}`;
    const coverage = this.analyzeSkillCategoryCoverage(teacherProfileData.skills, user.id);
    const breakdown = teacherProfileData.verificationBreakdown;
    const isNewCategoryPending = coverage.isNewSkillCategory && breakdown?.demoEvaluation?.status !== 'Passed';
    const hasVerifiedCert = teacherProfileData.certificates.some((c) => c.status === 'Verified');
    const assessmentOk = breakdown ? breakdown.skillAssessment?.status === 'Passed' : true;
    const demoOk = breakdown ? breakdown.demoEvaluation?.status === 'Passed' : !isNewCategoryPending;
    const overallStatus =
      !isNewCategoryPending && user.kycStatus === 'Verified' && hasVerifiedCert && assessmentOk && demoOk
        ? 'Verified'
        : teacherProfileData.certificates.length > 0 || user.kycStatus !== 'Not Started'
        ? 'In Review'
        : 'Incomplete';

    user.teacherProfile = {
      ...teacherProfileData,
      mode: 'Online',
      id: tpId,
      _id: tpId,
      verificationStatus: overallStatus,
      rating: 0,
      numReviews: 0,
      followersCount: 0,
    };
    user.activeRole = 'teacher';
    user.role = 'teacher';
    this.addNotificationInternal(
      user.id,
      'teacher',
      'Teacher Role Activated',
      'Your teaching profile reused your verified identity.',
      'system',
      '/dashboard/teacher'
    );
    this.saveDatabase();
    const sess = this.getSession();
    this.saveSession({ userId: user.id, activeRole: 'teacher' }, sess?.rememberMe ?? true);
    return this.sanitizeUserForLegacy(user);
  }

  public updateSharedPersonalInfo(
    userId: string,
    updates: Partial<Pick<User, 'fullName' | 'phone' | 'location' | 'dob' | 'avatar' | 'bio'>>
  ): User {
    const user = this.getUserById(userId);
    if (!user) throw new Error('User not found');

    if (updates.phone) {
      const dup = this.checkDuplicateIdentity({ phone: updates.phone, excludeUserId: userId });
      if (dup) throw new Error(dup);
      user.phone = normalizeIndianPhone(updates.phone);
    }
    if (updates.fullName) {
      user.fullName = updates.fullName.trim();
      user.name = updates.fullName.trim();
    }
    if (updates.location !== undefined) user.location = updates.location.trim();
    if (updates.dob !== undefined) user.dob = updates.dob;
    if (updates.avatar !== undefined) user.avatar = updates.avatar;
    if (updates.bio !== undefined) user.bio = updates.bio;

    this.saveDatabase();
    this.saveSession({ userId: user.id, activeRole: user.activeRole }, this.getSession()?.rememberMe ?? true);
    return this.sanitizeUserForLegacy(user);
  }

  public updateKycStatus(userId: string, kycStatus: KYCStatus, maskedIdRef?: string): User {
    const user = this.getUserById(userId);
    if (!user) throw new Error('User not found');

    if (maskedIdRef) {
      const dup = this.checkDuplicateIdentity({ maskedIdRef, excludeUserId: userId });
      if (dup) throw new Error(dup);
      user.maskedIdRef = maskedIdRef;
    }

    user.kycStatus = kycStatus;

    // Recompute teacher verification status if teacher profile exists
    this.recomputeTeacherStatus(user);

    if (kycStatus === 'Verified') {
      if (user.learnerProfile) {
        this.addNotificationInternal(
          user.id,
          'learner',
          'KYC Verified',
          'Your identity verification is now complete.',
          'kyc',
          '/dashboard/learner'
        );
      }
      if (user.teacherProfile) {
        this.addNotificationInternal(
          user.id,
          'teacher',
          'KYC Verified',
          'Your identity check is verified.',
          'kyc',
          '/dashboard/teacher'
        );
      }
    }

    this.saveDatabase();
    return this.sanitizeUserForLegacy(user);
  }

  public updateLearnerProfile(userId: string, updates: Partial<LearnerRoleProfile>): User {
    const user = this.getUserById(userId);
    if (!user || !user.learnerProfile) throw new Error('Learner profile not found');
    user.learnerProfile = { ...user.learnerProfile, ...updates, mode: 'Online' };
    this.saveDatabase();
    return this.sanitizeUserForLegacy(user);
  }

  public updateTeacherProfile(userId: string, updates: Partial<TeacherRoleProfile>): User {
    const user = this.getUserById(userId);
    if (!user || !user.teacherProfile) throw new Error('Teacher profile not found');
    user.teacherProfile = { ...user.teacherProfile, ...updates, mode: 'Online' };
    if (updates.location) user.location = updates.location;
    if (updates.bio) user.bio = updates.bio;
    this.recomputeTeacherStatus(user);
    this.saveDatabase();
    return this.sanitizeUserForLegacy(user);
  }

  private recomputeTeacherStatus(user: User) {
    if (!user.teacherProfile) return;
    const certs = user.teacherProfile.certificates || [];
    const hasVerifiedCert = certs.some((c) => c.status === 'Verified');
    const hasRejectedCert = certs.some((c) => c.status === 'Rejected');
    const coverage = this.analyzeSkillCategoryCoverage(user.teacherProfile.skills || [], user.id);
    const existingBd = user.teacherProfile.verificationBreakdown;

    const qualsStatus: TeacherVerificationBreakdown['qualifications'] = hasVerifiedCert
      ? 'Verified'
      : certs.length === 0
      ? 'Incomplete'
      : hasRejectedCert && !certs.some((c) => c.status === 'Pending Review' || c.status === 'Under Review')
      ? 'Rejected'
      : 'Pending Review';

    const assessment = existingBd?.skillAssessment || {
      status: user.teacherProfile.verificationStatus === 'Verified' ? 'Passed' : 'Not Taken',
      score: user.teacherProfile.verificationStatus === 'Verified' ? 90 : 0,
      primarySkill: user.teacherProfile.skills?.[0],
    };

    const demoEval = existingBd?.demoEvaluation || {
      status: user.teacherProfile.verificationStatus === 'Verified' ? 'Passed' : 'Pending Evaluation',
    };

    const isNewCat = existingBd?.isNewSkillCategory ?? coverage.isNewSkillCategory;
    const newSkillNames = existingBd?.newSkillNames ?? coverage.uncoveredSkills;

    user.teacherProfile.verificationBreakdown = {
      identityKyc: user.kycStatus === 'Verified' ? 'Verified' : 'Pending',
      qualifications: qualsStatus,
      skillAssessment: assessment,
      demoEvaluation: demoEval,
      isNewSkillCategory: isNewCat,
      newSkillNames,
      categoryReviewersAvailable: coverage.reviewers.map((r) => r.name),
    };

    const gatesPassed =
      user.kycStatus === 'Verified' &&
      hasVerifiedCert &&
      assessment.status === 'Passed' &&
      demoEval.status === 'Passed' &&
      !(isNewCat && demoEval.status !== 'Passed');

    if (gatesPassed) {
      user.teacherProfile.verificationStatus = 'Verified';
    } else if (
      user.kycStatus === 'Under Review' ||
      user.kycStatus === 'Pending' ||
      certs.some((c) => c.status === 'Under Review' || c.status === 'Pending Review') ||
      assessment.status === 'Passed' ||
      isNewCat
    ) {
      user.teacherProfile.verificationStatus = 'In Review';
    } else if (certs.length === 0 || user.kycStatus === 'Not Started') {
      user.teacherProfile.verificationStatus = 'Incomplete';
    } else {
      user.teacherProfile.verificationStatus = 'In Review';
    }
  }

  public analyzeSkillCategoryCoverage(
    skills: string[],
    excludeUserId?: string
  ): {
    hasVerifiedPeers: boolean;
    isNewSkillCategory: boolean;
    uncoveredSkills: string[];
    reviewers: Array<{ id: string; name: string; skills: string[] }>;
  } {
    const cleanSkills = skills.map((s) => s.trim()).filter(Boolean);
    const verifiedTeachers = this.db.users.filter(
      (u) =>
        u.id !== excludeUserId &&
        Boolean(u.teacherProfile) &&
        u.teacherProfile?.verificationStatus === 'Verified'
    );

    const matchingCats = (skill: string) =>
      this.db.categories
        .filter(
          (c) =>
            c.name.toLowerCase().includes(skill.toLowerCase()) ||
            skill.toLowerCase().includes(c.name.toLowerCase())
        )
        .map((c) => c._id);

    const uncoveredSkills: string[] = [];
    const reviewerMap = new Map<string, { id: string; name: string; skills: string[] }>();

    cleanSkills.forEach((sk) => {
      const skCats = matchingCats(sk);
      const peers = verifiedTeachers.filter((peer) => {
        const pSkills = peer.teacherProfile?.skills || [];
        const directMatch = pSkills.some((ps) => ps.toLowerCase() === sk.toLowerCase());
        const catMatch =
          skCats.length > 0 &&
          pSkills.some((ps) => matchingCats(ps).some((cid) => skCats.includes(cid)));
        return directMatch || catMatch;
      });

      if (peers.length === 0) {
        uncoveredSkills.push(sk);
      } else {
        peers.forEach((p) => {
          if (!reviewerMap.has(p.id)) {
            reviewerMap.set(p.id, {
              id: p.id,
              name: p.fullName,
              skills: p.teacherProfile?.skills || [],
            });
          }
        });
      }
    });

    const isNewSkillCategory = cleanSkills.length > 0 && uncoveredSkills.length === cleanSkills.length;
    return {
      hasVerifiedPeers: reviewerMap.size > 0,
      isNewSkillCategory,
      uncoveredSkills,
      reviewers: Array.from(reviewerMap.values()),
    };
  }

  public getPendingEvaluationsForReviewer(reviewerId: string): TeacherDirectoryItem[] {
    const reviewer = this.getUserById(reviewerId);
    if (!reviewer?.teacherProfile || reviewer.teacherProfile.verificationStatus !== 'Verified') {
      return [];
    }
    const rSkills = reviewer.teacherProfile.skills || [];
    return this.getAllTeachers().filter((applicant) => {
      if (applicant.userId === reviewerId || applicant.verificationStatus === 'Verified') return false;
      const appSkills = applicant.skills || [];
      const cov = this.analyzeSkillCategoryCoverage(appSkills, applicant.userId);
      return cov.reviewers.some((rev) => rev.id === reviewerId) || rSkills.some((rs) => appSkills.some((as) => as.toLowerCase() === rs.toLowerCase()));
    });
  }

  public submitVerificationEvaluation(payload: {
    applicantUserId: string;
    evaluatorId?: string;
    evaluatorName: string;
    evaluatorCategory: string;
    decision: 'Passed' | 'Needs Improvement';
    score?: number;
    notes: string;
  }): User {
    const applicant = this.getUserById(payload.applicantUserId);
    if (!applicant?.teacherProfile) throw new Error('Applicant teacher not found');

    const tp = applicant.teacherProfile;
    const nowIso = new Date().toISOString();
    if (!tp.verificationBreakdown) {
      this.recomputeTeacherStatus(applicant);
    }

    if (payload.decision === 'Passed') {
      tp.certificates = (tp.certificates || []).map((c) =>
        c.status === 'Rejected' ? c : { ...c, status: 'Verified', rejectionReason: undefined }
      );
      tp.verificationBreakdown = {
        ...tp.verificationBreakdown!,
        identityKyc: applicant.kycStatus === 'Verified' ? 'Verified' : 'Pending',
        qualifications: 'Verified',
        skillAssessment:
          tp.verificationBreakdown?.skillAssessment?.status === 'Passed'
            ? tp.verificationBreakdown.skillAssessment
            : {
                status: 'Passed',
                score: payload.score || 88,
                completedAt: nowIso,
                primarySkill: tp.skills[0],
              },
        demoEvaluation: {
          status: 'Passed',
          score: payload.score || 90,
          evaluatorId: payload.evaluatorId,
          evaluatorName: payload.evaluatorName,
          evaluatorCategory: payload.evaluatorCategory,
          notes: payload.notes,
          evaluatedAt: nowIso,
        },
        isNewSkillCategory: false,
      };
    } else {
      tp.verificationBreakdown = {
        ...tp.verificationBreakdown!,
        demoEvaluation: {
          status: 'Needs Improvement',
          score: payload.score || 62,
          evaluatorId: payload.evaluatorId,
          evaluatorName: payload.evaluatorName,
          evaluatorCategory: payload.evaluatorCategory,
          notes: payload.notes,
          evaluatedAt: nowIso,
        },
      };
    }

    this.recomputeTeacherStatus(applicant);
    this.addNotificationInternal(
      applicant.id,
      'teacher',
      payload.decision === 'Passed' ? 'Teaching Evaluation Passed' : 'Evaluation Feedback Received',
      payload.decision === 'Passed'
        ? `${payload.evaluatorName} approved your ${payload.evaluatorCategory} demo evaluation.`
        : `${payload.evaluatorName} left feedback: ${payload.notes}`,
      'certificate',
      '/dashboard/teacher'
    );
    this.saveDatabase();
    return this.sanitizeUserForLegacy(applicant);
  }

  public updateCertificateForTeacher(
    userId: string,
    certId: string,
    status: TeacherCertificate['status'],
    rejectionReason?: string
  ) {
    const user = this.getUserById(userId);
    if (!user?.teacherProfile) return;
    const cert = user.teacherProfile.certificates.find((c) => c.id === certId);
    if (!cert) return;
    cert.status = status;
    cert.rejectionReason = rejectionReason;
    this.recomputeTeacherStatus(user);
    this.addNotificationInternal(
      userId,
      'teacher',
      `Certificate ${status}`,
      `${cert.name} status is now ${status}.`,
      'certificate',
      '/dashboard/teacher'
    );
    this.saveDatabase();
  }

  public addTeacherCertificate(userId: string, cert: TeacherCertificate) {
    const user = this.getUserById(userId);
    if (!user?.teacherProfile) return;
    user.teacherProfile.certificates.push(cert);
    this.recomputeTeacherStatus(user);
    this.saveDatabase();
  }

  public replaceTeacherCertificate(userId: string, certId: string, updated: Partial<TeacherCertificate>) {
    const user = this.getUserById(userId);
    if (!user?.teacherProfile) return;
    const idx = user.teacherProfile.certificates.findIndex((c) => c.id === certId);
    if (idx === -1) return;
    user.teacherProfile.certificates[idx] = {
      ...user.teacherProfile.certificates[idx],
      ...updated,
      rejectionReason: undefined,
    };
    this.recomputeTeacherStatus(user);
    this.saveDatabase();
  }

  public removeTeacherCertificate(userId: string, certId: string) {
    const user = this.getUserById(userId);
    if (!user?.teacherProfile) return;
    user.teacherProfile.certificates = user.teacherProfile.certificates.filter((c) => c.id !== certId);
    this.recomputeTeacherStatus(user);
    this.saveDatabase();
  }

  public addPortfolioItem(userId: string, item: PortfolioItem) {
    const user = this.getUserById(userId);
    if (!user?.teacherProfile) return;
    if (user.teacherProfile.portfolio.length >= 12) {
      throw new Error('Maximum 12 portfolio items allowed');
    }
    user.teacherProfile.portfolio.push(item);
    this.saveDatabase();
  }

  public removePortfolioItem(userId: string, itemId: string) {
    const user = this.getUserById(userId);
    if (!user?.teacherProfile) return;
    user.teacherProfile.portfolio = user.teacherProfile.portfolio.filter((p) => p.id !== itemId);
    this.saveDatabase();
  }

  // ------------------------------------------------------------------
  // TEACHER DIRECTORY & REVIEWS
  // ------------------------------------------------------------------
  public computeTeacherRating(teacherId: string): {
    average: number;
    count: number;
    teachingQualityAvg: number;
    communicationAvg: number;
    classExperienceAvg: number;
    distribution: Record<number, number>;
  } {
    const list = this.db.reviews.filter((r) => r.teacherId === teacherId);
    const dist: Record<number, number> = { 5: 0, 4: 0, 3: 0, 2: 0, 1: 0 };
    if (list.length === 0) {
      return {
        average: 0,
        count: 0,
        teachingQualityAvg: 0,
        communicationAvg: 0,
        classExperienceAvg: 0,
        distribution: dist,
      };
    }
    let sum = 0;
    let tq = 0;
    let cm = 0;
    let ce = 0;
    list.forEach((r) => {
      sum += r.overallRating;
      tq += r.teachingQuality;
      cm += r.communication;
      ce += r.classExperience;
      const star = Math.min(5, Math.max(1, Math.round(r.overallRating)));
      dist[star] = (dist[star] || 0) + 1;
    });
    return {
      average: Number((sum / list.length).toFixed(1)),
      count: list.length,
      teachingQualityAvg: Number((tq / list.length).toFixed(1)),
      communicationAvg: Number((cm / list.length).toFixed(1)),
      classExperienceAvg: Number((ce / list.length).toFixed(1)),
      distribution: dist,
    };
  }

  public getAllTeachers(): TeacherDirectoryItem[] {
    return this.db.users
      .filter((u) => Boolean(u.teacherProfile))
      .map((u) => {
        const tp = u.teacherProfile!;
        const stats = this.computeTeacherRating(u.id);
        const subscribersCount = this.db.subscriptions.filter(
          (s) => s.teacherId === u.id && s.status === 'Active'
        ).length;

        return {
          _id: u.id,
          id: u.id,
          userId: u.id,
          user: this.sanitizeUserForLegacy(u),
          title: tp.title,
          bio: tp.bio,
          skills: tp.skills,
          experienceYears: tp.experienceYears,
          teachingExperience: tp.teachingExperience,
          currentProfession: tp.currentProfession,
          previousTeachingExperience: tp.previousTeachingExperience,
          mode: 'Online',
          languages: tp.languages,
          location: tp.location || u.location,
          availableDays: tp.availableDays,
          startTime: tp.startTime,
          endTime: tp.endTime,
          classDurationMinutes: tp.classDurationMinutes,
          pricePerClass: tp.pricePerClass,
          hourlyRate: tp.pricePerClass,
          monthlyFee: tp.monthlyFee,
          advanceAmount: tp.advanceAmount ?? 300,
          packageClassesCount: tp.packageClassesCount ?? 8,
          packageDurationDays: tp.packageDurationDays ?? 30,
          cancellationPolicy: tp.cancellationPolicy,
          availabilityConfig: tp.availabilityConfig,
          defaultMaxGroupCapacity: tp.defaultMaxGroupCapacity ?? 5,
          defaultGroupPricingTiers: tp.defaultGroupPricingTiers,
          hasFreeDemo: tp.hasFreeDemo,
          demoDurationMinutes: tp.demoDurationMinutes,
          verificationStatus: tp.verificationStatus,
          kycStatus: u.kycStatus,
          certificates: tp.certificates,
          portfolio: tp.portfolio,
          resume: tp.resume,
          verificationBreakdown: tp.verificationBreakdown,
          openToSkillExchange: Boolean(tp.openToSkillExchange),
          exchangeDesiredSkills: tp.exchangeDesiredSkills || [],
          joinedRecently: Date.now() - new Date(u.createdAt).getTime() <= 14 * 86400000,
          rating: stats.count > 0 ? stats.average : tp.rating,
          numReviews: stats.count > 0 ? stats.count : tp.numReviews,
          followersCount: tp.followersCount,
          totalStudentsCount: subscribersCount,
          featured: tp.verificationStatus === 'Verified',
          categories: this.db.categories.filter((c) =>
            tp.skills.some((s) => c.name.toLowerCase().includes(s.toLowerCase()) || s.toLowerCase().includes(c.name.toLowerCase()))
          ),
          qualifications: tp.certificates.map((c) => c.name),
        };
      });
  }

  public getTeacherById(idOrUserId: string): TeacherDirectoryItem | null {
    const all = this.getAllTeachers();
    return (
      all.find(
        (t) =>
          t.id === idOrUserId ||
          t._id === idOrUserId ||
          t.userId === idOrUserId ||
          t.user.teacherProfile?.id === idOrUserId
      ) || null
    );
  }

  public toggleFollowTeacher(teacherId: string, learnerId: string): { following: boolean; followersCount: number } {
    const learner = this.getUserById(learnerId);
    const teacherUser = this.getUserById(teacherId);
    if (!learner || !teacherUser?.teacherProfile) {
      throw new Error('Account not found');
    }
    if (learnerId === teacherId) {
      throw new Error('You cannot follow your own profile');
    }
    if (!learner.learnerProfile) {
      learner.learnerProfile = {
        interests: [],
        level: 'Beginner',
        mode: 'Online',
        timings: 'Evening',
        goals: '',
        budgetPerMonth: 2000,
        followedTeachers: [],
      };
    }
    const list = learner.learnerProfile.followedTeachers || [];
    const exists = list.includes(teacherId);
    if (exists) {
      learner.learnerProfile.followedTeachers = list.filter((id) => id !== teacherId);
      teacherUser.teacherProfile.followersCount = Math.max(0, teacherUser.teacherProfile.followersCount - 1);
    } else {
      learner.learnerProfile.followedTeachers = [...list, teacherId];
      teacherUser.teacherProfile.followersCount += 1;
    }
    this.saveDatabase();
    return { following: !exists, followersCount: teacherUser.teacherProfile.followersCount };
  }

  public isFollowingTeacher(learnerId: string, teacherId: string): boolean {
    const learner = this.getUserById(learnerId);
    return Boolean(learner?.learnerProfile?.followedTeachers?.includes(teacherId));
  }

  // ------------------------------------------------------------------
  // REELS
  // ------------------------------------------------------------------
  public getReels(skillTag?: string): ReelItem[] {
    let list = [...this.db.reels].sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
    if (skillTag && skillTag !== 'ALL') {
      const q = skillTag.toLowerCase();
      list = list.filter((r) => r.skillTags.some((s) => s.toLowerCase() === q) || r.title.toLowerCase().includes(q));
    }
    return list;
  }

  public getTeacherReels(teacherId: string): ReelItem[] {
    return this.getReels().filter((r) => r.teacherId === teacherId);
  }

  public createReel(payload: {
    teacherId: string;
    title: string;
    description: string;
    videoUrl: string;
    mediaId?: string;
    thumbnailUrl: string;
    durationSeconds: number;
    skillTags: string[];
    hashtags: string[];
  }): ReelItem {
    const teacher = this.getUserById(payload.teacherId);
    if (!teacher?.teacherProfile) throw new Error('Teacher profile required to post reels');

    const newReel: ReelItem = {
      _id: `reel_${Date.now()}`,
      id: `reel_${Date.now()}`,
      teacherId: teacher.id,
      teacherName: teacher.fullName,
      teacherAvatar: teacher.avatar,
      teacherVerified: teacher.teacherProfile.verificationStatus === 'Verified',
      title: payload.title.trim(),
      description: payload.description.trim(),
      videoUrl: payload.videoUrl,
      mediaId: payload.mediaId,
      thumbnailUrl:
        payload.thumbnailUrl ||
        'https://images.unsplash.com/photo-1513364776144-60967b0f800f?auto=format&fit=crop&q=80&w=600',
      durationSeconds: Math.min(60, Math.max(1, payload.durationSeconds)),
      skillTags: payload.skillTags.slice(0, 5),
      hashtags: payload.hashtags.slice(0, 5),
      likesCount: 0,
      comments: [],
      views: 0,
      createdAt: new Date().toISOString(),
    };
    this.db.reels.unshift(newReel);
    this.saveDatabase();
    return newReel;
  }

  public deleteReel(reelId: string, teacherId: string) {
    const target = this.db.reels.find((r) => r.id === reelId);
    if (!target) return;
    if (target.teacherId !== teacherId) throw new Error('You can only delete your own reels');
    if (target.mediaId) sessionMedia.revoke(target.mediaId);
    this.db.reels = this.db.reels.filter((r) => r.id !== reelId);
    this.saveDatabase();
  }

  public toggleLikeReel(reelId: string, userId: string): { liked: boolean; likesCount: number } {
    const reel = this.db.reels.find((r) => r.id === reelId);
    const user = this.getUserById(userId);
    if (!reel || !user) throw new Error('Reel not found');
    if (reel.teacherId === userId) {
      throw new Error('You cannot like your own reel');
    }
    if (!user.learnerProfile) {
      user.learnerProfile = {
        interests: [],
        level: 'Beginner',
        mode: 'Online',
        timings: 'Evening',
        goals: '',
        budgetPerMonth: 2000,
        likedReels: [],
      };
    }
    const likedList = user.learnerProfile.likedReels || [];
    const already = likedList.includes(reelId);
    if (already) {
      user.learnerProfile.likedReels = likedList.filter((id) => id !== reelId);
      reel.likesCount = Math.max(0, reel.likesCount - 1);
    } else {
      user.learnerProfile.likedReels = [...likedList, reelId];
      reel.likesCount += 1;
    }
    this.saveDatabase();
    return { liked: !already, likesCount: reel.likesCount };
  }

  public isReelLikedByUser(reelId: string, userId?: string): boolean {
    if (!userId) return false;
    const user = this.getUserById(userId);
    return Boolean(user?.learnerProfile?.likedReels?.includes(reelId));
  }

  public incrementReelView(reelId: string) {
    const reel = this.db.reels.find((r) => r.id === reelId);
    if (!reel) return;
    reel.views += 1;
    this.saveDatabase();
  }

  public addReelComment(reelId: string, userId: string, text: string) {
    const reel = this.db.reels.find((r) => r.id === reelId);
    const user = this.getUserById(userId);
    if (!reel || !user) throw new Error('Account or reel not found');
    const clean = text.trim();
    if (!clean) throw new Error('Comment cannot be empty');

    if (!Array.isArray(reel.comments)) {
      reel.comments = [];
    }
    reel.comments.push({
      id: `rc_${Date.now()}`,
      authorId: user.id,
      authorName: user.fullName.split(' ')[0],
      authorRole: user.activeRole,
      text: clean.slice(0, 240),
      createdAt: new Date().toISOString(),
    });
    this.saveDatabase();
    return reel.comments;
  }

  // ------------------------------------------------------------------
  // FREE DEMO BOOKING LIFECYCLE
  // ------------------------------------------------------------------
  public generateSlotsForTeacher(teacherId: string, dateStr: string): Array<{ label: string; isBooked: boolean }> {
    const teacher = this.getTeacherById(teacherId);
    if (!teacher) return [];

    const config = this.getTeacherAvailabilityConfig(teacher.userId);
    if (config.unavailableDates?.includes(dateStr)) {
      return [];
    }

    const dow = new Date(`${dateStr}T00:00:00`).getDay();
    const isWeekend = dow === 0 || dow === 6;
    const windows = (isWeekend ? config.weekendSlots : config.weekdaySlots) || [];
    const duration = teacher.demoDurationMinutes || 30;
    const slots: Array<{ label: string; isBooked: boolean }> = [];

    for (const win of windows) {
      const startM = engine.parseTimeMinutes(win.startTime);
      const endM = engine.parseTimeMinutes(win.endTime);
      for (let m = startM; m + duration <= endM; m += 60) {
        const sHHMM = engine.minutesToHHMM(m);
        const eHHMM = engine.minutesToHHMM(m + duration);
        const label = engine.formatTimeSlotLabel(sHHMM, eHHMM);
        const isBooked =
          this.db.demoBookings.some(
            (b) =>
              b.teacherId === teacher.userId &&
              b.scheduledDate === dateStr &&
              b.timeSlot === label &&
              b.status !== 'Cancelled' &&
              b.status !== 'Rejected'
          ) ||
          (this.db.classBookings || []).some(
            (cb) =>
              cb.teacherId === teacher.userId &&
              cb.scheduledDate === dateStr &&
              (cb.status === 'Confirmed' || cb.status === 'Reschedule Requested') &&
              engine.timesOverlap(sHHMM, eHHMM, cb.startTime, cb.endTime)
          ) ||
          (this.db.groupClasses || []).some(
            (gc) =>
              gc.teacherId === teacher.userId &&
              gc.scheduledDate === dateStr &&
              gc.status !== 'Cancelled' &&
              engine.timesOverlap(sHHMM, eHHMM, gc.startTime, gc.endTime)
          );
        slots.push({ label, isBooked });
      }
    }
    return slots;
  }

  public getExistingDemoForTeacherSkill(learnerId: string, teacherId: string, skill?: string): DemoSessionBooking | null {
    return (
      this.db.demoBookings.find(
        (d) =>
          d.learnerId === learnerId &&
          d.teacherId === teacherId &&
          (!skill || d.skill.toLowerCase() === skill.toLowerCase()) &&
          d.status !== 'Cancelled' &&
          d.status !== 'Rejected'
      ) || null
    );
  }

  public bookFreeDemo(payload: {
    learnerId: string;
    teacherId: string;
    skill: string;
    scheduledDate: string;
    timeSlot: string;
    notes?: string;
  }): DemoSessionBooking {
    const learner = this.getUserById(payload.learnerId);
    const teacher = this.getTeacherById(payload.teacherId);
    if (!learner) throw new Error('Please log in to book a demo');
    if (!teacher) throw new Error('Teacher not found');
    if (learner.id === teacher.userId) {
      throw new Error('You cannot book a demo with yourself');
    }
    if (!teacher.hasFreeDemo) {
      throw new Error('This teacher does not offer free demo classes');
    }

    // 1. Only one free demo per teacher per skill
    const existingForSkill = this.getExistingDemoForTeacherSkill(learner.id, teacher.userId, payload.skill);
    if (existingForSkill) {
      throw new Error('You already booked a demo with this teacher');
    }

    // 2. Learner cannot book two demos at the exact same date + timeSlot
    const doubleBook = this.db.demoBookings.find(
      (d) =>
        d.learnerId === learner.id &&
        d.scheduledDate === payload.scheduledDate &&
        d.timeSlot === payload.timeSlot &&
        d.status !== 'Cancelled' &&
        d.status !== 'Rejected'
    );
    if (doubleBook) {
      throw new Error('You already have another demo at this time slot');
    }

    const mode = 'Online' as const;
    const roomSlug = `${teacher.user.fullName.split(' ')[0].toLowerCase()}-${Date.now().toString().slice(-4)}`;
    const newDemo: DemoSessionBooking = {
      _id: `demo_${Date.now()}`,
      id: `demo_${Date.now()}`,
      learnerId: learner.id,
      learnerFirstName: learner.fullName.split(' ')[0],
      learnerFullName: learner.fullName,
      teacherId: teacher.userId,
      teacherName: teacher.user.fullName,
      teacherAvatar: teacher.user.avatar,
      teacherLocation: teacher.location,
      skill: payload.skill,
      scheduledDate: payload.scheduledDate,
      timeSlot: payload.timeSlot,
      durationMinutes: teacher.demoDurationMinutes || 30,
      mode,
      meetingLink: `https://meet.skillsync.demo/${roomSlug}`,
      status: 'Requested',
      notes: payload.notes || '',
      learnerDecision: 'pending',
      createdAt: new Date().toISOString(),
    };

    this.db.demoBookings.unshift(newDemo);

    // Real notifications for both roles
    this.addNotificationInternal(
      learner.id,
      'learner',
      'Demo Request Sent',
      `Your ${payload.skill} demo with ${teacher.user.fullName} is scheduled for ${formatDateIST(payload.scheduledDate)}.`,
      'demo',
      '/dashboard/learner'
    );
    this.addNotificationInternal(
      teacher.userId,
      'teacher',
      'New Demo Request',
      `${learner.fullName.split(' ')[0]} requested a free ${payload.skill} demo on ${formatDateIST(payload.scheduledDate)}.`,
      'demo',
      '/dashboard/teacher'
    );

    this.saveDatabase();
    return newDemo;
  }

  public getDemosForLearner(learnerId: string): DemoSessionBooking[] {
    return this.db.demoBookings
      .filter((d) => d.learnerId === learnerId)
      .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
  }

  public getDemosForTeacher(teacherId: string): DemoSessionBooking[] {
    return this.db.demoBookings
      .filter((d) => d.teacherId === teacherId)
      .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
  }

  public updateDemoBookingStatus(
    demoId: string,
    action: 'accept' | 'reject' | 'reschedule' | 'accept_reschedule' | 'decline_reschedule' | 'complete' | 'cancel',
    payload?: { reason?: string; suggestedDate?: string; suggestedTimeSlot?: string }
  ): DemoSessionBooking {
    const demo = this.db.demoBookings.find((d) => d.id === demoId || d._id === demoId);
    if (!demo) throw new Error('Demo booking not found');

    if (action === 'accept') {
      demo.status = 'Accepted';
      if (!demo.meetingLink) {
        demo.meetingLink = `https://meet.skillsync.demo/session-${demo.id.slice(-5)}`;
      }
      this.addNotificationInternal(
        demo.learnerId,
        'learner',
        'Demo Confirmed',
        `Your demo with ${demo.teacherName} is confirmed for ${formatDateIST(demo.scheduledDate)}, ${demo.timeSlot}.`,
        'booking',
        '/dashboard/learner'
      );
    } else if (action === 'reject') {
      demo.status = 'Rejected';
      demo.rejectionReason = payload?.reason || 'Teacher is unavailable at this time.';
      this.addNotificationInternal(
        demo.learnerId,
        'learner',
        'Demo Declined',
        `${demo.teacherName} declined your ${demo.skill} demo request.`,
        'demo',
        '/dashboard/learner'
      );
    } else if (action === 'reschedule') {
      demo.status = 'Rescheduled';
      demo.suggestedDate = payload?.suggestedDate;
      demo.suggestedTimeSlot = payload?.suggestedTimeSlot;
      this.addNotificationInternal(
        demo.learnerId,
        'learner',
        'Reschedule Proposed',
        `${demo.teacherName} suggested ${formatDateIST(payload?.suggestedDate || demo.scheduledDate)} at ${payload?.suggestedTimeSlot}.`,
        'demo',
        '/dashboard/learner'
      );
    } else if (action === 'accept_reschedule') {
      if (demo.suggestedDate) demo.scheduledDate = demo.suggestedDate;
      if (demo.suggestedTimeSlot) demo.timeSlot = demo.suggestedTimeSlot;
      demo.suggestedDate = undefined;
      demo.suggestedTimeSlot = undefined;
      demo.status = 'Accepted';
      this.addNotificationInternal(
        demo.teacherId,
        'teacher',
        'Booking Confirmed',
        `${demo.learnerFirstName} accepted the rescheduled time.`,
        'booking',
        '/dashboard/teacher'
      );
    } else if (action === 'decline_reschedule') {
      demo.status = 'Cancelled';
      this.addNotificationInternal(
        demo.teacherId,
        'teacher',
        'Demo Cancelled',
        `${demo.learnerFirstName} declined the new slot.`,
        'demo',
        '/dashboard/teacher'
      );
    } else if (action === 'complete') {
      demo.status = 'Completed';
      demo.completedAt = new Date().toISOString();
      this.addNotificationInternal(
        demo.learnerId,
        'learner',
        'Share Demo Feedback',
        `Would you like to continue learning ${demo.skill} with ${demo.teacherName}?`,
        'demo',
        '/dashboard/learner'
      );
    } else if (action === 'cancel') {
      demo.status = 'Cancelled';
      this.addNotificationInternal(
        demo.teacherId,
        'teacher',
        'Demo Cancelled',
        `${demo.learnerFirstName} cancelled their ${demo.skill} demo.`,
        'demo',
        '/dashboard/teacher'
      );
    }

    this.saveDatabase();
    return demo;
  }

  public submitPostDemoDecision(
    demoId: string,
    decision: 'Continue Learning' | 'Not Interested',
    notInterestedReason?: string
  ): DemoSessionBooking {
    const demo = this.db.demoBookings.find((d) => d.id === demoId || d._id === demoId);
    if (!demo) throw new Error('Demo not found');
    demo.learnerDecision = decision;
    if (decision === 'Not Interested') {
      demo.notInterestedReason = notInterestedReason || '';
    }
    this.saveDatabase();
    return demo;
  }

  public hasCompletedDemoWithTeacher(learnerId: string, teacherId: string): boolean {
    return this.db.demoBookings.some(
      (d) => d.learnerId === learnerId && d.teacherId === teacherId && d.status === 'Completed'
    );
  }

  // ------------------------------------------------------------------
  // SUBSCRIPTIONS, PAYMENTS & TEACHER EARNINGS
  // ------------------------------------------------------------------
  public startMonthlySubscription(payload: {
    learnerId: string;
    teacherId: string;
    skill: string;
    methodType: 'UPI' | 'Debit Card' | 'Bank Account';
    maskedMethod: string;
    simulateFailure?: boolean;
    payAdvanceOnly?: boolean;
  }): { subscription?: MonthlySubscription; payment: SubscriptionPaymentRecord } {
    const learner = this.getUserById(payload.learnerId);
    const teacher = this.getTeacherById(payload.teacherId);
    if (!learner) throw new Error('Please log in to subscribe');
    if (!teacher) throw new Error('Teacher not found');
    if (learner.id === teacher.userId) {
      throw new Error('You cannot subscribe to yourself');
    }

    // Payment guard check: completed demo required unless teacher disabled free demo
    if (teacher.hasFreeDemo && !this.hasCompletedDemoWithTeacher(learner.id, teacher.userId)) {
      throw new Error('Please attend a free demo first');
    }

    // One active subscription per teacher + skill
    const existingActive = this.db.subscriptions.find(
      (s) =>
        s.learnerId === learner.id &&
        s.teacherId === teacher.userId &&
        s.skill.toLowerCase() === payload.skill.toLowerCase() &&
        s.status === 'Active'
    );
    if (existingActive) {
      throw new Error('You already have an active subscription for this skill with this teacher');
    }

    const now = new Date();
    const txnNum = String(this.db.payoutCounter++).padStart(6, '0');
    const txnId = `DEMO-2026-${txnNum}`;

    if (payload.simulateFailure) {
      const failedPay: SubscriptionPaymentRecord = {
        id: `pay_${Date.now()}`,
        transactionId: txnId,
        subscriptionId: 'failed_attempt',
        learnerId: learner.id,
        learnerName: learner.fullName,
        teacherId: teacher.userId,
        teacherName: teacher.user.fullName,
        courseTitle: `Monthly ${payload.skill} Classes`,
        amount: teacher.monthlyFee,
        methodType: payload.methodType,
        maskedMethod: payload.maskedMethod,
        status: 'Failed',
        date: now.toISOString(),
      };
      this.db.payments.unshift(failedPay);
      this.saveDatabase();
      throw new Error('Payment Failed – try again');
    }

    const startDate = now.toISOString().split('T')[0];
    const nextDate = addOneMonth(now).toISOString().split('T')[0];

    const adv = Math.min(teacher.monthlyFee, teacher.advanceAmount ?? 300);
    const chargedNow = payload.payAdvanceOnly ? adv : teacher.monthlyFee;
    const remainingBal = payload.payAdvanceOnly ? Math.max(0, teacher.monthlyFee - adv) : 0;

    const newSub: MonthlySubscription = {
      id: `sub_${Date.now()}`,
      learnerId: learner.id,
      learnerName: learner.fullName,
      teacherId: teacher.userId,
      teacherName: teacher.user.fullName,
      teacherAvatar: teacher.user.avatar,
      skill: payload.skill,
      courseTitle: `Monthly ${payload.skill} Classes`,
      monthlyPrice: teacher.monthlyFee,
      advanceAmount: adv,
      remainingBalance: remainingBal,
      packageDurationDays: teacher.packageDurationDays ?? 30,
      cancellationPolicy:
        teacher.cancellationPolicy ||
        'Reschedule >=6h before class free of charge. Fair teacher-switch or prorated credit cancellation supported.',
      startDate,
      nextPaymentDate: nextDate,
      status: 'Active',
      paymentMethodSummary: `${payload.methodType} (${payload.maskedMethod})${payload.payAdvanceOnly ? ` • Adv ₹${adv} (Simulated)` : ''}`,
      classesAttended: 0,
      totalClassesGoal: teacher.packageClassesCount ?? 8,
      progressNote: 'Welcome! Flexible classes unlocked inside your monthly package.',
      createdAt: now.toISOString(),
    };

    const payment: SubscriptionPaymentRecord = {
      id: `pay_${Date.now()}`,
      transactionId: txnId,
      subscriptionId: newSub.id,
      learnerId: learner.id,
      learnerName: learner.fullName,
      teacherId: teacher.userId,
      teacherName: teacher.user.fullName,
      courseTitle: newSub.courseTitle,
      amount: chargedNow,
      methodType: payload.methodType,
      maskedMethod: payload.maskedMethod,
      status: 'Paid',
      date: now.toISOString(),
    };

    this.db.subscriptions.unshift(newSub);
    this.db.payments.unshift(payment);

    // Notifications for Learner and Teacher
    this.addNotificationInternal(
      learner.id,
      'learner',
      'Subscription Active',
      `Subscribed to ${teacher.user.fullName} for ${formatCurrencyINR(teacher.monthlyFee)}/mo.`,
      'payment',
      '/dashboard/learner'
    );
    this.addNotificationInternal(
      teacher.userId,
      'teacher',
      'New Subscriber',
      `${learner.fullName.split(' ')[0]} joined your monthly ${payload.skill} class.`,
      'payment',
      '/dashboard/teacher'
    );

    this.saveDatabase();
    return { subscription: newSub, payment };
  }

  public cancelSubscription(subId: string, reason?: string) {
    const sub = this.db.subscriptions.find((s) => s.id === subId);
    if (!sub) throw new Error('Subscription not found');
    sub.status = 'Cancelled';
    sub.accessUntilDate = sub.nextPaymentDate;
    sub.cancelReason = reason || '';

    this.addNotificationInternal(
      sub.learnerId,
      'learner',
      'Subscription Cancelled',
      `Access continues until ${formatDateIST(sub.accessUntilDate)}.`,
      'payment',
      '/dashboard/learner'
    );
    this.addNotificationInternal(
      sub.teacherId,
      'teacher',
      'Subscription Cancelled',
      `${sub.learnerName.split(' ')[0]} cancelled their monthly renewal.`,
      'payment',
      '/dashboard/teacher'
    );
    this.saveDatabase();
  }

  public resubscribe(subId: string): SubscriptionPaymentRecord {
    const sub = this.db.subscriptions.find((s) => s.id === subId);
    if (!sub) throw new Error('Subscription not found');
    const now = new Date();
    sub.status = 'Active';
    sub.startDate = now.toISOString().split('T')[0];
    sub.nextPaymentDate = addOneMonth(now).toISOString().split('T')[0];
    sub.accessUntilDate = undefined;
    sub.cancelReason = undefined;

    const txnId = `DEMO-2026-${String(this.db.payoutCounter++).padStart(6, '0')}`;
    const payment: SubscriptionPaymentRecord = {
      id: `pay_${Date.now()}`,
      transactionId: txnId,
      subscriptionId: sub.id,
      learnerId: sub.learnerId,
      learnerName: sub.learnerName,
      teacherId: sub.teacherId,
      teacherName: sub.teacherName,
      courseTitle: sub.courseTitle,
      amount: sub.monthlyPrice,
      methodType: 'UPI',
      maskedMethod: sub.paymentMethodSummary,
      status: 'Paid',
      date: now.toISOString(),
    };
    this.db.payments.unshift(payment);
    this.addNotificationInternal(
      sub.learnerId,
      'learner',
      'Subscription Renewed',
      `Your ${sub.skill} subscription with ${sub.teacherName} is active again.`,
      'payment',
      '/dashboard/learner'
    );
    this.saveDatabase();
    return payment;
  }

  public updateStudentProgress(
    subId: string,
    attended: number,
    note: string,
    topic?: string,
    loggedBy: 'teacher' | 'learner' = 'teacher'
  ) {
    const sub = this.db.subscriptions.find((s) => s.id === subId);
    if (!sub) return;
    const prevAttended = sub.classesAttended;
    sub.classesAttended = Math.max(0, Math.min(sub.totalClassesGoal, attended));
    sub.progressNote = note.trim();

    if (topic || sub.classesAttended > prevAttended) {
      const teacherUser = this.getUserById(sub.teacherId);
      const durationMinutes = teacherUser?.teacherProfile?.classDurationMinutes || 60;
      if (!sub.sessionLogs) sub.sessionLogs = [];
      sub.sessionLogs.unshift({
        id: `sl_${Date.now()}`,
        date: new Date().toISOString().split('T')[0],
        topic: topic?.trim() || `${sub.skill} Practice Session #${sub.classesAttended}`,
        durationMinutes,
        loggedBy,
        note: note.trim() || undefined,
      });
    }

    const recipientId = loggedBy === 'teacher' ? sub.learnerId : sub.teacherId;
    const recipientRole: UserRole = loggedBy === 'teacher' ? 'learner' : 'teacher';
    const actorName = loggedBy === 'teacher' ? sub.teacherName : sub.learnerName;
    this.addNotificationInternal(
      recipientId,
      recipientRole,
      'Class Progress Updated',
      `${actorName} updated ${sub.skill} progress (${sub.classesAttended}/${sub.totalClassesGoal} classes).`,
      'system',
      recipientRole === 'learner' ? '/dashboard/learner' : '/dashboard/teacher'
    );
    this.saveDatabase();
  }

  public getSubscriptionsForLearner(learnerId: string): MonthlySubscription[] {
    return this.db.subscriptions.filter((s) => s.learnerId === learnerId);
  }

  public getSubscriptionsForTeacher(teacherId: string): MonthlySubscription[] {
    return this.db.subscriptions.filter((s) => s.teacherId === teacherId);
  }

  public getPaymentsForLearner(learnerId: string): SubscriptionPaymentRecord[] {
    return this.db.payments.filter((p) => p.learnerId === learnerId);
  }

  public linkTeacherBankAccount(
    teacherId: string,
    details: { accountHolderName: string; bankName: string; rawAccountNumber: string; ifsc: string }
  ) {
    const user = this.getUserById(teacherId);
    if (!user?.teacherProfile) throw new Error('Teacher profile not found');
    user.teacherProfile.bankDetails = {
      accountHolderName: details.accountHolderName.trim(),
      bankName: details.bankName,
      maskedAccountNumber: maskAccountNumber(details.rawAccountNumber),
      ifsc: details.ifsc.trim().toUpperCase(),
      linkedAt: new Date().toISOString(),
    };
    this.addNotificationInternal(
      teacherId,
      'teacher',
      'Payout Bank Linked',
      `Demo payouts will settle to ${user.teacherProfile.bankDetails.bankName} ${user.teacherProfile.bankDetails.maskedAccountNumber}.`,
      'payout',
      '/dashboard/teacher'
    );
    this.saveDatabase();
  }

  public removeTeacherBankAccount(teacherId: string) {
    const user = this.getUserById(teacherId);
    if (!user?.teacherProfile) return;
    user.teacherProfile.bankDetails = undefined;
    this.saveDatabase();
  }

  public getTeacherEarningsSummary(teacherId: string) {
    const teacher = this.getUserById(teacherId);
    const paidPayments = this.db.payments.filter((p) => p.teacherId === teacherId && p.status === 'Paid');
    const activeSubs = this.db.subscriptions.filter((s) => s.teacherId === teacherId && s.status === 'Active');

    const now = new Date();
    const thisMonthGross = paidPayments
      .filter((p) => {
        const d = new Date(p.date);
        return d.getMonth() === now.getMonth() && d.getFullYear() === now.getFullYear();
      })
      .reduce((acc, p) => acc + p.amount, 0);

    const totalGross = paidPayments.reduce((acc, p) => acc + p.amount, 0);
    const platformFeePercent = 10;
    const totalNet = Math.round(totalGross * (1 - platformFeePercent / 100));
    const thisMonthNet = Math.round(thisMonthGross * (1 - platformFeePercent / 100));

    // Pending payout: current month net revenue
    const pendingPayout = thisMonthNet > 0 ? thisMonthNet : activeSubs.reduce((acc, s) => acc + Math.round(s.monthlyPrice * 0.9), 0);

    // Next payout date is always the 5th of next month
    const nextPayoutDate = new Date(now.getFullYear(), now.getMonth() + 1, 5);
    const hasBank = Boolean(teacher?.teacherProfile?.bankDetails);

    // Build 6-month chart from actual payment dates
    const monthlySeries: Array<{ label: string; netAmount: number }> = [];
    for (let i = 5; i >= 0; i--) {
      const ref = new Date(now.getFullYear(), now.getMonth() - i, 1);
      const label = ref.toLocaleDateString('en-US', { month: 'short' });
      const monthGross = paidPayments
        .filter((p) => {
          const pd = new Date(p.date);
          return pd.getMonth() === ref.getMonth() && pd.getFullYear() === ref.getFullYear();
        })
        .reduce((acc, p) => acc + p.amount, 0);
      monthlySeries.push({ label, netAmount: Math.round(monthGross * 0.9) });
    }

    // Build Payout History directly from prior months + scheduled current month
    const payoutHistory: Array<{
      id: string;
      date: string;
      amount: number;
      status: 'Scheduled' | 'Processing' | 'Paid' | 'On hold';
      maskedBank: string;
      reference: string;
    }> = [];

    const bankLabel = teacher?.teacherProfile?.bankDetails
      ? `${teacher.teacherProfile.bankDetails.bankName} ${teacher.teacherProfile.bankDetails.maskedAccountNumber}`
      : 'Not linked';

    if (pendingPayout > 0) {
      payoutHistory.push({
        id: 'po_current',
        date: nextPayoutDate.toISOString(),
        amount: pendingPayout,
        status: hasBank ? 'Scheduled' : 'On hold',
        maskedBank: bankLabel,
        reference: 'PO-DEMO-NEXT',
      });
    }

    // Add prior month paid payout entry if earlier payments exist
    const priorGross = totalGross - thisMonthGross;
    if (priorGross > 0) {
      const prev5th = new Date(now.getFullYear(), now.getMonth(), 5);
      payoutHistory.push({
        id: 'po_prev',
        date: prev5th.toISOString(),
        amount: Math.round(priorGross * 0.9),
        status: hasBank ? 'Paid' : 'On hold',
        maskedBank: bankLabel,
        reference: 'PO-DEMO-2026-01',
      });
    }

    return {
      totalGross,
      totalNet,
      platformFeePercent,
      thisMonthGross,
      thisMonthNet,
      activeSubscribersCount: activeSubs.length,
      pendingPayout,
      nextPayoutDate: nextPayoutDate.toISOString(),
      hasBankLinked: hasBank,
      bankDetails: teacher?.teacherProfile?.bankDetails,
      monthlySeries,
      payoutHistory,
    };
  }

  // ------------------------------------------------------------------
  // REVIEWS & RATINGS
  // ------------------------------------------------------------------
  public getReviewsForTeacher(teacherId: string): TeacherReviewRecord[] {
    return this.db.reviews
      .filter((r) => r.teacherId === teacherId)
      .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
  }

  public getReviewsByLearner(learnerId: string): TeacherReviewRecord[] {
    return this.db.reviews
      .filter((r) => r.learnerId === learnerId)
      .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
  }

  public canLearnerReviewTeacher(learnerId: string, teacherId: string): boolean {
    if (!learnerId || learnerId === teacherId) return false;
    const completedDemo = this.hasCompletedDemoWithTeacher(learnerId, teacherId);
    const hasPaidSub = this.db.subscriptions.some(
      (s) => s.learnerId === learnerId && s.teacherId === teacherId && s.classesAttended > 0
    );
    return completedDemo || hasPaidSub;
  }

  public submitOrUpdateReview(payload: {
    teacherId: string;
    learnerId: string;
    overallRating: number;
    teachingQuality: number;
    communication: number;
    classExperience: number;
    feedback: string;
  }): TeacherReviewRecord {
    if (payload.learnerId === payload.teacherId) {
      throw new Error('Teachers cannot review themselves');
    }
    if (!this.canLearnerReviewTeacher(payload.learnerId, payload.teacherId)) {
      throw new Error('Complete a class to write a review');
    }
    const learner = this.getUserById(payload.learnerId);
    if (!learner) throw new Error('User not found');

    const existing = this.db.reviews.find(
      (r) => r.teacherId === payload.teacherId && r.learnerId === payload.learnerId
    );
    if (existing) {
      existing.overallRating = payload.overallRating;
      existing.teachingQuality = payload.teachingQuality;
      existing.communication = payload.communication;
      existing.classExperience = payload.classExperience;
      existing.feedback = payload.feedback.trim();
      existing.updatedAt = new Date().toISOString();
      this.syncTeacherRatingStats(payload.teacherId);
      this.saveDatabase();
      return existing;
    }

    const newReview: TeacherReviewRecord = {
      id: `rev_${Date.now()}`,
      teacherId: payload.teacherId,
      learnerId: payload.learnerId,
      learnerPublicName: formatLearnerPublicName(learner.fullName),
      overallRating: payload.overallRating,
      teachingQuality: payload.teachingQuality,
      communication: payload.communication,
      classExperience: payload.classExperience,
      feedback: payload.feedback.trim(),
      createdAt: new Date().toISOString(),
    };
    this.db.reviews.unshift(newReview);
    this.syncTeacherRatingStats(payload.teacherId);

    this.addNotificationInternal(
      payload.teacherId,
      'teacher',
      'New Review',
      `${newReview.learnerPublicName} rated you ${payload.overallRating} stars.`,
      'review',
      '/dashboard/teacher'
    );

    this.saveDatabase();
    return newReview;
  }

  public deleteReview(reviewId: string, learnerId: string) {
    const target = this.db.reviews.find((r) => r.id === reviewId);
    if (!target || target.learnerId !== learnerId) return;
    this.db.reviews = this.db.reviews.filter((r) => r.id !== reviewId);
    this.syncTeacherRatingStats(target.teacherId);
    this.saveDatabase();
  }

  private syncTeacherRatingStats(teacherId: string) {
    const teacher = this.getUserById(teacherId);
    if (!teacher?.teacherProfile) return;
    const stats = this.computeTeacherRating(teacherId);
    teacher.teacherProfile.rating = stats.average;
    teacher.teacherProfile.numReviews = stats.count;
  }

  // ------------------------------------------------------------------
  // NOTIFICATIONS (SCOPED BY USER + ACTIVE ROLE)
  // ------------------------------------------------------------------
  private addNotificationInternal(
    userId: string,
    role: UserRole,
    title: string,
    message: string,
    type: RoleNotification['type'],
    link?: string
  ) {
    const id = `notif_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`;
    this.db.notifications.unshift({
      _id: id,
      id,
      userId,
      role,
      title,
      message,
      type,
      link,
      isRead: false,
      createdAt: new Date().toISOString(),
    });
  }

  public getNotificationsForUserRole(userId: string, role: UserRole): RoleNotification[] {
    return this.db.notifications
      .filter((n) => n.userId === userId && n.role === role)
      .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
  }

  public getUnreadCountForUserRole(userId: string, role: UserRole): number {
    return this.db.notifications.filter((n) => n.userId === userId && n.role === role && !n.isRead).length;
  }

  public markNotificationRead(notifId: string) {
    const n = this.db.notifications.find((item) => item.id === notifId || item._id === notifId);
    if (n) {
      n.isRead = true;
      this.saveDatabase();
    }
  }

  public markAllNotificationsRead(userId: string, role: UserRole) {
    this.db.notifications.forEach((n) => {
      if (n.userId === userId && n.role === role) {
        n.isRead = true;
      }
    });
    this.saveDatabase();
  }

  public deleteNotification(notifId: string) {
    this.db.notifications = this.db.notifications.filter((n) => n.id !== notifId && n._id !== notifId);
    this.saveDatabase();
  }

  public ensureUpcomingClassReminder(userId: string, role: UserRole) {
    const upcomingDemos =
      role === 'learner'
        ? this.db.demoBookings.filter((d) => d.learnerId === userId && d.status === 'Accepted')
        : this.db.demoBookings.filter((d) => d.teacherId === userId && d.status === 'Accepted');

    if (upcomingDemos.length === 0) return;
    const nextDemo = upcomingDemos[0];
    const reminderExists = this.db.notifications.some(
      (n) =>
        n.userId === userId &&
        n.role === role &&
        n.type === 'reminder' &&
        n.message.includes(nextDemo.skill)
    );
    if (!reminderExists) {
      const otherName = role === 'learner' ? nextDemo.teacherName : nextDemo.learnerFirstName;
      this.addNotificationInternal(
        userId,
        role,
        'Class starts in 1 hour',
        `${nextDemo.skill} demo with ${otherName} at ${nextDemo.timeSlot}.`,
        'reminder',
        role === 'learner' ? '/dashboard/learner' : '/dashboard/teacher'
      );
      this.saveDatabase();
    }
  }

  // ------------------------------------------------------------------
  // GALLERY COURSES & LIVE CLASSES (LEGACY COMPATIBILITY)
  // ------------------------------------------------------------------
  public getCategories(): Category[] {
    return this.db.categories;
  }

  public getCourses(params?: any): Course[] {
    let list = [...this.db.courses];
    if (params?.search) {
      const q = String(params.search).toLowerCase();
      list = list.filter((c) => c.title.toLowerCase().includes(q) || c.description.toLowerCase().includes(q));
    }
    if (params?.category) {
      list = list.filter((c) => c.category._id === params.category || c.category.name === params.category);
    }
    if (params?.difficulty) {
      list = list.filter((c) => c.difficulty === params.difficulty);
    }
    if (params?.limit) {
      list = list.slice(0, Number(params.limit));
    }
    return list;
  }

  public getCourseById(id: string) {
    const course = this.db.courses.find((c) => c._id === id || c.id === id);
    if (!course) return null;
    const lessons = this.db.lessons.filter((l) => l.course === course._id);
    const teacherProfile = this.getTeacherById(course.teacher.id);
    const reviews = this.getReviewsForTeacher(course.teacher.id).map((r) => ({
      _id: r.id,
      user: { ...SEED_USERS[0], name: r.learnerPublicName, fullName: r.learnerPublicName },
      course: course._id,
      rating: r.overallRating,
      comment: r.feedback,
      isVerifiedLearner: true,
      createdAt: r.createdAt,
    }));
    return { course, lessons, teacherProfile, reviews };
  }

  public getLiveClasses(): LiveClass[] {
    return this.db.liveClasses;
  }

  // ------------------------------------------------------------------
  // AI-ASSISTED PRELIMINARY CERTIFICATE CHECK (MOCK DEMO ONLY)
  // ------------------------------------------------------------------
  public generateCertificateAICheck(fileName: string, fileSize: number): CertificateAICheckResult {
    const lower = fileName.toLowerCase();
    const hash = fileName.split('').reduce((acc, ch) => acc + ch.charCodeAt(0), 0);

    if (lower.includes('ai') || lower.includes('gen')) {
      return {
        status: 'Completed',
        indicator: 'Possible AI-generated content',
        aiProbabilityEstimate: 68,
        summary: 'Preliminary scan noticed synthetic edge patterns. Final verification remains manual.',
        checkedAt: new Date().toISOString(),
      };
    }

    if (lower.includes('edit') || lower.includes('test') || lower.includes('copy')) {
      return {
        status: 'Completed',
        indicator: 'Possible editing or alteration indicators',
        aiProbabilityEstimate: 54,
        summary: 'Preliminary scan detected uneven text alignment or compression layers. Does not prove tampering.',
        checkedAt: new Date().toISOString(),
      };
    }

    const est = fileSize < 40000 || hash % 2 === 0 ? 18 : 26;
    return {
      status: 'Completed',
      indicator: 'Unable to determine',
      aiProbabilityEstimate: est,
      summary: 'No conclusive AI or editing patterns detected. Sent for normal human verification.',
      checkedAt: new Date().toISOString(),
    };
  }

  // ------------------------------------------------------------------
  // LIVE SESSIONS (MOCK INTERACTIVE)
  // ------------------------------------------------------------------
  public getLiveSessions(): LiveSessionItem[] {
    const list = this.db.liveSessions || [];
    return [...list].sort((a, b) => {
      if (a.status === 'Live Now' && b.status !== 'Live Now') return -1;
      if (b.status === 'Live Now' && a.status !== 'Live Now') return 1;
      return new Date(a.scheduledAt).getTime() - new Date(b.scheduledAt).getTime();
    });
  }

  public createLiveSession(payload: {
    teacherId: string;
    title: string;
    skill: string;
    description: string;
    scheduledAt: string;
    durationMinutes: number;
    startNow?: boolean;
  }): LiveSessionItem {
    const teacher = this.getUserById(payload.teacherId);
    if (!teacher?.teacherProfile) throw new Error('Teacher profile required');

    const newSession: LiveSessionItem = {
      id: `ls_${Date.now()}`,
      teacherId: teacher.id,
      teacherName: teacher.fullName,
      teacherAvatar: teacher.avatar,
      teacherVerified: teacher.teacherProfile.verificationStatus === 'Verified',
      title: payload.title.trim(),
      skill: payload.skill,
      description: payload.description.trim(),
      scheduledAt: payload.startNow ? new Date().toISOString() : payload.scheduledAt,
      durationMinutes: payload.durationMinutes,
      status: payload.startNow ? 'Live Now' : 'Scheduled',
      participantsCount: payload.startNow ? 1 : 0,
      createdAt: new Date().toISOString(),
    };

    if (!this.db.liveSessions) this.db.liveSessions = [];
    this.db.liveSessions.unshift(newSession);

    // Send Live Session Reminders to followers and teacher
    this.addNotificationInternal(
      teacher.id,
      'teacher',
      payload.startNow ? 'Live Session Started' : 'Live Session Scheduled',
      `"${newSession.title}" (${newSession.skill}) is ${payload.startNow ? 'now live' : 'scheduled'}.`,
      'reminder',
      '/live'
    );

    this.db.users.forEach((u) => {
      if (u.id !== teacher.id && u.learnerProfile?.followedTeachers?.includes(teacher.id)) {
        this.addNotificationInternal(
          u.id,
          'learner',
          'Live Session Reminder',
          `${teacher.fullName} ${payload.startNow ? 'is live now' : 'scheduled a live session'}: ${newSession.title}.`,
          'reminder',
          '/live'
        );
      }
    });

    this.saveDatabase();
    return newSession;
  }

  public updateLiveSessionStatus(sessionId: string, status: 'Live Now' | 'Ended') {
    const sess = (this.db.liveSessions || []).find((s) => s.id === sessionId);
    if (!sess) return;
    sess.status = status;
    if (status === 'Live Now' && sess.participantsCount === 0) {
      sess.participantsCount = 1;
    }
    this.saveDatabase();
  }

  public joinLiveSession(sessionId: string) {
    const sess = (this.db.liveSessions || []).find((s) => s.id === sessionId);
    if (!sess) return;
    sess.participantsCount += 1;
    this.saveDatabase();
  }

  // ------------------------------------------------------------------
  // RECIPROCAL SKILL EXCHANGE (TWO-WAY TEACHING & LEARNING)
  // ------------------------------------------------------------------
  public getSkillExchangeMatches(userId: string): Array<{
    teacher: TeacherDirectoryItem;
    isMutualMatch: boolean;
    theyTeach: string[];
    theyWant: string[];
    youCanOffer: string[];
  }> {
    const me = this.getUserById(userId);
    const myTeachSkills = (me?.teacherProfile?.skills || []).map((s) => s.toLowerCase());
    const myInterests = [
      ...(me?.learnerProfile?.interests || []),
      ...(me?.teacherProfile?.exchangeDesiredSkills || []),
    ].map((s) => s.toLowerCase());

    return this.getAllTeachers()
      .filter((t) => t.userId !== userId && t.openToSkillExchange)
      .map((t) => {
        const tTeach = t.skills;
        const tWant = [
          ...(t.exchangeDesiredSkills || []),
          ...(t.user.learnerProfile?.interests || []),
        ];
        const theyWantMySkill = myTeachSkills.length > 0 && tWant.some((w) => myTeachSkills.includes(w.toLowerCase()));
        const iWantTheirSkill = myInterests.length > 0 && tTeach.some((ts) => myInterests.includes(ts.toLowerCase()));
        const isMutualMatch = theyWantMySkill && iWantTheirSkill;
        const youCanOffer = (me?.teacherProfile?.skills || []).filter((ms) =>
          tWant.some((tw) => tw.toLowerCase() === ms.toLowerCase())
        );

        return {
          teacher: t,
          isMutualMatch,
          theyTeach: tTeach,
          theyWant: tWant.filter((v, i, arr) => arr.indexOf(v) === i),
          youCanOffer: youCanOffer.length > 0 ? youCanOffer : me?.teacherProfile?.skills || [],
        };
      })
      .sort((a, b) => Number(b.isMutualMatch) - Number(a.isMutualMatch));
  }

  public getSkillExchangesForUser(userId: string): SkillExchangeRequest[] {
    return (this.db.skillExchanges || [])
      .filter((sx) => sx.fromUserId === userId || sx.toUserId === userId)
      .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
  }

  public requestSkillExchange(payload: {
    fromUserId: string;
    toUserId: string;
    offeredSkill: string;
    requestedSkill: string;
    proposedSchedule: string;
    message?: string;
  }): SkillExchangeRequest {
    const fromUser = this.getUserById(payload.fromUserId);
    const toUser = this.getUserById(payload.toUserId);
    if (!fromUser || !toUser) throw new Error('User not found');
    if (fromUser.id === toUser.id) throw new Error('Cannot propose skill exchange with yourself');

    if (!this.db.skillExchanges) this.db.skillExchanges = [];
    const req: SkillExchangeRequest = {
      id: `sx_${Date.now()}`,
      fromUserId: fromUser.id,
      fromUserName: fromUser.fullName,
      fromUserAvatar: fromUser.avatar,
      toUserId: toUser.id,
      toUserName: toUser.fullName,
      toUserAvatar: toUser.avatar,
      offeredSkill: payload.offeredSkill,
      requestedSkill: payload.requestedSkill,
      proposedSchedule: payload.proposedSchedule,
      message: payload.message?.trim(),
      mode: 'Online',
      status: 'Requested',
      createdAt: new Date().toISOString(),
    };
    this.db.skillExchanges.unshift(req);

    this.addNotificationInternal(
      toUser.id,
      'teacher',
      'New Skill Exchange Proposal',
      `${fromUser.fullName} offered ${payload.offeredSkill} in exchange for ${payload.requestedSkill}.`,
      'exchange',
      '/dashboard/teacher'
    );
    this.saveDatabase();
    return req;
  }

  public updateSkillExchangeStatus(
    exchangeId: string,
    status: 'Accepted' | 'Completed' | 'Declined'
  ): SkillExchangeRequest {
    const sx = (this.db.skillExchanges || []).find((x) => x.id === exchangeId);
    if (!sx) throw new Error('Skill exchange request not found');
    sx.status = status;
    sx.updatedAt = new Date().toISOString();

    this.addNotificationInternal(
      sx.fromUserId,
      'learner',
      `Skill Exchange ${status}`,
      `${sx.toUserName} marked your ${sx.offeredSkill} ↔ ${sx.requestedSkill} swap as ${status}.`,
      'exchange',
      '/dashboard/learner'
    );
    this.saveDatabase();
    return sx;
  }

  // ==================================================================
  // MODULES 1-7: FLEXIBLE SCHEDULING, GROUPS, DYNAMIC PRICING, WAITLIST,
  // CONTINUITY PACKAGES, PER-LEARNER PROGRESS & POST-CLASS QUIZZES
  // ==================================================================

  private notifyBound = (
    userId: string,
    role: UserRole,
    title: string,
    message: string,
    type: RoleNotification['type'],
    link?: string
  ) => {
    this.addNotificationInternal(userId, role, title, message, type, link);
  };

  public getTeacherAvailabilityConfig(teacherId: string): TeacherAvailabilityConfig {
    const user = this.getUserById(teacherId) || this.getTeacherById(teacherId)?.user;
    if (!user) {
      return {
        weekdaySlots: [{ id: 'wd_1', startTime: '10:00', endTime: '18:00' }],
        weekendSlots: [{ id: 'we_1', startTime: '10:00', endTime: '14:00' }],
        unavailableDates: [],
        rescheduleDeadlineHours: 6,
        cancellationDeadlineHours: 12,
      };
    }
    return engine.getTeacherAvailabilityConfig(user);
  }

  public updateTeacherAvailabilityConfig(
    teacherId: string,
    config: Partial<TeacherAvailabilityConfig> & {
      advanceAmount?: number;
      packageClassesCount?: number;
      packageDurationDays?: number;
      cancellationPolicy?: string;
      defaultMaxGroupCapacity?: number;
      defaultGroupPricingTiers?: DynamicPricingTier[];
    }
  ): User {
    const user = this.getUserById(teacherId);
    if (!user || !user.teacherProfile) throw new Error('Teacher profile not found');
    const prev = engine.getTeacherAvailabilityConfig(user);
    const merged: TeacherAvailabilityConfig = {
      ...prev,
      ...config,
      weekdaySlots: config.weekdaySlots ?? prev.weekdaySlots,
      weekendSlots: config.weekendSlots ?? prev.weekendSlots,
      unavailableDates: config.unavailableDates ?? prev.unavailableDates,
    };
    user.teacherProfile.availabilityConfig = merged;
    if (config.advanceAmount !== undefined) user.teacherProfile.advanceAmount = config.advanceAmount;
    if (config.packageClassesCount !== undefined) user.teacherProfile.packageClassesCount = config.packageClassesCount;
    if (config.packageDurationDays !== undefined) user.teacherProfile.packageDurationDays = config.packageDurationDays;
    if (config.cancellationPolicy !== undefined) user.teacherProfile.cancellationPolicy = config.cancellationPolicy;
    if (config.defaultMaxGroupCapacity !== undefined) user.teacherProfile.defaultMaxGroupCapacity = config.defaultMaxGroupCapacity;
    if (config.defaultGroupPricingTiers !== undefined) user.teacherProfile.defaultGroupPricingTiers = config.defaultGroupPricingTiers;
    if (merged.weekdaySlots.length > 0) {
      user.teacherProfile.startTime = merged.weekdaySlots[0].startTime;
      user.teacherProfile.endTime = merged.weekdaySlots[merged.weekdaySlots.length - 1].endTime;
    }
    this.saveDatabase();
    return this.sanitizeUserForLegacy(user);
  }

  public getAvailableClassSlots(teacherId: string, dateStr: string) {
    return engine.getAvailableSlotsForTeacherDate(this.db, teacherId, dateStr);
  }

  public getNearbyAlternativeSlots(teacherId: string, dateStr: string, limit = 4) {
    return engine.getNearbyAlternativeSlots(this.db, teacherId, dateStr, limit);
  }

  public bookClassSchedule(payload: Parameters<typeof engine.bookClassSchedule>[2]): ClassBooking[] {
    const res = engine.bookClassSchedule(this.db, this.notifyBound, payload);
    this.saveDatabase();
    return res;
  }

  public getClassBookingsForLearner(learnerId: string): ClassBooking[] {
    return (this.db.classBookings || [])
      .filter((b) => b.learnerId === learnerId)
      .sort((a, b) => a.scheduledDate.localeCompare(b.scheduledDate));
  }

  public getClassBookingsForTeacher(teacherId: string): ClassBooking[] {
    return (this.db.classBookings || [])
      .filter((b) => b.teacherId === teacherId)
      .sort((a, b) => a.scheduledDate.localeCompare(b.scheduledDate));
  }

  public requestRescheduleBooking(
    bookingId: string,
    requestedBy: 'learner' | 'teacher',
    payload: { proposedDate: string; proposedStartTime: string; proposedEndTime: string; reason: string }
  ): ClassBooking {
    const res = engine.requestRescheduleBooking(this.db, this.notifyBound, bookingId, requestedBy, payload);
    this.saveDatabase();
    return res;
  }

  public respondRescheduleRequest(bookingId: string, decision: 'accept' | 'decline'): ClassBooking {
    const res = engine.respondRescheduleRequest(this.db, this.notifyBound, bookingId, decision);
    this.saveDatabase();
    return res;
  }

  public cancelClassBooking(bookingId: string, reason?: string) {
    const res = engine.cancelClassBooking(this.db, this.notifyBound, bookingId, reason);
    this.saveDatabase();
    return res;
  }

  public markClassBookingCompleted(bookingId: string, attendanceStatus: 'Present' | 'Absent' = 'Present'): ClassBooking {
    const res = engine.markClassBookingCompleted(this.db, this.notifyBound, bookingId, attendanceStatus);
    this.saveDatabase();
    return res;
  }

  public getGroupClasses(filter?: { teacherId?: string; skill?: string; level?: SkillLevel }): GroupClassSession[] {
    return (this.db.groupClasses || []).filter((g) => {
      if (filter?.teacherId && g.teacherId !== filter.teacherId) return false;
      if (filter?.skill && !g.skill.toLowerCase().includes(filter.skill.toLowerCase())) return false;
      if (filter?.level && g.level !== filter.level) return false;
      return true;
    });
  }

  public getRecommendedGroupsForLearner(learnerId: string) {
    return engine.getRecommendedGroupsForLearner(this.db, learnerId);
  }

  public calculateDynamicGroupPrice(individualPrice: number, tiers: DynamicPricingTier[], participantCount: number) {
    return engine.calculateDynamicGroupPrice(individualPrice, tiers, participantCount);
  }

  public createGroupClassSession(
    teacherId: string,
    payload: Omit<Parameters<typeof engine.createGroupClassSession>[2], 'teacherId'>
  ): GroupClassSession {
    const res = engine.createGroupClassSession(this.db, this.notifyBound, { ...payload, teacherId });
    this.saveDatabase();
    return res;
  }

  public reviewProposedGroup(groupId: string, decision: 'approve' | 'decline'): GroupClassSession {
    const res = engine.reviewProposedGroup(this.db, this.notifyBound, groupId, decision);
    this.saveDatabase();
    return res;
  }

  public joinGroupClassSession(groupId: string, learnerId: string) {
    const res = engine.joinGroupClassSession(this.db, this.notifyBound, groupId, learnerId);
    this.saveDatabase();
    return res;
  }

  public leaveGroupClassSession(groupId: string, learnerId: string, reason?: string) {
    const res = engine.leaveGroupClassSession(this.db, this.notifyBound, groupId, learnerId, reason);
    this.saveDatabase();
    return res;
  }

  public completeGroupClassSession(groupId: string, attendanceMap?: Record<string, 'Present' | 'Absent'>) {
    const res = engine.completeGroupClassSession(this.db, this.notifyBound, groupId, attendanceMap);
    this.saveDatabase();
    return res;
  }

  public getWaitlistEntriesForLearner(learnerId: string): WaitlistEntry[] {
    engine.expireStaleWaitlistOffers(this.db, this.notifyBound);
    return (this.db.waitlistEntries || []).filter((w) => w.learnerId === learnerId);
  }

  public getWaitlistEntriesForTeacher(teacherId: string): WaitlistEntry[] {
    engine.expireStaleWaitlistOffers(this.db, this.notifyBound);
    return (this.db.waitlistEntries || []).filter((w) => w.teacherId === teacherId);
  }

  public joinWaitlist(payload: Parameters<typeof engine.joinWaitlist>[2]): WaitlistEntry {
    const res = engine.joinWaitlist(this.db, this.notifyBound, payload);
    this.saveDatabase();
    return res;
  }

  public respondToWaitlistOffer(entryId: string, learnerId: string, decision: 'accept' | 'decline') {
    const res = engine.respondToWaitlistOffer(this.db, this.notifyBound, entryId, learnerId, decision);
    this.saveDatabase();
    return res;
  }

  public requestPackageChange(
    subId: string,
    learnerId: string,
    payload: { type: 'change_teacher' | 'cancel_refund' | 'refund_request'; reason: string; requestedTeacherId?: string }
  ): MonthlySubscription {
    const sub = this.db.subscriptions.find((s) => s.id === subId && s.learnerId === learnerId);
    if (!sub) throw new Error('Monthly package subscription not found.');
    sub.packageChangeRequest = {
      id: `pcr_${Date.now()}`,
      type: payload.type,
      reason: payload.reason.trim(),
      requestedTeacherId: payload.requestedTeacherId,
      status: 'Pending',
      createdAt: new Date().toISOString(),
    };
    this.notifyBound(
      sub.teacherId,
      'teacher',
      'Monthly Package Support Request',
      `${sub.learnerName} submitted a ${payload.type.replace('_', ' ')} request on "${sub.courseTitle}": ${payload.reason}`,
      'payment',
      '/dashboard/teacher'
    );
    this.notifyBound(
      sub.learnerId,
      'learner',
      'Continuity Support Request Submitted',
      `Your ${payload.type.replace('_', ' ')} request for "${sub.courseTitle}" has been logged with transparent policy review.`,
      'payment',
      '/dashboard/learner'
    );
    this.saveDatabase();
    return sub;
  }

  public resolvePackageChange(
    subId: string,
    decision: 'approve' | 'decline',
    resolutionNote: string
  ): MonthlySubscription {
    const sub = this.db.subscriptions.find((s) => s.id === subId);
    if (!sub || !sub.packageChangeRequest) throw new Error('Package change request not found.');
    sub.packageChangeRequest.status = decision === 'approve' ? 'Approved' : 'Declined';
    sub.packageChangeRequest.resolutionNote = resolutionNote.trim();
    sub.packageChangeRequest.resolvedAt = new Date().toISOString();
    if (decision === 'approve' && sub.packageChangeRequest.type === 'cancel_refund') {
      sub.status = 'Cancelled';
      sub.cancelReason = `Approved Refund/Switch: ${resolutionNote}`;
    }
    this.notifyBound(
      sub.learnerId,
      'learner',
      `Continuity Request ${decision === 'approve' ? 'Approved' : 'Declined'}`,
      `${sub.teacherName} ${decision === 'approve' ? 'approved' : 'declined'} your package request: ${resolutionNote}`,
      'payment',
      '/dashboard/learner'
    );
    this.saveDatabase();
    return sub;
  }

  public getProgressRecordsForLearner(learnerId: string): StudentProgressRecord[] {
    return (this.db.studentProgress || []).filter((p) => p.learnerId === learnerId);
  }

  public getProgressRecordsForTeacher(teacherId: string): StudentProgressRecord[] {
    return (this.db.studentProgress || []).filter((p) => p.teacherId === teacherId);
  }

  public upsertStudentProgressRecord(
    teacherId: string,
    payload: Parameters<typeof engine.upsertStudentProgressRecord>[3]
  ): StudentProgressRecord {
    const res = engine.upsertStudentProgressRecord(this.db, this.notifyBound, teacherId, payload);
    this.saveDatabase();
    return res;
  }

  public getPostClassQuizzesForTeacher(teacherId: string): PostClassQuiz[] {
    return (this.db.postClassQuizzes || []).filter((q) => q.teacherId === teacherId);
  }

  public getPostClassQuizzesForLearner(learnerId: string): Array<{
    quiz: Omit<PostClassQuiz, 'attempts'>;
    myAttempt: PostClassQuizAttempt;
  }> {
    return (this.db.postClassQuizzes || [])
      .filter((q) => q.assignedLearnerIds.includes(learnerId))
      .map((q) => {
        const { attempts, ...rest } = q;
        const mine =
          attempts.find((a) => a.learnerId === learnerId) || {
            id: `att_fallback_${q.id}_${learnerId}`,
            quizId: q.id,
            learnerId,
            learnerName: this.getUserById(learnerId)?.fullName || 'Learner',
            status: 'Not Started' as const,
            mcqAnswers: {},
            subjectiveAnswers: {},
            objectiveScore: 0,
            objectiveTotal: q.questions.filter((x) => x.type === 'mcq').reduce((s, x) => s + (x.marks || 2), 0),
            subjectiveScore: 0,
            subjectiveTotal: q.questions.filter((x) => x.type === 'subjective').reduce((s, x) => s + (x.marks || 4), 0),
            totalScore: 0,
            maxScore: q.questions.reduce((s, x) => s + (x.marks || 2), 0),
            percentage: 0,
            topicsUnderstood: [],
            topicsNeedingRevision: [],
          };
        return { quiz: rest, myAttempt: mine };
      });
  }

  public createPostClassQuiz(
    teacherId: string,
    payload: Parameters<typeof engine.createPostClassQuiz>[3]
  ): PostClassQuiz {
    const res = engine.createPostClassQuiz(this.db, this.notifyBound, teacherId, payload);
    this.saveDatabase();
    return res;
  }

  public savePostClassQuizDraft(
    quizId: string,
    learnerId: string,
    mcqAnswers: Record<string, number>,
    subjectiveAnswers: Record<string, string>
  ): PostClassQuizAttempt {
    const res = engine.savePostClassQuizDraft(this.db, quizId, learnerId, mcqAnswers, subjectiveAnswers);
    this.saveDatabase();
    return res;
  }

  public submitPostClassQuizAttempt(
    quizId: string,
    learnerId: string,
    mcqAnswers: Record<string, number>,
    subjectiveAnswers: Record<string, string>
  ): PostClassQuizAttempt {
    const res = engine.submitPostClassQuizAttempt(this.db, this.notifyBound, quizId, learnerId, mcqAnswers, subjectiveAnswers);
    this.saveDatabase();
    return res;
  }

  public evaluatePostClassQuizSubjective(
    quizId: string,
    learnerId: string,
    teacherId: string,
    subjectiveScores: Record<string, number>,
    subjectiveFeedback: Record<string, string>,
    teacherEvaluationNote: string
  ): PostClassQuizAttempt {
    const res = engine.evaluatePostClassQuizSubjective(
      this.db,
      this.notifyBound,
      quizId,
      learnerId,
      teacherId,
      subjectiveScores,
      subjectiveFeedback,
      teacherEvaluationNote
    );
    this.saveDatabase();
    return res;
  }

  public getDatabase(): SkillSyncDatabase {
    return this.db;
  }
}

export const storageService = new StorageService();
export default storageService;
