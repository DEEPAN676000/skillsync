import React, { useState, useEffect, useMemo } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Home,
  BookOpen,
  Calendar,
  CreditCard,
  Compass,
  Users,
  Award,
  Bell,
  User as UserIcon,
  CheckCircle2,
  Video,
  Clock,
  Receipt,
  Star,
  Edit2,
  Trash2,
  Plus,
  X,
  ArrowLeftRight,
  GraduationCap,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext.js';
import { useNotifications } from '../context/NotificationContext.js';
import { useToast } from '../context/ToastContext.js';
import storageService from '../services/storageService.js';
import { LearnerModulesPanel } from '../components/scheduling/LearnerModulesPanel.js';
import {
  DemoSessionBooking,
  MonthlySubscription,
  SubscriptionPaymentRecord,
  TeacherDirectoryItem,
  TeacherReviewRecord,
  ReelItem,
  SkillExchangeRequest,
} from '../types/index.js';
import {
  daysUntil,
  formatCurrencyINR,
  formatDateIST,
  isValidFullName,
  isValidIndianPhone,
  maskAadhaarRef,
} from '../utils/formatters.js';
import { Card } from '../components/common/Card.js';
import { Button } from '../components/common/Button.js';
import { StatusPill } from '../components/common/StatusPill.js';
import { Tabs } from '../components/common/Tabs.js';
import { EmptyState } from '../components/common/EmptyState.js';
import { Modal } from '../components/common/Modal.js';
import { FormField } from '../components/common/FormField.js';
import { FileUpload, UploadedFileMeta } from '../components/common/FileUpload.js';

type LearnerSection =
  | 'home'
  | 'classes'
  | 'groups'
  | 'waitlist'
  | 'progress'
  | 'quizzes'
  | 'billing'
  | 'reviews'
  | 'profile';

export const LearnerDashboard: React.FC = () => {
  const { user, refreshUser, switchRole } = useAuth();
  const { unreadCount } = useNotifications();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const [section, setSection] = useState<LearnerSection>('home');
  const [classesSubTab, setClassesSubTab] = useState<'active' | 'bookings'>('active');
  const [showHomeExplore, setShowHomeExplore] = useState(false);
  const [bookingTab, setBookingTab] = useState<'upcoming' | 'demo' | 'previous'>('upcoming');
  const [joinAnytimeShortcut, setJoinAnytimeShortcut] = useState(true);

  const [demos, setDemos] = useState<DemoSessionBooking[]>([]);
  const [subs, setSubs] = useState<MonthlySubscription[]>([]);
  const [payments, setPayments] = useState<SubscriptionPaymentRecord[]>([]);
  const [allTeachers, setAllTeachers] = useState<TeacherDirectoryItem[]>([]);
  const [recentReels, setRecentReels] = useState<ReelItem[]>([]);
  const [myReviews, setMyReviews] = useState<TeacherReviewRecord[]>([]);
  const [skillExchanges, setSkillExchanges] = useState<SkillExchangeRequest[]>([]);

  // Session Log modal
  const [logTargetSub, setLogTargetSub] = useState<MonthlySubscription | null>(null);
  const [logTopic, setLogTopic] = useState('');
  const [logNote, setLogNote] = useState('');

  // Modals
  const [pendingDecisionDemo, setPendingDecisionDemo] = useState<DemoSessionBooking | null>(null);
  const [notInterestedDemo, setNotInterestedDemo] = useState<DemoSessionBooking | null>(null);
  const [notInterestedReason, setNotInterestedReason] = useState('');
  const [activeJoinDemo, setActiveJoinDemo] = useState<DemoSessionBooking | null>(null);
  const [cancelSubTarget, setCancelSubTarget] = useState<MonthlySubscription | null>(null);
  const [cancelSubReason, setCancelSubReason] = useState('');
  const [receiptModalPay, setReceiptModalPay] = useState<SubscriptionPaymentRecord | null>(null);

  // Payment history filters
  const [payStatusFilter, setPayStatusFilter] = useState('ALL');
  const [payMonthFilter, setPayMonthFilter] = useState('ALL');

  // Profile Edit State
  const [editingProfile, setEditingProfile] = useState(false);
  const [editName, setEditName] = useState('');
  const [editPhone, setEditPhone] = useState('');
  const [editLocation, setEditLocation] = useState('');
  const [editGoals, setEditGoals] = useState('');
  const editMode = 'Online' as const;
  const [editBudget, setEditBudget] = useState(2000);
  const [editInterests, setEditInterests] = useState<string[]>([]);
  const [newInterest, setNewInterest] = useState('');

  // KYC Modal for unverified learner
  const [showKycModal, setShowKycModal] = useState(false);
  const [aadhaarInput, setAadhaarInput] = useState('');
  const [kycIdDoc, setKycIdDoc] = useState<UploadedFileMeta | null>(null);
  const [kycSelfie, setKycSelfie] = useState<UploadedFileMeta | null>(null);

  // Mock Bank Connection for Monthly Autopay (Demo Only)
  const [showLearnerBankModal, setShowLearnerBankModal] = useState(false);
  const [learnerBankName, setLearnerBankName] = useState('HDFC Bank');
  const [learnerBankAccount, setLearnerBankAccount] = useState('');
  const [learnerBankIfsc, setLearnerBankIfsc] = useState('');
  const [linkedDemoBank, setLinkedDemoBank] = useState<{ bank: string; masked: string } | null>(null);

  const loadData = () => {
    if (!user) return;
    const d = storageService.getDemosForLearner(user.id);
    setDemos(d);
    setSubs(storageService.getSubscriptionsForLearner(user.id));
    setPayments(storageService.getPaymentsForLearner(user.id));
    setAllTeachers(storageService.getAllTeachers());
    setRecentReels(storageService.getReels().slice(0, 3));
    setMyReviews(storageService.getReviewsByLearner(user.id));
    setSkillExchanges(storageService.getSkillExchangesForUser(user.id));

    // Check unanswered completed demo modal at login/load
    const unanswered = d.find((item) => item.status === 'Completed' && item.learnerDecision === 'pending');
    if (unanswered && !sessionStorage.getItem(`dismissed_demo_${unanswered.id}`)) {
      setPendingDecisionDemo(unanswered);
    }
  };

  useEffect(() => {
    loadData();
    const onUpdate = () => loadData();
    window.addEventListener('skillsync-storage-update', onUpdate);
    return () => window.removeEventListener('skillsync-storage-update', onUpdate);
  }, [user?.id]);

  useEffect(() => {
    if (user) {
      setEditName(user.fullName);
      setEditPhone(user.phone);
      setEditLocation(user.location);
      setEditGoals(user.learnerProfile?.goals || '');
      setEditBudget(user.learnerProfile?.budgetPerMonth || 2000);
      setEditInterests(user.learnerProfile?.interests || []);
    }
  }, [user]);

  const upcomingDemos = useMemo(
    () => demos.filter((d) => ['Requested', 'Accepted', 'Rescheduled'].includes(d.status)),
    [demos]
  );
  const previousDemos = useMemo(
    () => demos.filter((d) => ['Completed', 'Rejected', 'Cancelled'].includes(d.status)),
    [demos]
  );
  const pendingDecisions = useMemo(
    () => demos.filter((d) => d.status === 'Completed' && d.learnerDecision === 'pending'),
    [demos]
  );
  const activeSubs = useMemo(() => subs.filter((s) => s.status === 'Active'), [subs]);
  const completedClassesCount = useMemo(
    () =>
      demos.filter((d) => d.status === 'Completed').length +
      subs.reduce((acc, s) => acc + (s.classesAttended || 0), 0),
    [demos, subs]
  );
  const exchangeMatches = useMemo(() => {
    if (!user) return [];
    return storageService.getSkillExchangeMatches(user.id).slice(0, 3);
  }, [user, allTeachers]);

  const recommendedTeachers = useMemo(() => {
    if (!user?.learnerProfile) {
      return allTeachers.slice(0, 3).map((t) => ({
        teacher: t,
        score: 0,
        why: 'Popular teacher',
      }));
    }
    const interests = user.learnerProfile.interests.map((i) => i.toLowerCase());
    const budget = user.learnerProfile.budgetPerMonth || 3000;

    return allTeachers
      .filter((t) => t.userId !== user.id)
      .map((t) => {
        const matchedSkill = t.skills.find((s) => interests.includes(s.toLowerCase()));
        const budgetOk = t.monthlyFee <= budget;
        let score = 0;
        const reasons: string[] = [];
        if (matchedSkill) {
          score += 50;
          reasons.push(`Matches ${matchedSkill}`);
        }
        if (budgetOk) {
          score += 15;
          if (reasons.length === 0) reasons.push('Fits your budget');
        }
        if (t.verificationStatus === 'Verified') score += 10;
        return {
          teacher: t,
          score,
          why: reasons[0] || 'Online 1-on-1 teacher',
        };
      })
      .sort((a, b) => b.score - a.score)
      .slice(0, 3);
  }, [allTeachers, user]);

  const filteredPayments = useMemo(() => {
    return payments.filter((p) => {
      if (payStatusFilter !== 'ALL' && p.status !== payStatusFilter) return false;
      if (payMonthFilter !== 'ALL') {
        const d = new Date(p.date);
        const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
        if (key !== payMonthFilter) return false;
      }
      return true;
    });
  }, [payments, payStatusFilter, payMonthFilter]);

  if (!user) return null;

  const handleContinueDecision = (demo: DemoSessionBooking) => {
    storageService.submitPostDemoDecision(demo.id, 'Continue Learning');
    setPendingDecisionDemo(null);
    navigate(`/subscribe/${demo.teacherId}?skill=${encodeURIComponent(demo.skill)}`);
  };

  const handleConfirmNotInterested = () => {
    if (!notInterestedDemo) return;
    storageService.submitPostDemoDecision(notInterestedDemo.id, 'Not Interested', notInterestedReason);
    setNotInterestedDemo(null);
    setPendingDecisionDemo(null);
    setNotInterestedReason('');
    showToast('Demo closed. No charges.', 'info');
    loadData();
  };

  const handleSaveProfile = (e: React.FormEvent) => {
    e.preventDefault();
    if (!isValidFullName(editName)) {
      showToast('Enter a valid full name', 'error');
      return;
    }
    if (!isValidIndianPhone(editPhone)) {
      showToast('Enter a valid 10-digit phone', 'error');
      return;
    }
    try {
      storageService.updateSharedPersonalInfo(user.id, {
        fullName: editName,
        phone: editPhone,
        location: editLocation,
      });
      storageService.updateLearnerProfile(user.id, {
        goals: editGoals,
        mode: editMode,
        budgetPerMonth: editBudget,
        interests: editInterests,
      });
      refreshUser();
      setEditingProfile(false);
      showToast('Profile saved!', 'success');
    } catch (err: any) {
      showToast(err.message, 'error');
    }
  };

  const handleCompleteKyc = () => {
    const clean = aadhaarInput.replace(/\D/g, '');
    if (clean.length !== 12 || !kycIdDoc || !kycSelfie) return;
    try {
      const ref = maskAadhaarRef(clean);
      setAadhaarInput('');
      storageService.updateKycStatus(user.id, 'Under Review', ref);
      refreshUser();
      setShowKycModal(false);
      showToast('Verification started', 'info');
      setTimeout(() => {
        storageService.updateKycStatus(user.id, 'Verified', ref);
        refreshUser();
        showToast('Identity verified!', 'success');
      }, 2500);
    } catch (err: any) {
      showToast(err.message, 'error');
    }
  };

  const handleBecomeOrSwitchTeacher = () => {
    if (user.teacherProfile) {
      switchRole('teacher');
      showToast('Switched to Teacher view', 'success');
      navigate('/dashboard/teacher');
    } else {
      navigate('/register/teacher');
    }
  };

  const navItems: Array<{
    id: string;
    label: string;
    icon: React.ReactNode;
    route?: string;
    onClick?: () => void;
  }> = [
    { id: 'home', label: 'Overview', icon: <Home className="w-4 h-4" /> },
    { id: 'classes', label: 'My Classes', icon: <Calendar className="w-4 h-4" /> },
    { id: 'groups', label: 'Group Cohorts', icon: <Users className="w-4 h-4" /> },
    { id: 'waitlist', label: 'Smart Waitlist', icon: <Clock className="w-4 h-4" /> },
    { id: 'progress', label: 'My Progress & Feedback', icon: <BookOpen className="w-4 h-4" /> },
    { id: 'quizzes', label: 'Post-Class Quizzes', icon: <Award className="w-4 h-4" /> },
    { id: 'billing', label: 'Billing & Plans', icon: <CreditCard className="w-4 h-4" /> },
    { id: 'reviews', label: 'My Reviews', icon: <Star className="w-4 h-4" /> },
    { id: 'profile', label: 'Profile', icon: <UserIcon className="w-4 h-4" /> },
    {
      id: 'become_teacher',
      label: user.teacherProfile ? 'Switch to Teacher' : 'Become a Teacher',
      icon: user.teacherProfile ? <ArrowLeftRight className="w-4 h-4" /> : <GraduationCap className="w-4 h-4" />,
      onClick: handleBecomeOrSwitchTeacher,
    },
  ];

  const isJoinWindowReady = (demo: DemoSessionBooking) => {
    if (joinAnytimeShortcut) return true;
    const demoTime = new Date(demo.scheduledDate).getTime();
    return Date.now() >= demoTime - 10 * 60 * 1000;
  };

  return (
    <div className="min-h-screen bg-[#FFFFFF] pb-20 md:pb-12">
      {/* Top Cyber Brutalism Learner Header */}
      <div className="bg-[#F7F7F7] border-b border-[#111111] py-6 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <div className="p-0.5 bg-[#FFFFFF] border border-[#111111] rounded-none">
              <img
                src={user.avatar}
                alt={user.fullName}
                className="w-14 h-14 rounded-none object-cover grayscale"
              />
            </div>
            <div>
              <span className="inline-block px-2.5 py-0.5 bg-[#D7FF38] text-[#111111] border border-[#111111] rounded-none font-mono text-[11px] font-bold uppercase tracking-widest mb-1.5">
                /LEARNER_CONSOLE
              </span>
              <h1 className="font-anton text-3xl sm:text-4xl uppercase text-[#111111] tracking-tight leading-none">
                WELCOME BACK, {user.fullName.split(' ')[0]}
              </h1>
            </div>
          </div>
          <Button variant="learner" size="sm" onClick={() => setSection('classes')} icon={<Calendar className="w-4 h-4" />}>
            My Schedule
          </Button>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-6 grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Desktop Side Menu */}
        <aside className="hidden lg:block lg:col-span-3 space-y-2" aria-label="Learner Menu">
          <Card accent="learner" padding="sm" className="space-y-1">
            {navItems.map((item) => {
              const active = section === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => {
                    if (item.onClick) {
                      item.onClick();
                    } else if (item.route) {
                      navigate(item.route);
                    } else {
                      setSection(item.id as LearnerSection);
                    }
                  }}
                  className={`w-full flex items-center justify-between px-3.5 py-2.5 min-h-[44px] rounded-none font-mono text-xs font-bold uppercase tracking-wider transition text-left ${
                    active
                      ? 'bg-[#111111] text-[#D7FF38] border border-[#111111]'
                      : 'text-[#111111] border border-transparent hover:bg-[#F7F7F7] hover:border-[#E5E5E5]'
                  }`}
                >
                  <span className="flex items-center gap-2.5">
                    {item.icon}
                    <span>{item.label}</span>
                  </span>
                </button>
              );
            })}
          </Card>
        </aside>

        {/* Main Panel */}
        <div className="lg:col-span-9 space-y-6">
          {/* Mobile Horizontal Section Switcher */}
          <div className="flex lg:hidden gap-2 overflow-x-auto pb-2">
            {navItems
              .filter((i) => !i.route && !i.onClick)
              .map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setSection(item.id as LearnerSection)}
                  className={`px-3.5 py-2 min-h-[44px] rounded-none border font-mono text-xs font-bold uppercase shrink-0 ${
                    section === item.id
                      ? 'bg-[#111111] text-[#D7FF38] border-[#111111]'
                      : 'bg-[#FFFFFF] text-[#111111] border-[#E5E5E5]'
                  }`}
                >
                  {item.label}
                </button>
              ))}
          </div>

          {/* ======================== HOME ======================== */}
          {section === 'home' && (
            <div className="space-y-6">
              {/* Summary Cards */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                <Card accent="learner" padding="sm" className="space-y-1.5">
                  <span className="font-mono text-[11px] font-bold uppercase tracking-widest text-[#666666]">NEXT CLASS</span>
                  <p className="font-anton text-3xl sm:text-4xl text-[#111111]">{upcomingDemos.length}</p>
                  <span className="font-sans text-xs sm:text-sm text-[#555555] block truncate">
                    {upcomingDemos[0] ? `${upcomingDemos[0].skill}` : 'No upcoming demos'}
                  </span>
                </Card>

                <Card accent="mustard" padding="sm" className="space-y-1.5">
                  <span className="font-mono text-[11px] font-bold uppercase tracking-widest text-[#666666]">DEMO DECISIONS</span>
                  <p className="font-anton text-3xl sm:text-4xl text-[#111111]">{pendingDecisions.length}</p>
                  <span className="font-sans text-xs sm:text-sm text-[#555555]">Awaiting feedback</span>
                </Card>

                <Card accent="learner" padding="sm" className="space-y-1.5">
                  <span className="font-mono text-[11px] font-bold uppercase tracking-widest text-[#666666]">SUBSCRIPTIONS</span>
                  <p className="font-anton text-3xl sm:text-4xl text-[#111111]">{activeSubs.length}</p>
                  <span className="font-sans text-xs sm:text-sm text-[#555555]">
                    {completedClassesCount} classes completed
                  </span>
                </Card>

                <Card accent="default" padding="sm" className="space-y-1.5">
                  <span className="font-mono text-[11px] font-bold uppercase tracking-widest text-[#666666]">NOTIFICATIONS</span>
                  <p className="font-anton text-3xl sm:text-4xl text-[#111111]">{unreadCount}</p>
                  <Link to="/notifications" className="font-mono text-xs font-bold uppercase text-[#8655FF] hover:text-[#111111] underline">
                    View all →
                  </Link>
                </Card>
              </div>

              {/* Quick Expand Bar for Checklist, Recommended Teachers & Skill Swaps */}
              <Card accent="default" padding="sm">
                <button
                  type="button"
                  onClick={() => setShowHomeExplore((p) => !p)}
                  className="w-full flex flex-wrap items-center justify-between gap-2 text-left py-1"
                >
                  <div>
                    <span className="font-mono text-xs font-bold uppercase text-[#111111]">
                      EXPLORE TEACHERS ({recommendedTeachers.length}) • SKILL EXCHANGE ({exchangeMatches.length}) • SETUP CHECKLIST
                    </span>
                    <p className="font-sans text-xs text-[#666666]">
                      Expand to browse curated teachers, reciprocal skill swaps, or onboarding progress.
                    </p>
                  </div>
                  <span className="px-3 py-1 bg-[#111111] text-[#D7FF38] font-mono text-xs font-bold uppercase">
                    {showHomeExplore ? 'HIDE DETAILS −' : 'EXPLORE MORE +'}
                  </span>
                </button>
              </Card>

              {showHomeExplore && (
                <div className="space-y-6">
              {/* Welcome Checklist Card */}
              <Card accent="learner" className="space-y-3">
                <h2 className="font-anton uppercase text-xl text-[#111111]">WELCOME CHECKLIST</h2>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <button
                    type="button"
                    onClick={() => (user.kycStatus === 'Verified' ? setSection('profile') : setShowKycModal(true))}
                    className="p-3 bg-[#F7F7F7] border border-[#111111] rounded-none flex items-center gap-2.5 text-left hover:border-[#8655FF]"
                  >
                    <CheckCircle2
                      className={`w-5 h-5 shrink-0 ${
                        user.kycStatus === 'Verified' ? 'text-[#8655FF]' : 'text-[#888888]'
                      }`}
                    />
                    <div>
                      <p className="font-mono text-xs font-bold uppercase text-[#111111]">1. Verify identity</p>
                      <StatusPill status={user.kycStatus} className="mt-1" />
                    </div>
                  </button>

                  <Link
                    to="/teachers"
                    className="p-3 bg-[#F7F7F7] border border-[#111111] rounded-none flex items-center gap-2.5 hover:border-[#8655FF]"
                  >
                    <Compass className="w-5 h-5 text-[#8655FF] shrink-0" />
                    <div>
                      <p className="font-mono text-xs font-bold uppercase text-[#111111]">2. Find a teacher</p>
                      <span className="font-sans text-xs text-[#888888]">Browse {allTeachers.length} teachers</span>
                    </div>
                  </Link>

                  <button
                    type="button"
                    onClick={() => {
                      setSection('classes');
                      setClassesSubTab('bookings');
                    }}
                    className="p-3 bg-[#F7F7F7] border border-[#111111] rounded-none flex items-center gap-2.5 text-left hover:border-[#8655FF]"
                  >
                    <Calendar
                      className={`w-5 h-5 shrink-0 ${demos.length > 0 ? 'text-[#8655FF]' : 'text-[#888888]'}`}
                    />
                    <div>
                      <p className="font-mono text-xs font-bold uppercase text-[#111111]">3. Book a free demo</p>
                      <span className="font-sans text-xs text-[#888888]">{demos.length} booked</span>
                    </div>
                  </button>
                </div>
              </Card>

              {/* Recommended Teachers on Home */}
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <h2 className="font-anton text-2xl uppercase text-[#111111]">RECOMMENDED TEACHERS</h2>
                  <Link to="/teachers" className="font-mono text-xs font-bold uppercase text-[#8655FF] hover:text-[#111111] underline">
                    BROWSE ALL TEACHERS →
                  </Link>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  {recommendedTeachers.map(({ teacher, why }) => (
                    <Card key={teacher.id} accent="learner" padding="sm" className="flex flex-col justify-between space-y-3">
                      <div className="space-y-2">
                        <span className="inline-block px-2 py-0.5 bg-[#D7FF38] border border-[#111111] rounded-none font-mono text-[10px] font-bold uppercase text-[#111111]">
                          {why}
                        </span>
                        <div className="flex items-center gap-3">
                          <img
                            src={teacher.user.avatar}
                            alt={teacher.user.fullName}
                            className="w-12 h-12 rounded-none border border-[#111111] object-cover grayscale"
                          />
                          <div className="min-w-0">
                            <p className="font-sans font-bold text-sm text-[#111111] truncate">{teacher.user.fullName}</p>
                            <p className="font-mono text-[11px] text-[#888888] truncate">{teacher.skills.slice(0, 2).join(', ')}</p>
                          </div>
                        </div>
                      </div>
                      <div className="flex items-center justify-between pt-2 border-t border-[#E5E5E5]">
                        <span className="font-mono text-xs font-bold text-[#111111]">{formatCurrencyINR(teacher.monthlyFee)}/mo</span>
                        <Link to={`/teachers/${teacher.userId}`}>
                          <Button type="button" variant="learner" size="sm">
                            View Profile
                          </Button>
                        </Link>
                      </div>
                    </Card>
                  ))}
                </div>
              </div>

              {/* Reciprocal Skill Exchange Hub (Two-way Learning & Teaching) */}
              <Card accent="teacher" className="space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#E5E5E5] pb-3">
                  <div>
                    <h2 className="font-anton text-2xl uppercase text-[#111111] flex items-center gap-2">
                      <ArrowLeftRight className="w-5 h-5 text-[#8655FF]" />
                      RECIPROCAL SKILL EXCHANGE
                    </h2>
                    <p className="font-sans text-xs sm:text-sm text-[#555555]">
                      Teach a skill you know and learn a new skill in a two-way exchange using one SkillSync account.
                    </p>
                  </div>
                  {!user.teacherProfile && (
                    <Link to="/register/teacher">
                      <Button type="button" variant="teacher" size="sm">
                        Add Skill to Offer
                      </Button>
                    </Link>
                  )}
                </div>

                {skillExchanges.length > 0 && (
                  <div className="space-y-2">
                    <span className="font-mono text-[11px] font-bold uppercase text-[#666666] block">
                      YOUR ACTIVE SKILL SWAPS ({skillExchanges.length})
                    </span>
                    {skillExchanges.map((sx) => {
                      const isIncoming = sx.toUserId === user.id;
                      const peerName = isIncoming ? sx.fromUserName : sx.toUserName;
                      return (
                        <div key={sx.id} className="p-3.5 bg-[#F7F7F7] border border-[#111111] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                          <div className="space-y-1">
                            <div className="flex flex-wrap items-center gap-2">
                              <span className="font-mono text-xs font-bold uppercase text-[#111111]">
                                {sx.offeredSkill} ↔ {sx.requestedSkill} WITH {peerName}
                              </span>
                              <StatusPill status={sx.status} />
                            </div>
                            <p className="font-mono text-[11px] text-[#666666]">{sx.proposedSchedule} • Online</p>
                          </div>
                          {sx.status === 'Accepted' && (
                            <Button
                              type="button"
                              variant="learner"
                              size="sm"
                              onClick={() => {
                                storageService.updateSkillExchangeStatus(sx.id, 'Completed');
                                showToast('Skill swap session marked completed!', 'success');
                                loadData();
                              }}
                            >
                              Mark Swap Complete
                            </Button>
                          )}
                        </div>
                      );
                    })}
                  </div>
                )}

                {exchangeMatches.length > 0 && (
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                    {exchangeMatches.map((m) => (
                      <div key={m.teacher.id} className="p-3.5 bg-[#F7F7F7] border border-[#E5E5E5] space-y-2 flex flex-col justify-between">
                        <div className="space-y-1.5">
                          <span className={`inline-block px-2 py-0.5 border border-[#111111] font-mono text-[10px] font-bold uppercase ${m.isMutualMatch ? 'bg-[#D7FF38] text-[#111111]' : 'bg-[#FFFFFF] text-[#111111]'}`}>
                            {m.isMutualMatch ? 'MUTUAL SWAP MATCH' : 'SKILL EXCHANGE OPEN'}
                          </span>
                          <p className="font-sans text-sm font-bold text-[#111111]">{m.teacher.user.fullName}</p>
                          <p className="font-mono text-[11px] text-[#555555]">
                            Teaches: <strong>{m.theyTeach.slice(0, 2).join(', ')}</strong>
                          </p>
                          <p className="font-mono text-[11px] text-[#8655FF]">
                            Wants: {m.theyWant.slice(0, 2).join(', ') || 'Open'}
                          </p>
                        </div>
                        <Link to={`/teachers/${m.teacher.userId}`}>
                          <Button type="button" variant="secondary" size="sm" className="w-full">
                            {user.teacherProfile ? 'Propose Skill Swap' : 'View Profile'}
                          </Button>
                        </Link>
                      </div>
                    ))}
                  </div>
                )}
              </Card>
                </div>
              )}

              {/* Pending Post-Demo Decisions */}
              {pendingDecisions.length > 0 && (
                <Card accent="mustard" className="space-y-4">
                  <h2 className="font-anton text-xl uppercase text-[#111111]">POST-DEMO FEEDBACK NEEDED</h2>
                  {pendingDecisions.map((demo) => (
                    <div
                      key={demo.id}
                      className="p-4 bg-[#F7F7F7] border border-[#111111] rounded-none flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                    >
                      <div className="space-y-1">
                        <p className="font-sans text-sm font-bold text-[#111111]">
                          Would you like to continue learning with {demo.teacherName}?
                        </p>
                        <p className="font-mono text-xs text-[#888888]">
                          {demo.skill} Demo • {formatDateIST(demo.scheduledDate)} • Online
                        </p>
                      </div>
                      <div className="flex flex-wrap gap-2">
                        <Button
                          type="button"
                          variant="learner"
                          size="sm"
                          onClick={() => handleContinueDecision(demo)}
                        >
                          Continue Learning
                        </Button>
                        <Button
                          type="button"
                          variant="secondary"
                          size="sm"
                          onClick={() => setNotInterestedDemo(demo)}
                        >
                          Not Interested
                        </Button>
                      </div>
                    </div>
                  ))}
                </Card>
              )}
            </div>
          )}

          {/* ======================== MY CLASSES (SCHEDULE & DEMOS) ======================== */}
          {section === 'classes' && (
            <div className="space-y-6">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <h2 className="font-anton text-3xl uppercase text-[#111111]">MY SCHEDULE &amp; DEMOS</h2>
                <Tabs
                  roleTheme="learner"
                  activeTab={classesSubTab}
                  onChange={(t) => setClassesSubTab(t as any)}
                  tabs={[
                    { id: 'active', label: 'Flexible Schedule' },
                    { id: 'bookings', label: 'Demo Bookings', count: demos.length },
                  ]}
                />
              </div>

              {classesSubTab === 'active' && (
                <LearnerModulesPanel user={user} onRefresh={loadData} controlledView="bookings" />
              )}

              {classesSubTab === 'bookings' && (
                <div className="space-y-5">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <Tabs
                      roleTheme="learner"
                      activeTab={bookingTab}
                      onChange={(t) => setBookingTab(t as any)}
                      tabs={[
                        { id: 'upcoming', label: 'Upcoming', count: upcomingDemos.length },
                        { id: 'demo', label: 'All Demos', count: demos.length },
                        { id: 'previous', label: 'Previous', count: previousDemos.length },
                      ]}
                    />
                    <label className="inline-flex items-center gap-2 px-3 py-1.5 bg-[#D7FF38] border border-[#111111] rounded-none cursor-pointer">
                      <input
                        type="checkbox"
                        checked={joinAnytimeShortcut}
                        onChange={(e) => setJoinAnytimeShortcut(e.target.checked)}
                        className="w-4 h-4 accent-[#8655FF]"
                      />
                      <span className="font-mono text-[11px] font-bold uppercase text-[#111111]">
                        Allow joining demo anytime (demo mode)
                      </span>
                    </label>
                  </div>

              {(() => {
                const list =
                  bookingTab === 'upcoming'
                    ? upcomingDemos
                    : bookingTab === 'previous'
                    ? previousDemos
                    : demos;

                if (list.length === 0) {
                  return (
                    <EmptyState
                      title="No bookings in this tab"
                      description="Find a teacher and book a free demo class to try a session."
                      actionLabel="Find a teacher"
                      actionVariant="learner"
                      onAction={() => navigate('/teachers')}
                    />
                  );
                }

                return (
                  <div className="space-y-3">
                    {list.map((d) => (
                      <Card key={d.id} accent="learner" padding="sm" className="space-y-3">
                        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                          <div className="flex items-center gap-3">
                            <img
                              src={d.teacherAvatar}
                              alt={d.teacherName}
                              className="w-12 h-12 rounded-none border border-[#111111] object-cover grayscale"
                            />
                            <div>
                              <div className="flex flex-wrap items-center gap-2">
                                <span className="font-sans font-bold text-sm text-ink">
                                  {d.skill} Demo with {d.teacherName}
                                </span>
                                <StatusPill status={d.status} />
                              </div>
                              <p className="font-mono text-xs text-ink-muted">
                                {formatDateIST(d.scheduledDate)} • {d.timeSlot} • {d.mode}
                              </p>
                            </div>
                          </div>

                          <div className="flex flex-wrap gap-2">
                            {d.status === 'Accepted' && (
                              <Button
                                type="button"
                                variant="learner"
                                size="sm"
                                disabled={!isJoinWindowReady(d)}
                                onClick={() => setActiveJoinDemo(d)}
                                icon={<Video className="w-4 h-4" />}
                              >
                                Join Demo
                              </Button>
                            )}

                            {d.status === 'Rescheduled' && (
                              <>
                                <Button
                                  type="button"
                                  variant="learner"
                                  size="sm"
                                  onClick={() => {
                                    storageService.updateDemoBookingStatus(d.id, 'accept_reschedule');
                                    showToast('New time accepted', 'success');
                                    loadData();
                                  }}
                                >
                                  Accept New Time
                                </Button>
                                <Button
                                  type="button"
                                  variant="danger"
                                  size="sm"
                                  onClick={() => {
                                    storageService.updateDemoBookingStatus(d.id, 'decline_reschedule');
                                    showToast('Demo declined', 'info');
                                    loadData();
                                  }}
                                >
                                  Decline
                                </Button>
                              </>
                            )}

                            {['Requested', 'Accepted'].includes(d.status) && (
                              <Button
                                type="button"
                                variant="secondary"
                                size="sm"
                                onClick={() => {
                                  storageService.updateDemoBookingStatus(d.id, 'cancel');
                                  showToast('Demo cancelled', 'info');
                                  loadData();
                                }}
                              >
                                Cancel
                              </Button>
                            )}

                            {d.status === 'Completed' && d.learnerDecision === 'pending' && (
                              <>
                                <Button
                                  type="button"
                                  variant="learner"
                                  size="sm"
                                  onClick={() => handleContinueDecision(d)}
                                >
                                  Continue Learning
                                </Button>
                                <Button
                                  type="button"
                                  variant="secondary"
                                  size="sm"
                                  onClick={() => setNotInterestedDemo(d)}
                                >
                                  Not Interested
                                </Button>
                              </>
                            )}

                            {d.status === 'Completed' && (
                              <Link to={`/teachers/${d.teacherId}`}>
                                <Button type="button" variant="secondary" size="sm">
                                  Review
                                </Button>
                              </Link>
                            )}
                          </div>
                        </div>

                        {d.status === 'Rescheduled' && d.suggestedDate && (
                          <div className="p-2.5 bg-[#F7F7F7] border border-[#8655FF] rounded-none font-mono text-xs text-[#111111]">
                            TEACHER PROPOSED NEW TIME: {formatDateIST(d.suggestedDate)} • {d.suggestedTimeSlot}
                          </div>
                        )}
                        {d.status === 'Rejected' && d.rejectionReason && (
                          <div className="p-2.5 bg-[#F7F7F7] border border-[#111111] rounded-none font-mono text-xs text-[#111111]">
                            REASON: {d.rejectionReason}
                          </div>
                        )}
                      </Card>
                    ))}
                  </div>
                );
              })()}
                </div>
              )}
            </div>
          )}

          {/* ======================== GROUP COHORTS ======================== */}
          {section === 'groups' && (
            <div className="space-y-5">
              <h2 className="font-anton text-3xl uppercase text-[#111111]">SAME-LEVEL GROUP COHORTS</h2>
              <LearnerModulesPanel user={user} onRefresh={loadData} controlledView="groups" />
            </div>
          )}

          {/* ======================== SMART WAITING LIST ======================== */}
          {section === 'waitlist' && (
            <div className="space-y-5">
              <h2 className="font-anton text-3xl uppercase text-[#111111]">SMART WAITING LIST &amp; ALTERNATIVES</h2>
              <LearnerModulesPanel user={user} onRefresh={loadData} controlledView="waitlist" />
            </div>
          )}

          {/* ======================== MY PROGRESS & FEEDBACK ======================== */}
          {section === 'progress' && (
            <div className="space-y-6">
              <h2 className="font-anton text-3xl uppercase text-[#111111]">INDIVIDUAL PROGRESS &amp; FEEDBACK</h2>
              <LearnerModulesPanel user={user} onRefresh={loadData} controlledView="progress" />

              {subs.length > 0 && (
                <div className="space-y-4">
                  <h3 className="font-anton text-xl uppercase text-[#111111]">MONTHLY PLAN SESSION MILESTONES</h3>
                  {subs.map((sub) => {
                    const pct = Math.min(100, Math.round((sub.classesAttended / sub.totalClassesGoal) * 100));
                    const isCompleted = sub.classesAttended >= sub.totalClassesGoal;
                    return (
                      <Card key={sub.id} accent="learner" className="space-y-3">
                        <div className="flex flex-wrap items-center justify-between gap-3">
                          <div className="flex items-center gap-3">
                            <img
                              src={sub.teacherAvatar}
                              alt={sub.teacherName}
                              className="w-12 h-12 rounded-none border border-[#111111] object-cover grayscale"
                            />
                            <div>
                              <h3 className="font-sans font-bold text-base text-[#111111]">{sub.courseTitle}</h3>
                              <p className="font-mono text-xs text-[#888888]">TEACHER: {sub.teacherName} • ONLINE</p>
                            </div>
                          </div>
                          <StatusPill status={isCompleted ? 'Completed' : sub.status} />
                        </div>
                        <div className="space-y-1.5">
                          <div className="flex justify-between font-mono text-xs font-bold uppercase text-[#111111]">
                            <span>Learning Progress</span>
                            <span>
                              {sub.classesAttended} OF {sub.totalClassesGoal} CLASSES ({pct}%)
                            </span>
                          </div>
                          <div className="w-full h-3 bg-[#F7F7F7] border border-[#111111] rounded-none overflow-hidden">
                            <div className="h-full bg-[#8655FF]" style={{ width: `${pct}%` }} />
                          </div>
                          {sub.progressNote && (
                            <p className="font-sans text-xs text-[#111111] bg-[#F7F7F7] p-2.5 rounded-none border border-[#E5E5E5] mt-2">
                              <strong>Teacher note:</strong> {sub.progressNote}
                            </p>
                          )}
                          {sub.sessionLogs && sub.sessionLogs.length > 0 && (
                            <div className="pt-2 space-y-1">
                              {sub.sessionLogs.slice(0, 3).map((sl) => (
                                <div key={sl.id} className="p-2 bg-[#F7F7F7] border border-[#E5E5E5] font-mono text-[11px] flex flex-wrap items-center justify-between gap-2">
                                  <span className="font-bold text-[#111111]">{sl.topic}</span>
                                  <span className="text-[#666666]">{formatDateIST(sl.date)} • {sl.durationMinutes}m</span>
                                </div>
                              ))}
                            </div>
                          )}
                        </div>
                        <div className="flex flex-wrap justify-end gap-2">
                          {sub.classesAttended < sub.totalClassesGoal && sub.status === 'Active' && (
                            <Button
                              type="button"
                              variant="learner"
                              size="sm"
                              onClick={() => {
                                setLogTargetSub(sub);
                                setLogTopic('');
                                setLogNote('');
                              }}
                            >
                              Log Completed Class
                            </Button>
                          )}
                          <Link to={`/teachers/${sub.teacherId}`}>
                            <Button variant="secondary" size="sm">View Teacher &amp; Review</Button>
                          </Link>
                        </div>
                      </Card>
                    );
                  })}
                </div>
              )}
            </div>
          )}

          {/* ======================== POST-CLASS QUIZZES ======================== */}
          {section === 'quizzes' && (
            <div className="space-y-5">
              <h2 className="font-anton text-3xl uppercase text-[#111111]">POST-CLASS QUIZZES &amp; RESULTS</h2>
              <LearnerModulesPanel user={user} onRefresh={loadData} controlledView="quizzes" />
            </div>
          )}

          {/* ======================== PLANS & BILLING ======================== */}
          {section === 'billing' && (
            <div className="space-y-6">
              <h2 className="font-anton text-3xl uppercase text-[#111111]">MONTHLY PLANS &amp; BILLING</h2>
              <div className="space-y-6">
                  {/* Mock Bank Account Connection */}
                  <Card accent="mustard" className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    <div className="space-y-1">
                      <h3 className="font-anton text-xl uppercase text-[#111111]">
                        RECURRING PAYMENT ACCOUNT (DEMO)
                      </h3>
                      <p className="font-sans text-xs text-[#888888]">
                        {linkedDemoBank
                          ? `Connected: ${linkedDemoBank.bank} (${linkedDemoBank.masked}) • Simulated monthly autopay active.`
                          : 'Connect a sample bank account to simulate automatic monthly plan renewals. No real bank data is saved.'}
                      </p>
                    </div>
                    {linkedDemoBank ? (
                      <Button
                        type="button"
                        variant="secondary"
                        size="sm"
                        onClick={() => {
                          setLinkedDemoBank(null);
                          showToast('Demo bank disconnected', 'info');
                        }}
                      >
                        Disconnect
                      </Button>
                    ) : (
                      <Button
                        type="button"
                        variant="learner"
                        size="sm"
                        onClick={() => setShowLearnerBankModal(true)}
                      >
                        Connect Bank Account
                      </Button>
                    )}
                  </Card>

                  {subs.length === 0 ? (
                <EmptyState
                  title="No subscriptions yet"
                  description="Attend a free demo first, then start a monthly learning plan."
                  actionLabel="Find Teachers"
                  actionVariant="learner"
                  onAction={() => navigate('/teachers')}
                />
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {subs.map((sub) => (
                    <Card key={sub.id} accent="learner" className="space-y-3">
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <h3 className="font-sans font-bold text-base text-[#111111]">{sub.courseTitle}</h3>
                          <p className="font-mono text-xs text-[#888888]">{sub.teacherName}</p>
                        </div>
                        <StatusPill
                          status={
                            sub.status === 'Cancelled' && sub.accessUntilDate
                              ? `Cancelled – access until ${formatDateIST(sub.accessUntilDate)}`
                              : sub.status
                          }
                        />
                      </div>

                      <div className="font-mono text-xs space-y-1 text-[#111111] bg-[#F7F7F7] p-3 rounded-none border border-[#E5E5E5]">
                        <p>
                          <strong className="text-[#888888]">PRICE:</strong> {formatCurrencyINR(sub.monthlyPrice)} / month
                          {sub.advanceAmount ? ` (Advance: ₹${sub.advanceAmount}${sub.remainingBalance ? ` • Bal ₹${sub.remainingBalance}` : ''})` : ''}
                        </p>
                        <p>
                          <strong className="text-[#888888]">CLASSES INCLUDED:</strong> {sub.classesAttended}/{sub.totalClassesGoal} ({sub.packageDurationDays ?? 30} days)
                        </p>
                        <p>
                          <strong className="text-[#888888]">STARTED:</strong> {formatDateIST(sub.startDate)}
                        </p>
                        {sub.status === 'Active' && (
                          <p>
                            <strong className="text-[#888888]">NEXT PAYMENT:</strong> {formatDateIST(sub.nextPaymentDate)} (in{' '}
                            {daysUntil(sub.nextPaymentDate)} days)
                          </p>
                        )}
                        <p>
                          <strong className="text-[#888888]">METHOD:</strong> {sub.paymentMethodSummary}
                        </p>
                        {sub.cancellationPolicy && (
                          <p className="text-[11px] text-[#555555] pt-1 border-t border-[#E5E5E5]">{sub.cancellationPolicy}</p>
                        )}
                      </div>

                      <div className="flex flex-wrap gap-2">
                        {sub.status === 'Active' ? (
                          <Button
                            type="button"
                            variant="danger"
                            size="sm"
                            onClick={() => setCancelSubTarget(sub)}
                          >
                            Cancel Subscription
                          </Button>
                        ) : (
                          <Button
                            type="button"
                            variant="learner"
                            size="sm"
                            onClick={() => {
                              storageService.resubscribe(sub.id);
                              showToast('Subscription renewed!', 'success');
                              loadData();
                            }}
                          >
                            Resubscribe
                          </Button>
                        )}
                      </div>
                    </Card>
                  ))}
                </div>
              )}

              {/* Payment History */}
              <div className="space-y-4 pt-2">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <h3 className="font-anton text-2xl uppercase text-[#111111]">PAYMENT HISTORY</h3>
                  <div className="flex flex-wrap gap-2">
                    <select
                      value={payStatusFilter}
                      onChange={(e) => setPayStatusFilter(e.target.value)}
                      aria-label="Filter payments by status"
                      className="px-3 py-1.5 bg-[#F7F7F7] border border-[#111111] rounded-none font-mono text-xs font-bold uppercase"
                    >
                      <option value="ALL">ALL STATUSES</option>
                      <option value="Paid">PAID</option>
                      <option value="Failed">FAILED</option>
                    </select>
                    <select
                      value={payMonthFilter}
                      onChange={(e) => setPayMonthFilter(e.target.value)}
                      aria-label="Filter payments by month"
                      className="px-3 py-1.5 bg-[#F7F7F7] border border-[#111111] rounded-none font-mono text-xs font-bold uppercase"
                    >
                      <option value="ALL">ALL MONTHS</option>
                      {Array.from(
                        new Set(
                          payments.map((p) => {
                            const d = new Date(p.date);
                            return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
                          })
                        )
                      ).map((m) => (
                        <option key={m} value={m}>
                          {m}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                {filteredPayments.length === 0 ? (
                  <p className="font-sans text-sm text-[#888888]">No matching payment records.</p>
                ) : (
                  <Card padding="none" className="overflow-hidden">
                    {/* Desktop Table */}
                    <div className="hidden md:block overflow-x-auto">
                      <table className="w-full text-left font-mono text-xs">
                        <thead className="bg-[#F7F7F7] border-b border-[#111111] uppercase">
                          <tr>
                            <th className="p-3.5">Date</th>
                            <th className="p-3.5">Teacher</th>
                            <th className="p-3.5">Course</th>
                            <th className="p-3.5">Amount</th>
                            <th className="p-3.5">Method</th>
                            <th className="p-3.5">Status</th>
                            <th className="p-3.5">Receipt</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-[#E5E5E5]">
                          {filteredPayments.map((p) => (
                            <tr key={p.id}>
                              <td className="p-3.5">{formatDateIST(p.date)}</td>
                              <td className="p-3.5 font-sans font-bold">{p.teacherName}</td>
                              <td className="p-3.5 font-sans">{p.courseTitle}</td>
                              <td className="p-3.5 font-bold">{formatCurrencyINR(p.amount)}</td>
                              <td className="p-3.5">{p.maskedMethod}</td>
                              <td className="p-3.5">
                                <StatusPill status={p.status} />
                              </td>
                              <td className="p-3.5">
                                <button
                                  type="button"
                                  onClick={() => setReceiptModalPay(p)}
                                  className="text-[#8655FF] font-bold uppercase underline hover:text-[#111111]"
                                >
                                  VIEW RECEIPT
                                </button>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>

                    {/* Mobile Stacked Cards */}
                    <div className="md:hidden divide-y divide-[#E5E5E5]">
                      {filteredPayments.map((p) => (
                        <div key={p.id} className="p-4 space-y-1.5">
                          <div className="flex justify-between items-center">
                            <span className="font-sans font-bold text-sm">{p.courseTitle}</span>
                            <StatusPill status={p.status} />
                          </div>
                          <p className="font-mono text-xs text-[#888888]">
                            {p.teacherName} • {formatDateIST(p.date)}
                          </p>
                          <div className="flex justify-between items-center pt-1">
                            <span className="font-mono text-sm font-bold">{formatCurrencyINR(p.amount)}</span>
                            <button
                              type="button"
                              onClick={() => setReceiptModalPay(p)}
                              className="font-mono text-xs font-bold uppercase text-[#8655FF] underline"
                            >
                              VIEW RECEIPT
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  </Card>
                )}
                </div>
              </div>
            </div>
          )}

          {/* ======================== MY REVIEWS ======================== */}
          {section === 'reviews' && (
            <div className="space-y-6">
              <h2 className="font-anton text-3xl uppercase text-[#111111]">MY REVIEWS</h2>

              <Card accent="learner" className="space-y-4">
                <h3 className="font-anton text-xl uppercase text-[#111111]">REVIEWS GIVEN</h3>
                {myReviews.length === 0 ? (
                  <EmptyState
                    title="No reviews written yet"
                    description="After attending a demo or class, visit your teacher's profile to leave a star rating and review."
                    actionLabel="Find Teachers"
                    actionVariant="learner"
                    onAction={() => navigate('/teachers')}
                  />
                ) : (
                  <div className="space-y-3">
                    {myReviews.map((r) => {
                      const t = storageService.getTeacherById(r.teacherId);
                      return (
                        <div key={r.id} className="p-4 bg-[#F7F7F7] border border-[#111111] rounded-none flex items-start justify-between gap-3">
                          <div className="space-y-1">
                            <div className="flex items-center gap-2">
                              <span className="font-sans font-bold text-sm text-[#111111]">{t?.user.fullName || 'Teacher'}</span>
                              <span className="inline-flex items-center gap-0.5 font-mono text-xs font-bold text-[#111111]">
                                <Star className="w-3.5 h-3.5 fill-[#8655FF] text-[#8655FF]" /> {r.overallRating}/5
                              </span>
                            </div>
                            {r.feedback && <p className="font-sans text-xs text-[#111111]">{r.feedback}</p>}
                          </div>
                          <div className="flex items-center gap-2 shrink-0">
                            <Link to={`/teachers/${r.teacherId}`}>
                              <Button type="button" variant="secondary" size="sm">
                                Edit Review
                              </Button>
                            </Link>
                            <button
                              type="button"
                              onClick={() => {
                                storageService.deleteReview(r.id, user.id);
                                showToast('Review deleted', 'info');
                                loadData();
                              }}
                              aria-label="Delete review"
                              className="p-2 text-[#111111] hover:bg-[#111111] hover:text-[#FFFFFF] border border-[#E5E5E5] rounded-none"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </Card>
            </div>
          )}

          {/* ======================== MY PROFILE ======================== */}
          {section === 'profile' && (
            <div className="space-y-6">
              <div className="flex items-center justify-between">
                <h2 className="font-anton text-3xl uppercase text-[#111111]">PROFILE</h2>
                {!editingProfile && (
                  <Button
                    type="button"
                    variant="secondary"
                    size="sm"
                    onClick={() => setEditingProfile(true)}
                    icon={<Edit2 className="w-4 h-4" />}
                  >
                    Edit Profile
                  </Button>
                )}
              </div>

              <Card accent="learner" className="space-y-5">
                {/* Shared Identity & KYC */}
                <div className="flex flex-wrap items-center justify-between gap-3 p-4 bg-[#F7F7F7] border border-[#111111] rounded-none">
                  <div className="space-y-1">
                    <span className="font-mono text-xs font-bold uppercase text-[#111111]">KYC VERIFICATION</span>
                    <div className="flex items-center gap-2">
                      <StatusPill status={user.kycStatus} size="md" />
                      {user.maskedIdRef && (
                        <span className="font-mono text-xs text-[#888888]">{user.maskedIdRef}</span>
                      )}
                    </div>
                  </div>
                  {user.kycStatus === 'Not Started' && (
                    <Button type="button" variant="learner" size="sm" onClick={() => setShowKycModal(true)}>
                      Verify now
                    </Button>
                  )}
                </div>

                {editingProfile ? (
                  <form onSubmit={handleSaveProfile} className="space-y-4">
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <FormField label="Full Name" htmlFor="ep-name" required>
                        <input
                          id="ep-name"
                          type="text"
                          value={editName}
                          onChange={(e) => setEditName(e.target.value)}
                          className="w-full px-3 py-2 min-h-[44px] bg-[#F7F7F7] border border-[#111111] rounded-none font-sans text-sm outline-none"
                        />
                      </FormField>
                      <FormField label="Phone" htmlFor="ep-phone" required>
                        <input
                          id="ep-phone"
                          type="tel"
                          value={editPhone}
                          onChange={(e) => setEditPhone(e.target.value)}
                          className="w-full px-3 py-2 min-h-[44px] bg-[#F7F7F7] border border-[#111111] rounded-none font-sans text-sm outline-none"
                        />
                      </FormField>
                      <FormField label="Location" htmlFor="ep-loc">
                        <input
                          id="ep-loc"
                          type="text"
                          value={editLocation}
                          onChange={(e) => setEditLocation(e.target.value)}
                          className="w-full px-3 py-2 min-h-[44px] bg-[#F7F7F7] border border-[#111111] rounded-none font-sans text-sm outline-none"
                        />
                      </FormField>
                <FormField label="Preferred Mode">
                  <div className="w-full px-3 py-2.5 min-h-[44px] bg-[#D7FF38] border border-[#111111] rounded-none font-mono text-xs font-bold uppercase text-[#111111] flex items-center justify-between">
                    <span className="inline-flex items-center gap-2">
                      <Video className="w-4 h-4 text-[#111111]" />
                      <span>Online</span>
                    </span>
                    <CheckCircle2 className="w-4 h-4 text-[#111111]" />
                  </div>
                </FormField>
                    </div>

                    <FormField label={`Monthly Budget: ${formatCurrencyINR(editBudget)}`} htmlFor="ep-bud">
                      <input
                        id="ep-bud"
                        type="range"
                        min={500}
                        max={10000}
                        step={250}
                        value={editBudget}
                        onChange={(e) => setEditBudget(Number(e.target.value))}
                        className="w-full accent-[#8655FF]"
                      />
                    </FormField>

                    <div className="space-y-2">
                      <span className="font-mono text-xs font-bold uppercase text-[#111111] block">Interests</span>
                      <div className="flex flex-wrap gap-1.5">
                        {editInterests.map((i) => (
                          <span
                            key={i}
                            className="inline-flex items-center gap-1 px-2.5 py-1 bg-[#D7FF38] border border-[#111111] rounded-none font-mono text-xs font-bold uppercase"
                          >
                            {i}
                            <button
                              type="button"
                              onClick={() => setEditInterests(editInterests.filter((x) => x !== i))}
                              aria-label={`Remove ${i}`}
                            >
                              <X className="w-3 h-3" />
                            </button>
                          </span>
                        ))}
                      </div>
                      <div className="flex gap-2">
                        <input
                          type="text"
                          value={newInterest}
                          onChange={(e) => setNewInterest(e.target.value)}
                          placeholder="Add interest"
                          className="flex-1 px-3 py-2 bg-[#F7F7F7] border border-[#111111] rounded-none text-sm outline-none"
                        />
                        <Button
                          type="button"
                          variant="secondary"
                          size="sm"
                          onClick={() => {
                            if (newInterest.trim() && !editInterests.includes(newInterest.trim())) {
                              setEditInterests([...editInterests, newInterest.trim()]);
                              setNewInterest('');
                            }
                          }}
                          icon={<Plus className="w-4 h-4" />}
                        >
                          Add
                        </Button>
                      </div>
                    </div>

                    <FormField label="Learning Goals" htmlFor="ep-goals">
                      <textarea
                        id="ep-goals"
                        rows={2}
                        value={editGoals}
                        onChange={(e) => setEditGoals(e.target.value)}
                        className="w-full px-3 py-2 bg-[#F7F7F7] border border-[#111111] rounded-none font-sans text-sm outline-none"
                      />
                    </FormField>

                    <div className="flex gap-2">
                      <Button type="button" variant="secondary" size="sm" onClick={() => setEditingProfile(false)}>
                        Cancel
                      </Button>
                      <Button type="submit" variant="learner" size="sm">
                        Save Changes
                      </Button>
                    </div>
                  </form>
                ) : (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 font-sans text-sm">
                    <p><strong>Name:</strong> {user.fullName}</p>
                    <p><strong>Email:</strong> {user.email}</p>
                    <p><strong>Phone:</strong> {user.phone}</p>
                    <p><strong>Location:</strong> {user.location}</p>
                    <p><strong>Mode:</strong> Online</p>
                    <p><strong>Budget:</strong> {formatCurrencyINR(user.learnerProfile?.budgetPerMonth || 2000)}/mo</p>
                    <p className="sm:col-span-2">
                      <strong>Interests:</strong> {user.learnerProfile?.interests?.join(', ') || 'None set'}
                    </p>
                    <p className="sm:col-span-2">
                      <strong>Goals:</strong> {user.learnerProfile?.goals || 'Not added yet'}
                    </p>
                  </div>
                )}
              </Card>
            </div>
          )}
        </div>
      </div>

      {/* Unanswered Post-Demo Modal */}
      <Modal
        isOpen={Boolean(pendingDecisionDemo) && !notInterestedDemo}
        onClose={() => {
          if (pendingDecisionDemo) {
            sessionStorage.setItem(`dismissed_demo_${pendingDecisionDemo.id}`, '1');
          }
          setPendingDecisionDemo(null);
        }}
        title="How Was Your Free Demo?"
        maxWidth="md"
      >
        {pendingDecisionDemo && (
          <div className="space-y-4">
            <p className="font-sans text-sm text-ink">
              Would you like to continue learning <strong>{pendingDecisionDemo.skill}</strong> with{' '}
              <strong>{pendingDecisionDemo.teacherName}</strong>?
            </p>
            <div className="flex flex-wrap gap-3 justify-end">
              <Button
                type="button"
                variant="secondary"
                onClick={() => setNotInterestedDemo(pendingDecisionDemo)}
              >
                Not Interested
              </Button>
              <Button
                type="button"
                variant="learner"
                onClick={() => handleContinueDecision(pendingDecisionDemo)}
              >
                Continue Learning
              </Button>
            </div>
          </div>
        )}
      </Modal>

      {/* Not Interested Reason Modal */}
      <Modal
        isOpen={Boolean(notInterestedDemo)}
        onClose={() => setNotInterestedDemo(null)}
        title="Close Demo Request"
        maxWidth="sm"
      >
        <div className="space-y-4">
          <p className="font-sans text-sm text-ink">
            No payment will be requested. Optionally share a short reason:
          </p>
          <textarea
            rows={2}
            value={notInterestedReason}
            onChange={(e) => setNotInterestedReason(e.target.value)}
            placeholder="Optional feedback..."
            className="w-full p-3 bg-[#F7F7F7] border border-[#111111] rounded-none font-sans text-sm outline-none"
          />
          <div className="flex justify-end gap-2">
            <Button type="button" variant="secondary" size="sm" onClick={() => setNotInterestedDemo(null)}>
              Back
            </Button>
            <Button type="button" variant="primary" size="sm" onClick={handleConfirmNotInterested}>
              Confirm
            </Button>
          </div>
        </div>
      </Modal>

      {/* Join Demo Simulated Meeting Modal */}
      <Modal
        isOpen={Boolean(activeJoinDemo)}
        onClose={() => setActiveJoinDemo(null)}
        title="Live Demo Classroom (Simulated)"
        maxWidth="md"
      >
        {activeJoinDemo && (
          <div className="space-y-4 text-center">
            <div className="p-6 bg-[#111111] text-[#FFFFFF] rounded-none space-y-2">
              <Video className="w-10 h-10 text-[#D7FF38] mx-auto animate-pulse" />
              <p className="font-anton text-2xl uppercase">{activeJoinDemo.skill} DEMO</p>
              <p className="font-mono text-xs text-[#E5E5E5]">With {activeJoinDemo.teacherName}</p>
              <p className="font-mono text-xs text-[#8655FF]">{activeJoinDemo.meetingLink}</p>
            </div>
            <p className="font-sans text-xs text-[#888888]">
              Demo video room is active. Once finished, click below to mark it completed and leave feedback.
            </p>
            <div className="flex justify-center gap-3">
              <Button type="button" variant="secondary" size="sm" onClick={() => setActiveJoinDemo(null)}>
                Leave Room
              </Button>
              <Button
                type="button"
                variant="learner"
                size="sm"
                onClick={() => {
                  storageService.updateDemoBookingStatus(activeJoinDemo.id, 'complete');
                  setActiveJoinDemo(null);
                  showToast('Demo marked completed!', 'success');
                  loadData();
                }}
              >
                Finish Demo
              </Button>
            </div>
          </div>
        )}
      </Modal>

      {/* Cancel Subscription Modal */}
      <Modal
        isOpen={Boolean(cancelSubTarget)}
        onClose={() => setCancelSubTarget(null)}
        title="Cancel Subscription?"
        maxWidth="sm"
      >
        {cancelSubTarget && (
          <div className="space-y-4">
            <p className="font-sans text-sm text-[#111111]">
              You will keep access until <strong>{formatDateIST(cancelSubTarget.nextPaymentDate)}</strong>. No future charges will apply.
            </p>
            <textarea
              rows={2}
              value={cancelSubReason}
              onChange={(e) => setCancelSubReason(e.target.value)}
              placeholder="Optional reason for cancelling..."
              className="w-full p-3 bg-[#F7F7F7] border border-[#111111] rounded-none font-sans text-sm outline-none"
            />
            <div className="flex justify-end gap-2">
              <Button type="button" variant="secondary" size="sm" onClick={() => setCancelSubTarget(null)}>
                Keep Plan
              </Button>
              <Button
                type="button"
                variant="danger"
                size="sm"
                onClick={() => {
                  storageService.cancelSubscription(cancelSubTarget.id, cancelSubReason);
                  setCancelSubTarget(null);
                  setCancelSubReason('');
                  showToast('Subscription cancelled', 'info');
                  loadData();
                }}
              >
                Confirm Cancel
              </Button>
            </div>
          </div>
        )}
      </Modal>

      {/* Receipt Modal */}
      <Modal
        isOpen={Boolean(receiptModalPay)}
        onClose={() => setReceiptModalPay(null)}
        title="Payment Receipt (Demo)"
        maxWidth="sm"
      >
        {receiptModalPay && (
          <div className="space-y-3 font-mono text-xs text-[#111111]">
            <div className="flex items-center gap-2 text-sm font-bold pb-2 border-b border-[#E5E5E5]">
              <Receipt className="w-4 h-4 text-[#8655FF]" />
              <span>{receiptModalPay.transactionId}</span>
            </div>
            <p>Date: {formatDateIST(receiptModalPay.date)}</p>
            <p>Teacher: {receiptModalPay.teacherName}</p>
            <p>Course: {receiptModalPay.courseTitle}</p>
            <p>Method: {receiptModalPay.methodType} ({receiptModalPay.maskedMethod})</p>
            <p className="text-sm font-bold pt-2 border-t border-[#E5E5E5]">
              Amount: {formatCurrencyINR(receiptModalPay.amount)} ({receiptModalPay.status})
            </p>
          </div>
        )}
      </Modal>

      {/* Quick KYC Modal */}
      <Modal isOpen={showKycModal} onClose={() => setShowKycModal(false)} title="Verify Identity (Demo)" maxWidth="md">
        <div className="space-y-4">
          <p className="font-sans text-xs text-[#888888]">
            Demo only. Your real Aadhaar details are not used or saved.
          </p>
          <FormField label="12-Digit Aadhaar (Mock)" htmlFor="mk-aad">
            <input
              id="mk-aad"
              type="text"
              value={aadhaarInput.replace(/\D/g, '').slice(0, 12).replace(/(\d{4})(?=\d)/g, '$1 ')}
              onChange={(e) => setAadhaarInput(e.target.value.replace(/\D/g, '').slice(0, 12))}
              placeholder="Enter any 12 digits"
              className="w-full px-3 py-2 bg-[#F7F7F7] border border-[#111111] rounded-none font-mono text-sm outline-none"
            />
          </FormField>
          <FileUpload
            label="Identity Document *"
            accept=".jpg,.jpeg,.png,.pdf"
            allowedMimePrefixes={['image/jpeg', 'image/png', 'application/pdf']}
            allowedExtensionsLabel="JPG, PNG or PDF"
            maxSizeMB={5}
            value={kycIdDoc}
            onChange={setKycIdDoc}
            compact
          />
          <FileUpload
            label="Selfie *"
            accept=".jpg,.jpeg,.png,.pdf"
            allowedMimePrefixes={['image/jpeg', 'image/png', 'application/pdf']}
            allowedExtensionsLabel="JPG, PNG or PDF"
            maxSizeMB={5}
            value={kycSelfie}
            onChange={setKycSelfie}
            compact
          />
          <div className="flex justify-end gap-2">
            <Button type="button" variant="secondary" size="sm" onClick={() => setShowKycModal(false)}>
              Cancel
            </Button>
            <Button
              type="button"
              variant="learner"
              size="sm"
              disabled={aadhaarInput.replace(/\D/g, '').length !== 12 || !kycIdDoc || !kycSelfie}
              onClick={handleCompleteKyc}
            >
              Verify Identity
            </Button>
          </div>
        </div>
      </Modal>

      {/* Mock Learner Bank Connection Modal */}
      <Modal
        isOpen={showLearnerBankModal}
        onClose={() => setShowLearnerBankModal(false)}
        title="Connect Bank Account (Demo)"
        maxWidth="sm"
      >
        <form
          onSubmit={(e) => {
            e.preventDefault();
            const digits = learnerBankAccount.replace(/\D/g, '');
            const last4 = digits.slice(-4) || '1234';
            setLinkedDemoBank({ bank: learnerBankName, masked: `XXXXXX${last4}` });
            setLearnerBankAccount('');
            setShowLearnerBankModal(false);
            showToast('Demo bank connected for monthly billing', 'success');
          }}
          className="space-y-4"
        >
          <p className="font-sans text-xs text-[#888888]">
            Demo only. Do not enter real banking credentials. Only sample masked digits are shown.
          </p>
          <FormField label="Select Bank" htmlFor="lb-bank">
            <select
              id="lb-bank"
              value={learnerBankName}
              onChange={(e) => setLearnerBankName(e.target.value)}
              className="w-full px-3 py-2 min-h-[44px] bg-[#F7F7F7] border border-[#111111] rounded-none font-mono text-xs font-bold outline-none"
            >
              <option value="HDFC Bank">HDFC Bank</option>
              <option value="ICICI Bank">ICICI Bank</option>
              <option value="State Bank of India">State Bank of India</option>
              <option value="Axis Bank">Axis Bank</option>
            </select>
          </FormField>
          <FormField label="Demo Account Digits (6-12 digits)" htmlFor="lb-acc">
            <input
              id="lb-acc"
              type="text"
              required
              value={learnerBankAccount}
              onChange={(e) => setLearnerBankAccount(e.target.value.replace(/\D/g, '').slice(0, 12))}
              placeholder="e.g. 12345678"
              className="w-full px-3 py-2 min-h-[44px] bg-[#F7F7F7] border border-[#111111] rounded-none font-mono text-sm outline-none"
            />
          </FormField>
          <FormField label="Sample IFSC Code" htmlFor="lb-ifsc">
            <input
              id="lb-ifsc"
              type="text"
              required
              value={learnerBankIfsc}
              onChange={(e) => setLearnerBankIfsc(e.target.value.toUpperCase())}
              placeholder="HDFC0001234"
              className="w-full px-3 py-2 min-h-[44px] bg-[#F7F7F7] border border-[#111111] rounded-none font-mono text-sm outline-none"
            />
          </FormField>
            <div className="flex justify-end gap-2">
              <Button type="button" variant="secondary" size="sm" onClick={() => setShowLearnerBankModal(false)}>
                Cancel
              </Button>
              <Button type="submit" variant="learner" size="sm" disabled={learnerBankAccount.length < 6}>
                Connect Account
              </Button>
            </div>
          </form>
        </Modal>

      {/* Log Completed Class Modal (Learner Progress & History Tracking) */}
      <Modal
        isOpen={Boolean(logTargetSub)}
        onClose={() => setLogTargetSub(null)}
        title="Log Completed Online Class"
        maxWidth="sm"
      >
        {logTargetSub && (
          <form
            onSubmit={(e) => {
              e.preventDefault();
              storageService.updateStudentProgress(
                logTargetSub.id,
                Math.min(logTargetSub.totalClassesGoal, logTargetSub.classesAttended + 1),
                logNote || logTargetSub.progressNote || '',
                logTopic || `${logTargetSub.skill} Class #${logTargetSub.classesAttended + 1}`,
                'learner'
              );
              setLogTargetSub(null);
              showToast('Completed class added to learning history!', 'success');
              loadData();
            }}
            className="space-y-4"
          >
            <p className="font-mono text-xs text-[#555555]">
              {logTargetSub.courseTitle} • Session {logTargetSub.classesAttended + 1} of {logTargetSub.totalClassesGoal}
            </p>
            <FormField label="Topic Covered" htmlFor="lc-topic" required>
              <input
                id="lc-topic"
                type="text"
                required
                value={logTopic}
                onChange={(e) => setLogTopic(e.target.value)}
                placeholder={`e.g. ${logTargetSub.skill} drills & review`}
                className="w-full px-3 py-2.5 min-h-[44px] bg-[#F7F7F7] border border-[#111111] rounded-none font-sans text-sm outline-none"
              />
            </FormField>
            <FormField label="Study Note (Optional)" htmlFor="lc-note">
              <textarea
                id="lc-note"
                rows={2}
                value={logNote}
                onChange={(e) => setLogNote(e.target.value)}
                placeholder="Key takeaways or practice goals..."
                className="w-full p-3 bg-[#F7F7F7] border border-[#111111] rounded-none font-sans text-sm outline-none"
              />
            </FormField>
            <div className="flex justify-end gap-2">
              <Button type="button" variant="secondary" size="sm" onClick={() => setLogTargetSub(null)}>
                Cancel
              </Button>
              <Button type="submit" variant="learner" size="sm">
                Save to History
              </Button>
            </div>
          </form>
        )}
      </Modal>
    </div>
  );
};
