import React, { useState, useEffect, useMemo } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Home,
  BookOpen,
  Calendar,
  CreditCard,
  Compass,
  Film,
  Radio,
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
} from 'lucide-react';
import { useAuth } from '../context/AuthContext.js';
import { useNotifications } from '../context/NotificationContext.js';
import { useToast } from '../context/ToastContext.js';
import storageService from '../services/storageService.js';
import {
  DemoSessionBooking,
  MonthlySubscription,
  SubscriptionPaymentRecord,
  TeacherDirectoryItem,
  TeacherReviewRecord,
  ReelItem,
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
  | 'learning'
  | 'bookings'
  | 'subscriptions'
  | 'discover'
  | 'profile';

export const LearnerDashboard: React.FC = () => {
  const { user, refreshUser } = useAuth();
  const { unreadCount } = useNotifications();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const [section, setSection] = useState<LearnerSection>('home');
  const [bookingTab, setBookingTab] = useState<'upcoming' | 'demo' | 'previous'>('upcoming');
  const [joinAnytimeShortcut, setJoinAnytimeShortcut] = useState(true);

  const [demos, setDemos] = useState<DemoSessionBooking[]>([]);
  const [subs, setSubs] = useState<MonthlySubscription[]>([]);
  const [payments, setPayments] = useState<SubscriptionPaymentRecord[]>([]);
  const [allTeachers, setAllTeachers] = useState<TeacherDirectoryItem[]>([]);
  const [recentReels, setRecentReels] = useState<ReelItem[]>([]);
  const [myReviews, setMyReviews] = useState<TeacherReviewRecord[]>([]);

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
  const [editMode, setEditMode] = useState<'Online' | 'Offline' | 'Both'>('Online');
  const [editBudget, setEditBudget] = useState(2000);
  const [editInterests, setEditInterests] = useState<string[]>([]);
  const [newInterest, setNewInterest] = useState('');

  // KYC Modal for unverified learner
  const [showKycModal, setShowKycModal] = useState(false);
  const [aadhaarInput, setAadhaarInput] = useState('');
  const [kycIdDoc, setKycIdDoc] = useState<UploadedFileMeta | null>(null);
  const [kycSelfie, setKycSelfie] = useState<UploadedFileMeta | null>(null);

  const loadData = () => {
    if (!user) return;
    const d = storageService.getDemosForLearner(user.id);
    setDemos(d);
    setSubs(storageService.getSubscriptionsForLearner(user.id));
    setPayments(storageService.getPaymentsForLearner(user.id));
    setAllTeachers(storageService.getAllTeachers());
    setRecentReels(storageService.getReels().slice(0, 3));
    setMyReviews(storageService.getReviewsByLearner(user.id));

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
      setEditMode(user.learnerProfile?.mode || 'Online');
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
    const prefMode = user.learnerProfile.mode;

    return allTeachers
      .filter((t) => t.userId !== user.id)
      .map((t) => {
        const matchedSkill = t.skills.find((s) => interests.includes(s.toLowerCase()));
        const modeOk = prefMode === 'Both' || t.mode === 'Both' || t.mode === prefMode;
        const budgetOk = t.monthlyFee <= budget;
        let score = 0;
        const reasons: string[] = [];
        if (matchedSkill) {
          score += 50;
          reasons.push(`Matches ${matchedSkill}`);
        }
        if (modeOk) {
          score += 20;
          if (!matchedSkill) reasons.push(`Offers ${t.mode} classes`);
        }
        if (budgetOk) {
          score += 15;
          if (reasons.length === 0) reasons.push('Fits your budget');
        }
        if (t.verificationStatus === 'Verified') score += 10;
        return {
          teacher: t,
          score,
          why: reasons[0] || 'Popular top-rated teacher',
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

  const navItems: Array<{ id: LearnerSection | string; label: string; icon: React.ReactNode; route?: string }> = [
    { id: 'home', label: 'Home', icon: <Home className="w-4 h-4" /> },
    { id: 'learning', label: 'My Learning', icon: <BookOpen className="w-4 h-4" /> },
    { id: 'bookings', label: 'My Bookings', icon: <Calendar className="w-4 h-4" /> },
    { id: 'subscriptions', label: 'My Subscriptions', icon: <CreditCard className="w-4 h-4" /> },
    { id: 'discover', label: 'Discover', icon: <Compass className="w-4 h-4" /> },
    { id: 'reels', label: 'Teacher Reels', icon: <Film className="w-4 h-4" />, route: '/showcase' },
    { id: 'live', label: 'Live Sessions', icon: <Radio className="w-4 h-4" />, route: '/live' },
    { id: 'notif', label: 'Notifications', icon: <Bell className="w-4 h-4" />, route: '/notifications' },
    { id: 'profile', label: 'My Profile', icon: <UserIcon className="w-4 h-4" /> },
  ];

  const isJoinWindowReady = (demo: DemoSessionBooking) => {
    if (joinAnytimeShortcut) return true;
    const demoTime = new Date(demo.scheduledDate).getTime();
    return Date.now() >= demoTime - 10 * 60 * 1000;
  };

  return (
    <div className="min-h-screen bg-cream pb-20 md:pb-12">
      {/* Top Role Banner */}
      <div className="bg-[#2F5D46] text-softwhite border-b-2 border-ink py-6 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <img
              src={user.avatar}
              alt={user.fullName}
              className="w-14 h-14 rounded-2xl border-2 border-softwhite object-cover"
            />
            <div>
              <span className="inline-block px-2.5 py-0.5 bg-mustard text-ink border border-ink rounded-full font-mono text-[10px] font-bold uppercase mb-1">
                Learner Dashboard
              </span>
              <h1 className="font-bungee text-2xl sm:text-3xl text-softwhite">
                HI, {user.fullName.split(' ')[0].toUpperCase()}
              </h1>
            </div>
          </div>
          <Link to="/teachers">
            <Button variant="secondary" size="sm" icon={<Compass className="w-4 h-4" />}>
              Find Teachers
            </Button>
          </Link>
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
                    if (item.route) {
                      navigate(item.route);
                    } else {
                      setSection(item.id as LearnerSection);
                    }
                  }}
                  className={`w-full flex items-center justify-between px-3.5 py-2.5 min-h-[44px] rounded-xl font-mono text-xs font-bold uppercase transition text-left ${
                    active
                      ? 'bg-[#2F5D46] text-softwhite border-2 border-ink shadow-brutal-sm'
                      : 'text-ink hover:bg-cream'
                  }`}
                >
                  <span className="flex items-center gap-2.5">
                    {item.icon}
                    <span>{item.label}</span>
                  </span>
                  {item.id === 'notif' && unreadCount > 0 && (
                    <span className="px-1.5 py-0.5 bg-terracotta text-softwhite rounded-full text-[10px] border border-ink">
                      {unreadCount}
                    </span>
                  )}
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
              .filter((i) => !i.route)
              .map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setSection(item.id as LearnerSection)}
                  className={`px-3.5 py-2 min-h-[44px] rounded-xl border-2 font-mono text-xs font-bold uppercase shrink-0 ${
                    section === item.id
                      ? 'bg-[#2F5D46] text-softwhite border-ink'
                      : 'bg-softwhite text-ink border-ink/30'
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
                <Card accent="learner" padding="sm" className="space-y-1">
                  <span className="font-mono text-[10px] uppercase text-ink-muted">Next Class</span>
                  <p className="font-bungee text-2xl text-ink">{upcomingDemos.length}</p>
                  <span className="font-sans text-xs text-ink/80 block truncate">
                    {upcomingDemos[0] ? `${upcomingDemos[0].skill}` : 'No upcoming demos'}
                  </span>
                </Card>

                <Card accent="mustard" padding="sm" className="space-y-1">
                  <span className="font-mono text-[10px] uppercase text-ink-muted">Demo Decisions</span>
                  <p className="font-bungee text-2xl text-ink">{pendingDecisions.length}</p>
                  <span className="font-sans text-xs text-ink/80">Awaiting feedback</span>
                </Card>

                <Card accent="learner" padding="sm" className="space-y-1">
                  <span className="font-mono text-[10px] uppercase text-ink-muted">Subscriptions</span>
                  <p className="font-bungee text-2xl text-ink">{activeSubs.length}</p>
                  <span className="font-sans text-xs text-ink/80">Active monthly plans</span>
                </Card>

                <Card accent="default" padding="sm" className="space-y-1">
                  <span className="font-mono text-[10px] uppercase text-ink-muted">Notifications</span>
                  <p className="font-bungee text-2xl text-ink">{unreadCount}</p>
                  <Link to="/notifications" className="font-mono text-xs font-bold text-burgundy underline">
                    View all →
                  </Link>
                </Card>
              </div>

              {/* Welcome Checklist Card */}
              <Card accent="learner" className="space-y-3">
                <h2 className="font-bungee text-lg text-ink">Welcome Checklist</h2>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <button
                    type="button"
                    onClick={() => (user.kycStatus === 'Verified' ? setSection('profile') : setShowKycModal(true))}
                    className="p-3 bg-cream border-2 border-ink rounded-xl flex items-center gap-2.5 text-left hover:bg-sage/20"
                  >
                    <CheckCircle2
                      className={`w-5 h-5 shrink-0 ${
                        user.kycStatus === 'Verified' ? 'text-[#166534]' : 'text-ink/30'
                      }`}
                    />
                    <div>
                      <p className="font-mono text-xs font-bold">1. Verify identity</p>
                      <StatusPill status={user.kycStatus} className="mt-1" />
                    </div>
                  </button>

                  <Link
                    to="/teachers"
                    className="p-3 bg-cream border-2 border-ink rounded-xl flex items-center gap-2.5 hover:bg-sage/20"
                  >
                    <Compass className="w-5 h-5 text-[#2F5D46] shrink-0" />
                    <div>
                      <p className="font-mono text-xs font-bold">2. Find a teacher</p>
                      <span className="font-sans text-xs text-ink-muted">Browse 12 teachers</span>
                    </div>
                  </Link>

                  <button
                    type="button"
                    onClick={() => setSection('bookings')}
                    className="p-3 bg-cream border-2 border-ink rounded-xl flex items-center gap-2.5 text-left hover:bg-sage/20"
                  >
                    <Calendar
                      className={`w-5 h-5 shrink-0 ${demos.length > 0 ? 'text-[#166534]' : 'text-ink/40'}`}
                    />
                    <div>
                      <p className="font-mono text-xs font-bold">3. Book a free demo</p>
                      <span className="font-sans text-xs text-ink-muted">{demos.length} booked</span>
                    </div>
                  </button>
                </div>
              </Card>

              {/* Pending Post-Demo Decisions */}
              {pendingDecisions.length > 0 && (
                <Card accent="mustard" className="space-y-4">
                  <h2 className="font-bungee text-xl text-ink">Post-Demo Feedback Needed</h2>
                  {pendingDecisions.map((demo) => (
                    <div
                      key={demo.id}
                      className="p-4 bg-cream border-2 border-ink rounded-xl flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                    >
                      <div className="space-y-1">
                        <p className="font-sans text-sm font-bold text-ink">
                          Would you like to continue learning with {demo.teacherName}?
                        </p>
                        <p className="font-mono text-xs text-ink-muted">
                          {demo.skill} Demo • {formatDateIST(demo.scheduledDate)}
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

          {/* ======================== MY LEARNING ======================== */}
          {section === 'learning' && (
            <div className="space-y-6">
              <h2 className="font-bungee text-2xl text-ink">MY LEARNING</h2>

              {subs.length === 0 ? (
                <EmptyState
                  title="No active classes yet"
                  description="Book a free demo first, then subscribe monthly to start your classes."
                  actionLabel="Find a teacher"
                  actionVariant="learner"
                  onAction={() => navigate('/teachers')}
                />
              ) : (
                <div className="space-y-4">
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
                              className="w-12 h-12 rounded-xl border border-ink object-cover"
                            />
                            <div>
                              <h3 className="font-sans font-bold text-base text-ink">{sub.courseTitle}</h3>
                              <p className="font-mono text-xs text-ink-muted">Teacher: {sub.teacherName}</p>
                            </div>
                          </div>
                          <StatusPill status={isCompleted ? 'Completed' : sub.status} />
                        </div>

                        <div className="space-y-1.5">
                          <div className="flex justify-between font-mono text-xs font-bold">
                            <span>Learning Progress</span>
                            <span>
                              {sub.classesAttended} of {sub.totalClassesGoal} classes ({pct}%)
                            </span>
                          </div>
                          <div className="w-full h-3 bg-cream-dark border border-ink rounded-full overflow-hidden">
                            <div className="h-full bg-[#2F5D46]" style={{ width: `${pct}%` }} />
                          </div>
                          {sub.progressNote && (
                            <p className="font-sans text-xs text-ink/80 bg-cream p-2.5 rounded-lg border border-ink/20 mt-2">
                              <strong>Teacher note:</strong> {sub.progressNote}
                            </p>
                          )}
                        </div>

                        <div className="flex justify-end gap-2">
                          <Link to={`/teachers/${sub.teacherId}`}>
                            <Button variant="secondary" size="sm">
                              View Teacher & Review
                            </Button>
                          </Link>
                        </div>
                      </Card>
                    );
                  })}
                </div>
              )}
            </div>
          )}

          {/* ======================== MY BOOKINGS ======================== */}
          {section === 'bookings' && (
            <div className="space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <h2 className="font-bungee text-2xl text-ink">MY BOOKINGS</h2>
                <label className="inline-flex items-center gap-2 px-3 py-1.5 bg-mustard/40 border border-ink rounded-xl cursor-pointer">
                  <input
                    type="checkbox"
                    checked={joinAnytimeShortcut}
                    onChange={(e) => setJoinAnytimeShortcut(e.target.checked)}
                    className="w-4 h-4 accent-[#2F5D46]"
                  />
                  <span className="font-mono text-xs font-bold text-ink">
                    Prototype shortcut: Join demo anytime
                  </span>
                </label>
              </div>

              <Tabs
                roleTheme="learner"
                activeTab={bookingTab}
                onChange={(t) => setBookingTab(t as any)}
                tabs={[
                  { id: 'upcoming', label: 'Upcoming', count: upcomingDemos.length },
                  { id: 'demo', label: 'Demo Classes', count: demos.length },
                  { id: 'previous', label: 'Previous', count: previousDemos.length },
                ]}
              />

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
                              className="w-12 h-12 rounded-xl border border-ink object-cover"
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
                            {d.status === 'Accepted' && d.mode === 'Online' && (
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
                          <div className="p-2.5 bg-blue-50 border border-blue-700 rounded-lg font-mono text-xs text-blue-900">
                            Teacher proposed new time: {formatDateIST(d.suggestedDate)} • {d.suggestedTimeSlot}
                          </div>
                        )}
                        {d.status === 'Rejected' && d.rejectionReason && (
                          <div className="p-2.5 bg-red-50 border border-red-300 rounded-lg font-sans text-xs text-red-800">
                            Reason: {d.rejectionReason}
                          </div>
                        )}
                      </Card>
                    ))}
                  </div>
                );
              })()}
            </div>
          )}

          {/* ======================== MY SUBSCRIPTIONS & PAYMENT HISTORY ======================== */}
          {section === 'subscriptions' && (
            <div className="space-y-6">
              <h2 className="font-bungee text-2xl text-ink">MY SUBSCRIPTIONS</h2>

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
                          <h3 className="font-sans font-bold text-base text-ink">{sub.courseTitle}</h3>
                          <p className="font-mono text-xs text-ink-muted">{sub.teacherName}</p>
                        </div>
                        <StatusPill
                          status={
                            sub.status === 'Cancelled' && sub.accessUntilDate
                              ? `Cancelled – access until ${formatDateIST(sub.accessUntilDate)}`
                              : sub.status
                          }
                        />
                      </div>

                      <div className="font-mono text-xs space-y-1 text-ink/85 bg-cream p-3 rounded-xl border border-ink/20">
                        <p>
                          <strong>Price:</strong> {formatCurrencyINR(sub.monthlyPrice)} / month
                        </p>
                        <p>
                          <strong>Started:</strong> {formatDateIST(sub.startDate)}
                        </p>
                        {sub.status === 'Active' && (
                          <p>
                            <strong>Next payment:</strong> {formatDateIST(sub.nextPaymentDate)} (in{' '}
                            {daysUntil(sub.nextPaymentDate)} days)
                          </p>
                        )}
                        <p>
                          <strong>Method:</strong> {sub.paymentMethodSummary}
                        </p>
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
                  <h3 className="font-bungee text-xl text-ink">PAYMENT HISTORY</h3>
                  <div className="flex flex-wrap gap-2">
                    <select
                      value={payStatusFilter}
                      onChange={(e) => setPayStatusFilter(e.target.value)}
                      aria-label="Filter payments by status"
                      className="px-3 py-1.5 bg-softwhite border-2 border-ink rounded-xl font-mono text-xs font-bold"
                    >
                      <option value="ALL">All Statuses</option>
                      <option value="Paid">Paid</option>
                      <option value="Failed">Failed</option>
                    </select>
                    <select
                      value={payMonthFilter}
                      onChange={(e) => setPayMonthFilter(e.target.value)}
                      aria-label="Filter payments by month"
                      className="px-3 py-1.5 bg-softwhite border-2 border-ink rounded-xl font-mono text-xs font-bold"
                    >
                      <option value="ALL">All Months</option>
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
                  <p className="font-sans text-sm text-ink-muted">No matching payment records.</p>
                ) : (
                  <Card padding="none" className="overflow-hidden">
                    {/* Desktop Table */}
                    <div className="hidden md:block overflow-x-auto">
                      <table className="w-full text-left font-mono text-xs">
                        <thead className="bg-cream border-b-2 border-ink">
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
                        <tbody className="divide-y divide-ink/10">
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
                                  className="text-burgundy font-bold underline"
                                >
                                  View receipt
                                </button>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>

                    {/* Mobile Stacked Cards */}
                    <div className="md:hidden divide-y-2 divide-ink/10">
                      {filteredPayments.map((p) => (
                        <div key={p.id} className="p-4 space-y-1.5">
                          <div className="flex justify-between items-center">
                            <span className="font-sans font-bold text-sm">{p.courseTitle}</span>
                            <StatusPill status={p.status} />
                          </div>
                          <p className="font-mono text-xs text-ink-muted">
                            {p.teacherName} • {formatDateIST(p.date)}
                          </p>
                          <div className="flex justify-between items-center pt-1">
                            <span className="font-mono text-sm font-bold">{formatCurrencyINR(p.amount)}</span>
                            <button
                              type="button"
                              onClick={() => setReceiptModalPay(p)}
                              className="font-mono text-xs font-bold text-burgundy underline"
                            >
                              View receipt
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  </Card>
                )}
              </div>
            </div>
          )}

          {/* ======================== DISCOVER ======================== */}
          {section === 'discover' && (
            <div className="space-y-6">
              <div className="flex items-center justify-between">
                <h2 className="font-bungee text-2xl text-ink">RECOMMENDED FOR YOU</h2>
                <Link to="/teachers" className="font-mono text-xs font-bold text-burgundy underline">
                  Browse all teachers →
                </Link>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {recommendedTeachers.map(({ teacher, why }) => (
                  <Card key={teacher.id} accent="learner" padding="sm" className="flex flex-col justify-between space-y-3">
                    <div className="space-y-2">
                      <span className="inline-block px-2.5 py-0.5 bg-mustard border border-ink rounded-full font-mono text-[10px] font-bold uppercase">
                        {why}
                      </span>
                      <div className="flex items-center gap-3">
                        <img
                          src={teacher.user.avatar}
                          alt={teacher.user.fullName}
                          className="w-12 h-12 rounded-xl border border-ink object-cover"
                        />
                        <div>
                          <p className="font-sans font-bold text-sm text-ink">{teacher.user.fullName}</p>
                          <p className="font-mono text-xs text-ink-muted">{teacher.skills.slice(0, 2).join(', ')}</p>
                        </div>
                      </div>
                    </div>
                    <div className="flex items-center justify-between pt-2 border-t border-ink/10">
                      <span className="font-mono text-xs font-bold">{formatCurrencyINR(teacher.monthlyFee)}/mo</span>
                      <Link to={`/teachers/${teacher.userId}`}>
                        <Button type="button" variant="learner" size="sm">
                          View
                        </Button>
                      </Link>
                    </div>
                  </Card>
                ))}
              </div>

              {/* Recent Reels */}
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <h3 className="font-bungee text-xl text-ink">RECENTLY UPLOADED REELS</h3>
                  <Link to="/showcase" className="font-mono text-xs font-bold text-burgundy underline">
                    Watch all reels →
                  </Link>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  {recentReels.map((r) => (
                    <Link
                      key={r.id}
                      to="/showcase"
                      className="bg-softwhite border-2 border-ink rounded-2xl overflow-hidden shadow-brutal-sm hover:shadow-brutal transition"
                    >
                      <img src={r.thumbnailUrl} alt={r.title} className="w-full h-36 object-cover" />
                      <div className="p-3">
                        <p className="font-sans font-bold text-sm text-ink truncate">{r.title}</p>
                        <p className="font-mono text-xs text-ink-muted">{r.teacherName}</p>
                      </div>
                    </Link>
                  ))}
                </div>
              </div>

              {/* Live Sessions Quick Card */}
              <Card accent="learner" className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                  <h3 className="font-bungee text-xl text-ink flex items-center gap-2">
                    <Radio className="w-5 h-5 text-terracotta" /> LIVE SESSIONS
                  </h3>
                  <p className="font-sans text-xs text-ink-muted">
                    Join interactive workshops and Q&A sessions hosted live by teachers.
                  </p>
                </div>
                <Link to="/live">
                  <Button type="button" variant="learner" size="sm">
                    Explore Live Sessions →
                  </Button>
                </Link>
              </Card>
            </div>
          )}

          {/* ======================== MY PROFILE ======================== */}
          {section === 'profile' && (
            <div className="space-y-6">
              <div className="flex items-center justify-between">
                <h2 className="font-bungee text-2xl text-ink">MY PROFILE</h2>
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
                <div className="flex flex-wrap items-center justify-between gap-3 p-4 bg-cream border-2 border-ink rounded-xl">
                  <div className="space-y-1">
                    <span className="font-mono text-xs font-bold uppercase text-ink">KYC Verification</span>
                    <div className="flex items-center gap-2">
                      <StatusPill status={user.kycStatus} size="md" />
                      {user.maskedIdRef && (
                        <span className="font-mono text-xs text-ink-muted">{user.maskedIdRef}</span>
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
                          className="w-full px-3 py-2 min-h-[44px] bg-cream border-2 border-ink rounded-xl font-sans text-sm"
                        />
                      </FormField>
                      <FormField label="Phone" htmlFor="ep-phone" required>
                        <input
                          id="ep-phone"
                          type="tel"
                          value={editPhone}
                          onChange={(e) => setEditPhone(e.target.value)}
                          className="w-full px-3 py-2 min-h-[44px] bg-cream border-2 border-ink rounded-xl font-sans text-sm"
                        />
                      </FormField>
                      <FormField label="Location" htmlFor="ep-loc">
                        <input
                          id="ep-loc"
                          type="text"
                          value={editLocation}
                          onChange={(e) => setEditLocation(e.target.value)}
                          className="w-full px-3 py-2 min-h-[44px] bg-cream border-2 border-ink rounded-xl font-sans text-sm"
                        />
                      </FormField>
                      <FormField label="Preferred Mode" htmlFor="ep-mode">
                        <select
                          id="ep-mode"
                          value={editMode}
                          onChange={(e) => setEditMode(e.target.value as any)}
                          className="w-full px-3 py-2 min-h-[44px] bg-cream border-2 border-ink rounded-xl font-sans text-sm"
                        >
                          <option value="Online">Online</option>
                          <option value="Offline">Offline</option>
                          <option value="Both">Both</option>
                        </select>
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
                        className="w-full accent-[#2F5D46]"
                      />
                    </FormField>

                    <div className="space-y-2">
                      <span className="font-mono text-xs font-bold uppercase text-ink block">Interests</span>
                      <div className="flex flex-wrap gap-1.5">
                        {editInterests.map((i) => (
                          <span
                            key={i}
                            className="inline-flex items-center gap-1 px-2.5 py-1 bg-sage border border-ink rounded-lg font-mono text-xs font-bold"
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
                          className="flex-1 px-3 py-2 bg-cream border border-ink rounded-xl text-sm"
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
                        className="w-full px-3 py-2 bg-cream border-2 border-ink rounded-xl font-sans text-sm"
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
                    <p><strong>Mode:</strong> {user.learnerProfile?.mode}</p>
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

              {/* Reviews Given */}
              <Card className="space-y-4">
                <h3 className="font-bungee text-xl text-ink">REVIEWS GIVEN</h3>
                {myReviews.length === 0 ? (
                  <p className="font-sans text-sm text-ink-muted">You have not written any reviews yet.</p>
                ) : (
                  <div className="space-y-3">
                    {myReviews.map((r) => {
                      const t = storageService.getTeacherById(r.teacherId);
                      return (
                        <div key={r.id} className="p-4 bg-cream border border-ink rounded-xl flex items-start justify-between gap-3">
                          <div className="space-y-1">
                            <div className="flex items-center gap-2">
                              <span className="font-sans font-bold text-sm">{t?.user.fullName || 'Teacher'}</span>
                              <span className="inline-flex items-center gap-0.5 font-mono text-xs font-bold">
                                <Star className="w-3.5 h-3.5 fill-mustard" /> {r.overallRating}/5
                              </span>
                            </div>
                            {r.feedback && <p className="font-sans text-xs text-ink/85">{r.feedback}</p>}
                          </div>
                          <div className="flex items-center gap-2 shrink-0">
                            <Link to={`/teachers/${r.teacherId}`}>
                              <Button type="button" variant="secondary" size="sm">
                                Edit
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
                              className="p-2 text-red-700 hover:bg-red-50 rounded-lg"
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
            className="w-full p-3 bg-cream border-2 border-ink rounded-xl font-sans text-sm"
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
            <div className="p-6 bg-ink text-softwhite rounded-2xl space-y-2">
              <Video className="w-10 h-10 text-mustard mx-auto animate-pulse" />
              <p className="font-bungee text-lg">{activeJoinDemo.skill} Demo</p>
              <p className="font-mono text-xs text-softwhite/80">With {activeJoinDemo.teacherName}</p>
              <p className="font-mono text-xs text-sage">{activeJoinDemo.meetingLink}</p>
            </div>
            <p className="font-sans text-xs text-ink-muted">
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
            <p className="font-sans text-sm text-ink">
              You will keep access until <strong>{formatDateIST(cancelSubTarget.nextPaymentDate)}</strong>. No future charges will apply.
            </p>
            <textarea
              rows={2}
              value={cancelSubReason}
              onChange={(e) => setCancelSubReason(e.target.value)}
              placeholder="Optional reason for cancelling..."
              className="w-full p-3 bg-cream border-2 border-ink rounded-xl font-sans text-sm"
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
          <div className="space-y-3 font-mono text-xs">
            <div className="flex items-center gap-2 text-sm font-bold pb-2 border-b border-ink/15">
              <Receipt className="w-4 h-4 text-burgundy" />
              <span>{receiptModalPay.transactionId}</span>
            </div>
            <p>Date: {formatDateIST(receiptModalPay.date)}</p>
            <p>Teacher: {receiptModalPay.teacherName}</p>
            <p>Course: {receiptModalPay.courseTitle}</p>
            <p>Method: {receiptModalPay.methodType} ({receiptModalPay.maskedMethod})</p>
            <p className="text-sm font-bold pt-2 border-t border-ink/15">
              Amount: {formatCurrencyINR(receiptModalPay.amount)} ({receiptModalPay.status})
            </p>
          </div>
        )}
      </Modal>

      {/* Quick KYC Modal */}
      <Modal isOpen={showKycModal} onClose={() => setShowKycModal(false)} title="Verify Identity (Demo)" maxWidth="md">
        <div className="space-y-4">
          <p className="font-sans text-xs text-ink-muted">
            Demo only. Your real Aadhaar details are not used or saved.
          </p>
          <FormField label="12-Digit Aadhaar (Mock)" htmlFor="mk-aad">
            <input
              id="mk-aad"
              type="text"
              value={aadhaarInput.replace(/\D/g, '').slice(0, 12).replace(/(\d{4})(?=\d)/g, '$1 ')}
              onChange={(e) => setAadhaarInput(e.target.value.replace(/\D/g, '').slice(0, 12))}
              placeholder="Enter any 12 digits"
              className="w-full px-3 py-2 bg-cream border-2 border-ink rounded-xl font-mono text-sm"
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
    </div>
  );
};
