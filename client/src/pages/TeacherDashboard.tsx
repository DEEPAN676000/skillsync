import React, { useState, useEffect, useMemo } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  LayoutDashboard,
  User as UserIcon,
  Calendar,
  Film,
  Users,
  IndianRupee,
  Plus,
  Trash2,
  RefreshCw,
  CheckCircle2,
  XCircle,
  Clock,
  Star,
  ExternalLink,
  Search,
  Building2,
  AlertCircle,
  Video,
  ArrowLeftRight,
  Compass,
  ShieldCheck,
  Award,
  FileText,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext.js';
import { useToast } from '../context/ToastContext.js';
import storageService from '../services/storageService.js';
import { TeacherModulesPanel } from '../components/scheduling/TeacherModulesPanel.js';
import { ALL_SKILLS_LIST } from '../mockData/index.js';
import {
  DemoSessionBooking,
  MonthlySubscription,
  ReelItem,
  TeacherCertificate,
  TeacherReviewRecord,
  TeacherDirectoryItem,
  SkillExchangeRequest,
} from '../types/index.js';
import {
  formatCurrencyINR,
  formatDateIST,
  isValidFullName,
  isValidIFSC,
  isValidIndianPhone,
} from '../utils/formatters.js';
import { Card } from '../components/common/Card.js';
import { Button } from '../components/common/Button.js';
import { StatusPill } from '../components/common/StatusPill.js';
import { Tabs } from '../components/common/Tabs.js';
import { EmptyState } from '../components/common/EmptyState.js';
import { Modal } from '../components/common/Modal.js';
import { FormField } from '../components/common/FormField.js';
import { FileUpload, UploadedFileMeta } from '../components/common/FileUpload.js';
import { ReelUploadModal } from '../components/video/ReelUploadModal.js';

type TeacherSection =
  | 'overview'
  | 'classes'
  | 'groups'
  | 'availability'
  | 'students'
  | 'quizzes'
  | 'reels'
  | 'earnings'
  | 'profile';

const DAYS_LIST = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];
const CERT_TYPES = [
  'Educational Certificates',
  'Professional Certificates',
  'Course Completion Certificates',
  'Dance Certificates',
  'Music Certificates',
  'Workshop Certificates',
  'Experience Certificates',
  'Other Supporting Documents',
];

export const TeacherDashboard: React.FC = () => {
  const { user, refreshUser, switchRole } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const [section, setSection] = useState<TeacherSection>('overview');
  const [scheduleSubTab, setScheduleSubTab] = useState<'schedule' | 'demos'>('schedule');
  const [studentsSubTab, setStudentsSubTab] = useState<'plans' | 'progress'>('plans');
  const [classTab, setClassTab] = useState<'requests' | 'upcoming' | 'completed'>('requests');
  const [showExtraOverview, setShowExtraOverview] = useState(false);
  const [studentSearch, setStudentSearch] = useState('');

  const [demos, setDemos] = useState<DemoSessionBooking[]>([]);
  const [subs, setSubs] = useState<MonthlySubscription[]>([]);
  const [reels, setReels] = useState<ReelItem[]>([]);
  const [reviews, setReviews] = useState<TeacherReviewRecord[]>([]);
  const [pendingEvaluations, setPendingEvaluations] = useState<TeacherDirectoryItem[]>([]);
  const [skillExchanges, setSkillExchanges] = useState<SkillExchangeRequest[]>([]);

  // Category peer evaluation modal
  const [evalApplicant, setEvalApplicant] = useState<TeacherDirectoryItem | null>(null);
  const [evalNotes, setEvalNotes] = useState('Clear online demo structure, warm pacing, and verified subject readiness.');
  const [evalScore, setEvalScore] = useState(90);

  // Modals
  const [showUploadReelModal, setShowUploadReelModal] = useState(false);
  const [confirmDeleteReelId, setConfirmDeleteReelId] = useState<string | null>(null);
  const [rejectTargetDemo, setRejectTargetDemo] = useState<DemoSessionBooking | null>(null);
  const [rejectReason, setRejectReason] = useState('');
  const [rescheduleTargetDemo, setRescheduleTargetDemo] = useState<DemoSessionBooking | null>(null);
  const [reschedDate, setReschedDate] = useState('');
  const [reschedSlot, setReschedSlot] = useState('');
  const [activeJoinDemo, setActiveJoinDemo] = useState<DemoSessionBooking | null>(null);

  // Student progress modal
  const [progressSub, setProgressSub] = useState<MonthlySubscription | null>(null);
  const [progAttended, setProgAttended] = useState(0);
  const [progNote, setProgNote] = useState('');
  const [progTopic, setProgTopic] = useState('');

  // Profile Edit State
  const [editName, setEditName] = useState('');
  const [editPhone, setEditPhone] = useState('');
  const [editLocation, setEditLocation] = useState('');
  const [editTitle, setEditTitle] = useState('');
  const [editBio, setEditBio] = useState('');
  const editMode = 'Online' as const;
  const [editDays, setEditDays] = useState<string[]>([]);
  const [editStart, setEditStart] = useState('10:00');
  const [editEnd, setEditEnd] = useState('19:00');
  const [editPricePerClass, setEditPricePerClass] = useState('600');
  const [editMonthlyFee, setEditMonthlyFee] = useState('1800');
  const [editHasDemo, setEditHasDemo] = useState(true);
  const [editOpenExchange, setEditOpenExchange] = useState(true);
  const [editExchangeDesired, setEditExchangeDesired] = useState<string[]>([]);

  // Certificate modal/form
  const [showCertModal, setShowCertModal] = useState(false);
  const [editingCertId, setEditingCertId] = useState<string | null>(null);
  const [certName, setCertName] = useState('');
  const [certOrg, setCertOrg] = useState('');
  const [certDate, setCertDate] = useState('');
  const [certType, setCertType] = useState(CERT_TYPES[0]);
  const [certFile, setCertFile] = useState<UploadedFileMeta | null>(null);
  const [confirmRemoveCertId, setConfirmRemoveCertId] = useState<string | null>(null);

  // Bank link modal
  const [showBankModal, setShowBankModal] = useState(false);
  const [bankHolder, setBankHolder] = useState('');
  const [bankName, setBankName] = useState('HDFC Bank');
  const [bankAccNum, setBankAccNum] = useState('');
  const [bankIfsc, setBankIfsc] = useState('');
  const [bankError, setBankError] = useState('');

  const loadData = () => {
    if (!user) return;
    setDemos(storageService.getDemosForTeacher(user.id));
    setSubs(storageService.getSubscriptionsForTeacher(user.id));
    setReels(storageService.getTeacherReels(user.id));
    setReviews(storageService.getReviewsForTeacher(user.id));
    setPendingEvaluations(storageService.getPendingEvaluationsForReviewer(user.id));
    setSkillExchanges(storageService.getSkillExchangesForUser(user.id));
  };

  useEffect(() => {
    loadData();
    const onUpdate = () => loadData();
    window.addEventListener('skillsync-storage-update', onUpdate);
    return () => window.removeEventListener('skillsync-storage-update', onUpdate);
  }, [user?.id]);

  useEffect(() => {
    if (user?.teacherProfile) {
      const tp = user.teacherProfile;
      setEditName(user.fullName);
      setEditPhone(user.phone);
      setEditLocation(tp.location || user.location);
      setEditTitle(tp.title);
      setEditBio(tp.bio);
      setEditDays(tp.availableDays || []);
      setEditStart(tp.startTime || '10:00');
      setEditEnd(tp.endTime || '19:00');
      setEditPricePerClass(String(tp.pricePerClass));
      setEditMonthlyFee(String(tp.monthlyFee));
      setEditHasDemo(tp.hasFreeDemo);
      setEditOpenExchange(Boolean(tp.openToSkillExchange));
      setEditExchangeDesired(tp.exchangeDesiredSkills || []);
      setBankHolder(tp.bankDetails?.accountHolderName || user.fullName);
      setBankName(tp.bankDetails?.bankName || 'HDFC Bank');
      setBankIfsc(tp.bankDetails?.ifsc || '');
    }
  }, [user]);

  const earnings = useMemo(() => {
    if (!user) return null;
    return storageService.getTeacherEarningsSummary(user.id);
  }, [user, subs]);

  const ratingStats = useMemo(() => {
    if (!user) return null;
    return storageService.computeTeacherRating(user.id);
  }, [user, reviews]);

  if (!user || !user.teacherProfile) return null;
  const tp = user.teacherProfile;

  // Compute Profile Completeness %
  const completenessChecks = [
    { label: 'Bio added', done: tp.bio.trim().length >= 30 },
    { label: 'KYC verified', done: user.kycStatus === 'Verified' },
    { label: 'Verified certificate', done: tp.certificates.some((c) => c.status === 'Verified') },
    { label: 'Portfolio or reel', done: tp.portfolio.length > 0 || reels.length > 0 },
    { label: 'Bank linked for payouts', done: Boolean(tp.bankDetails) },
  ];
  const completenessPct = Math.round(
    (completenessChecks.filter((c) => c.done).length / completenessChecks.length) * 100
  );
  const missingItems = completenessChecks.filter((c) => !c.done);

  const demoRequests = demos.filter((d) => d.status === 'Requested');
  const upcomingDemos = demos.filter((d) => d.status === 'Accepted' || d.status === 'Rescheduled');
  const completedDemos = demos.filter((d) => ['Completed', 'Rejected', 'Cancelled'].includes(d.status));
  const rejectedCerts = tp.certificates.filter((c) => c.status === 'Rejected');

  const filteredStudents = subs.filter((s) => {
    const firstName = s.learnerName.split(' ')[0].toLowerCase();
    const q = studentSearch.trim().toLowerCase();
    return !q || firstName.includes(q) || s.skill.toLowerCase().includes(q);
  });

  const handleSaveProfile = (e: React.FormEvent) => {
    e.preventDefault();
    if (!isValidFullName(editName) || !isValidIndianPhone(editPhone)) {
      showToast('Enter valid name and 10-digit phone', 'error');
      return;
    }
    if (editEnd <= editStart) {
      showToast('End time must be after start time', 'error');
      return;
    }
    try {
      storageService.updateSharedPersonalInfo(user.id, {
        fullName: editName,
        phone: editPhone,
        location: editLocation,
        bio: editBio,
      });
      storageService.updateTeacherProfile(user.id, {
        title: editTitle.trim(),
        bio: editBio.trim(),
        location: editLocation.trim(),
        mode: editMode,
        availableDays: editDays,
        startTime: editStart,
        endTime: editEnd,
        pricePerClass: Number(editPricePerClass) || 0,
        monthlyFee: Number(editMonthlyFee) || 0,
        hasFreeDemo: editHasDemo,
        openToSkillExchange: editOpenExchange,
        exchangeDesiredSkills: editOpenExchange ? editExchangeDesired : [],
      });
      refreshUser();
      showToast('Teaching profile saved!', 'success');
    } catch (err: any) {
      showToast(err.message, 'error');
    }
  };

  const handleSaveCert = (e: React.FormEvent) => {
    e.preventDefault();
    if (!certName.trim() || !certOrg.trim() || !certDate || !certFile) {
      showToast('Complete all certificate fields', 'error');
      return;
    }
    if (new Date(certDate) > new Date()) {
      showToast('Issue date cannot be in the future', 'error');
      return;
    }

    const isRejectedTest = certName.toLowerCase().includes('test');
    const status: TeacherCertificate['status'] = isRejectedTest ? 'Rejected' : 'Pending Review';

    const coverage = storageService.analyzeSkillCategoryCoverage(tp.skills || [], user.id);

    if (editingCertId) {
      storageService.replaceTeacherCertificate(user.id, editingCertId, {
        name: certName.trim(),
        issuingOrganization: certOrg.trim(),
        issueDate: certDate,
        type: certType,
        fileName: certFile.fileName,
        status,
        rejectionReason: isRejectedTest ? 'Document is not clear.' : undefined,
      });
      if (!isRejectedTest && !coverage.isNewSkillCategory) {
        const targetId = editingCertId;
        setTimeout(() => {
          storageService.updateCertificateForTeacher(user.id, targetId, 'Under Review');
          refreshUser();
        }, 1200);
      }
    } else {
      const id = `cert_${Date.now()}`;
      storageService.addTeacherCertificate(user.id, {
        id,
        name: certName.trim(),
        issuingOrganization: certOrg.trim(),
        issueDate: certDate,
        type: certType,
        fileName: certFile.fileName,
        status,
        rejectionReason: isRejectedTest ? 'Document is not clear.' : undefined,
        uploadedAt: new Date().toISOString(),
      });
      if (!isRejectedTest && !coverage.isNewSkillCategory) {
        setTimeout(() => {
          storageService.updateCertificateForTeacher(user.id, id, 'Under Review');
          refreshUser();
        }, 1200);
      }
    }

    refreshUser();
    setShowCertModal(false);
    setEditingCertId(null);
    setCertName('');
    setCertOrg('');
    setCertDate('');
    setCertFile(null);
    showToast(isRejectedTest ? 'Rejected: Document is not clear.' : 'Certificate saved', isRejectedTest ? 'error' : 'success');
  };

  const handleSaveBank = (e: React.FormEvent) => {
    e.preventDefault();
    setBankError('');
    if (!bankHolder.trim()) {
      setBankError('Account holder name is required.');
      return;
    }
    if (bankAccNum.replace(/\D/g, '').length < 6) {
      setBankError('Enter at least 6 digits for the demo account.');
      return;
    }
    if (!isValidIFSC(bankIfsc)) {
      setBankError('Enter a valid IFSC format (e.g. HDFC0001234).');
      return;
    }
    storageService.linkTeacherBankAccount(user.id, {
      accountHolderName: bankHolder,
      bankName,
      rawAccountNumber: bankAccNum,
      ifsc: bankIfsc,
    });
    setBankAccNum(''); // never retain raw account number
    refreshUser();
    setShowBankModal(false);
    showToast('Payout bank linked!', 'success');
  };

  const handleBecomeOrSwitchLearner = () => {
    if (user.learnerProfile) {
      switchRole('learner');
      showToast('Switched to Learner view', 'success');
      navigate('/dashboard/learner');
    } else {
      navigate('/register/learner');
    }
  };

  const navItems: Array<{
    id: string;
    label: string;
    icon: React.ReactNode;
    route?: string;
    onClick?: () => void;
  }> = [
    { id: 'overview', label: 'Overview', icon: <LayoutDashboard className="w-4 h-4" /> },
    { id: 'classes', label: 'My Classes', icon: <Calendar className="w-4 h-4" /> },
    { id: 'groups', label: 'Group Cohorts', icon: <Users className="w-4 h-4" /> },
    { id: 'availability', label: 'Availability & Tiers', icon: <Clock className="w-4 h-4" /> },
    { id: 'students', label: 'My Students', icon: <Users className="w-4 h-4" /> },
    { id: 'quizzes', label: 'Post-Class Quizzes', icon: <Award className="w-4 h-4" /> },
    { id: 'reels', label: 'Reels & Portfolio', icon: <Film className="w-4 h-4" /> },
    { id: 'earnings', label: 'Earnings', icon: <IndianRupee className="w-4 h-4" /> },
    { id: 'profile', label: 'Profile & KYC', icon: <UserIcon className="w-4 h-4" /> },
    {
      id: 'become_learner',
      label: user.learnerProfile ? 'Switch to Learner' : 'Become a Learner',
      icon: user.learnerProfile ? <ArrowLeftRight className="w-4 h-4" /> : <Compass className="w-4 h-4" />,
      onClick: handleBecomeOrSwitchLearner,
    },
  ];

  const totalReelViews = reels.reduce((acc, r) => acc + r.views, 0);
  const totalReelLikes = reels.reduce((acc, r) => acc + r.likesCount, 0);
  const totalReelComments = reels.reduce((acc, r) => acc + (r.comments?.length || 0), 0);
  const maxChartVal = Math.max(1000, ...(earnings?.monthlySeries.map((m) => m.netAmount) || [1000]));

  return (
    <div className="min-h-screen bg-[#FFFFFF] pb-20 md:pb-12">
      {/* Top Cyber Brutalism Teacher Header */}
      <div className="bg-[#111111] text-[#FFFFFF] border-b border-[#111111] py-6 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <div className="p-0.5 bg-[#D7FF38] border border-[#FFFFFF] rounded-none">
              <img
                src={user.avatar}
                alt={user.fullName}
                className="w-14 h-14 rounded-none object-cover grayscale"
              />
            </div>
            <div>
              <div className="flex flex-wrap items-center gap-2 mb-1">
                <span className="px-2.5 py-0.5 bg-[#D7FF38] text-[#111111] border border-[#111111] rounded-none font-mono text-[10px] font-bold uppercase tracking-widest">
                  /TEACHER_CONSOLE
                </span>
                <StatusPill status={tp.verificationStatus} />
              </div>
              <h1 className="font-anton text-3xl sm:text-4xl uppercase text-[#FFFFFF] leading-none">
                {user.fullName}
              </h1>
            </div>
          </div>
          <div className="flex flex-wrap gap-2">
            <Link to={`/teachers/${user.id}`}>
              <Button variant="secondary" size="sm" icon={<ExternalLink className="w-4 h-4" />}>
                Public Profile
              </Button>
            </Link>
            <Button
              type="button"
              variant="teacher"
              size="sm"
              onClick={() => setShowUploadReelModal(true)}
              icon={<Plus className="w-4 h-4" />}
            >
              Upload Reel
            </Button>
          </div>
        </div>
      </div>

      {/* Verification Status Banner if Incomplete or In Review */}
      {tp.verificationStatus !== 'Verified' && (
        <div className="bg-[#D7FF38] border-b border-[#111111] px-4 py-3">
          <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-between gap-2 font-mono text-xs text-[#111111]">
            <div className="flex items-center gap-2">
              <AlertCircle className="w-4 h-4 text-[#111111] shrink-0" />
              <span>
                <strong>STATUS: {tp.verificationStatus.toUpperCase()}.</strong> Your profile is visible but shows &apos;Verification in progress&apos;. Complete KYC and verify at least one certificate for the Verified Teacher badge.
              </span>
            </div>
            <button
              type="button"
              onClick={() => setSection('profile')}
              className="font-mono text-xs font-bold uppercase text-[#8655FF] hover:text-[#111111] underline"
            >
              COMPLETE VERIFICATION →
            </button>
          </div>
        </div>
      )}

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-6 grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Desktop Side Menu */}
        <aside className="hidden lg:block lg:col-span-3 space-y-2" aria-label="Teacher Menu">
          <Card accent="teacher" padding="sm" className="space-y-1">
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
                      setSection(item.id as TeacherSection);
                    }
                  }}
                  className={`w-full flex items-center justify-between px-3.5 py-2.5 min-h-[44px] rounded-none font-mono text-xs font-bold uppercase tracking-wider transition text-left ${
                    active
                      ? 'bg-[#8655FF] text-[#FFFFFF] border border-[#111111]'
                      : 'text-[#111111] border border-transparent hover:bg-[#F7F7F7] hover:border-[#E5E5E5]'
                  }`}
                >
                  <span className="flex items-center gap-2.5">
                    {item.icon}
                    <span>{item.label}</span>
                  </span>
                  {item.id === 'classes' && demoRequests.length > 0 && (
                    <span className="px-1.5 py-0.5 bg-[#D7FF38] text-[#111111] rounded-none text-[10px] border border-[#111111]">
                      {demoRequests.length}
                    </span>
                  )}
                </button>
              );
            })}
          </Card>
        </aside>

        {/* Main Content */}
        <div className="lg:col-span-9 space-y-6">
          {/* Mobile Section Tabs */}
          <div className="flex lg:hidden gap-2 overflow-x-auto pb-2">
            {navItems
              .filter((i) => !i.route && !i.onClick)
              .map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setSection(item.id as TeacherSection)}
                  className={`px-3.5 py-2 min-h-[44px] rounded-none border font-mono text-xs font-bold uppercase shrink-0 ${
                    section === item.id
                      ? 'bg-[#8655FF] text-[#FFFFFF] border-[#111111]'
                      : 'bg-[#FFFFFF] text-[#111111] border-[#E5E5E5]'
                  }`}
                >
                  {item.label}
                </button>
              ))}
          </div>

          {/* ======================== OVERVIEW ======================== */}
          {section === 'overview' && (
            <div className="space-y-6">
              {/* 5 Key Metrics */}
              <div className="grid grid-cols-2 sm:grid-cols-5 gap-3.5">
                <Card accent="teacher" padding="sm">
                  <span className="font-mono text-[11px] font-bold uppercase tracking-widest text-[#666666]">TOTAL STUDENTS</span>
                  <p className="font-anton text-3xl sm:text-4xl text-[#111111] mt-1">{subs.length}</p>
                </Card>
                <Card accent="teacher" padding="sm">
                  <span className="font-mono text-[11px] font-bold uppercase tracking-widest text-[#666666]">ACTIVE STUDENTS</span>
                  <p className="font-anton text-3xl sm:text-4xl text-[#111111] mt-1">
                    {subs.filter((s) => s.status === 'Active').length}
                  </p>
                </Card>
                <Card accent="teacher" padding="sm">
                  <span className="font-mono text-[11px] font-bold uppercase tracking-widest text-[#666666]">UPCOMING</span>
                  <p className="font-anton text-3xl sm:text-4xl text-[#111111] mt-1">{upcomingDemos.length}</p>
                </Card>
                <Card accent="mustard" padding="sm">
                  <span className="font-mono text-[11px] font-bold uppercase tracking-widest text-[#666666]">DEMO REQUESTS</span>
                  <p className="font-anton text-3xl text-[#111111] mt-1">{demoRequests.length}</p>
                </Card>
                <Card accent="burgundy" padding="sm" className="col-span-2 sm:col-span-1">
                  <span className="font-mono text-[11px] font-bold uppercase tracking-widest text-[#666666]">MONTHLY NET</span>
                  <p className="font-anton text-3xl sm:text-4xl text-[#111111] mt-1">
                    {formatCurrencyINR(earnings?.thisMonthNet || 0)}
                  </p>
                </Card>
              </div>

              {/* Profile Completeness + What To Do Next */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <Card accent="teacher" className="space-y-4">
                  <div className="flex items-center justify-between">
                    <h2 className="font-anton text-2xl uppercase text-[#111111]">PROFILE COMPLETENESS</h2>
                    <span className="font-anton text-2xl text-[#8655FF]">{completenessPct}%</span>
                  </div>
                  <div className="w-full h-3 bg-[#F7F7F7] border border-[#111111] rounded-none overflow-hidden">
                    <div className="h-full bg-[#8655FF] transition-all" style={{ width: `${completenessPct}%` }} />
                  </div>
                  {missingItems.length > 0 ? (
                    <div className="space-y-1.5">
                      <p className="font-mono text-xs font-bold uppercase text-[#666666]">Missing items:</p>
                      <ul className="list-disc pl-5 font-sans text-sm text-[#111111] space-y-0.5">
                        {missingItems.map((m) => (
                          <li key={m.label}>{m.label}</li>
                        ))}
                      </ul>
                    </div>
                  ) : (
                    <p className="font-mono text-xs uppercase text-[#111111] bg-[#D7FF38] px-2.5 py-1.5 border border-[#111111] font-bold">
                      ALL KEY PROFILE ITEMS COMPLETE
                    </p>
                  )}
                </Card>

                <Card accent="mustard" className="space-y-3.5">
                  <h2 className="font-anton text-2xl uppercase text-[#111111]">PENDING ACTIONS &amp; NEXT STEPS</h2>
                  <div className="space-y-2">
                    {demoRequests.length > 0 && (
                      <button
                        type="button"
                        onClick={() => {
                          setSection('classes');
                          setClassTab('requests');
                        }}
                        className="w-full p-2.5 bg-[#F7F7F7] border border-[#111111] rounded-none flex items-center justify-between text-xs font-mono font-bold uppercase hover:bg-[#D7FF38]"
                      >
                        <span>Review {demoRequests.length} pending demo request(s)</span>
                        <span>→</span>
                      </button>
                    )}
                    {rejectedCerts.length > 0 && (
                      <button
                        type="button"
                        onClick={() => setSection('profile')}
                        className="w-full p-2.5 bg-[#111111] border border-[#111111] text-[#D7FF38] rounded-none flex items-center justify-between text-xs font-mono font-bold uppercase"
                      >
                        <span>Replace {rejectedCerts.length} rejected certificate(s)</span>
                        <span>→</span>
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => setShowUploadReelModal(true)}
                      className="w-full p-2.5 bg-[#F7F7F7] border border-[#111111] rounded-none flex items-center justify-between text-xs font-mono font-bold uppercase hover:bg-[#D7FF38]"
                    >
                      <span>Upload a short skill reel</span>
                      <span>→</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setSection('availability')}
                      className="w-full p-2.5 bg-[#F7F7F7] border border-[#111111] rounded-none flex items-center justify-between text-xs font-mono font-bold uppercase hover:bg-[#D7FF38]"
                    >
                      <span>Set availability &amp; pricing tiers</span>
                      <span>→</span>
                    </button>
                  </div>
                </Card>
              </div>

              {/* Quick Collapse Bar for Peer Verification, Skill Swaps & Latest Reviews */}
              <Card accent="default" padding="sm">
                <button
                  type="button"
                  onClick={() => setShowExtraOverview((p) => !p)}
                  className="w-full flex flex-wrap items-center justify-between gap-2 text-left py-1"
                >
                  <div>
                    <span className="font-mono text-xs font-bold uppercase text-[#111111]">
                      PEER EVALUATIONS ({pendingEvaluations.length}) • SKILL SWAPS ({skillExchanges.length}) • REVIEWS ({reviews.length})
                    </span>
                    <p className="font-sans text-xs text-[#666666]">
                      Expand to review community evaluations, two-way skill exchange proposals, or student reviews.
                    </p>
                  </div>
                  <span className="px-3 py-1 bg-[#111111] text-[#D7FF38] font-mono text-xs font-bold uppercase">
                    {showExtraOverview ? 'HIDE DETAILS −' : 'VIEW DETAILS +'}
                  </span>
                </button>
              </Card>

              {showExtraOverview && (
                <div className="space-y-6">
              {/* Reel Performance Card */}
              <Card accent="teacher" className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div className="space-y-1">
                  <h2 className="font-anton text-xl uppercase text-[#111111]">REEL PERFORMANCE</h2>
                  <p className="font-mono text-xs uppercase text-[#888888]">
                    {reels.length} REELS • {totalReelViews} VIEWS • {totalReelLikes} LIKES • {totalReelComments} COMMENTS
                  </p>
                </div>
                <div className="flex gap-2">
                  <Button type="button" variant="secondary" size="sm" onClick={() => setSection('reels')}>
                    Manage Reels
                  </Button>
                  <Link to="/showcase">
                    <Button type="button" variant="teacher" size="sm">
                      Open Reels Feed
                    </Button>
                  </Link>
                </div>
              </Card>

              {/* Category Peer Evaluation Queue (Shown ONLY to Verified Teachers with matching category applicants) */}
              {tp.verificationStatus === 'Verified' && pendingEvaluations.length > 0 && (
                <Card accent="mustard" className="space-y-4">
                  <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#E5E5E5] pb-3">
                    <div>
                      <h2 className="font-anton text-2xl uppercase text-[#111111] flex items-center gap-2">
                        <ShieldCheck className="w-5 h-5 text-[#8655FF]" />
                        CATEGORY PEER VERIFICATION QUEUE
                      </h2>
                      <p className="font-sans text-xs sm:text-sm text-[#555555]">
                        As a verified teacher in {tp.skills.join(', ')}, evaluate new applicants in your skill category before they earn the Verified badge.
                      </p>
                    </div>
                    <StatusPill status={`${pendingEvaluations.length} PENDING EVALUATION`} tone="pending" />
                  </div>

                  <div className="space-y-3">
                    {pendingEvaluations.map((app) => (
                      <div key={app.userId} className="p-4 bg-[#F7F7F7] border border-[#111111] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                        <div className="space-y-1">
                          <div className="flex flex-wrap items-center gap-2">
                            <strong className="font-sans text-sm text-[#111111]">{app.user.fullName}</strong>
                            <StatusPill status={app.verificationStatus} />
                          </div>
                          <p className="font-mono text-xs text-[#555555]">
                            Skills: {app.skills.join(', ')} • Skill Check:{' '}
                            {app.verificationBreakdown?.skillAssessment?.score || 0}% • Resume:{' '}
                            {app.resume?.fileName || 'Attached'}
                          </p>
                        </div>
                        <Button
                          type="button"
                          variant="teacher"
                          size="sm"
                          onClick={() => {
                            setEvalApplicant(app);
                            setEvalNotes(`Clear teaching demonstration and verified readiness in ${app.skills[0]}.`);
                            setEvalScore(90);
                          }}
                        >
                          Evaluate Applicant
                        </Button>
                      </div>
                    ))}
                  </div>
                </Card>
              )}

              {/* Reciprocal Skill Exchange Requests */}
              {skillExchanges.length > 0 && (
                <Card accent="teacher" className="space-y-3">
                  <h2 className="font-anton text-2xl uppercase text-[#111111] flex items-center gap-2">
                    <ArrowLeftRight className="w-5 h-5 text-[#8655FF]" />
                    SKILL EXCHANGE PROPOSALS ({skillExchanges.length})
                  </h2>
                  <div className="space-y-2.5">
                    {skillExchanges.map((sx) => {
                      const isIncoming = sx.toUserId === user.id;
                      return (
                        <div key={sx.id} className="p-3.5 bg-[#F7F7F7] border border-[#111111] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                          <div className="space-y-1">
                            <div className="flex flex-wrap items-center gap-2">
                              <span className="font-mono text-xs font-bold uppercase text-[#111111]">
                                {isIncoming ? sx.fromUserName : sx.toUserName}: {sx.offeredSkill} ↔ {sx.requestedSkill}
                              </span>
                              <StatusPill status={sx.status} />
                            </div>
                            <p className="font-mono text-[11px] text-[#666666]">{sx.proposedSchedule} • Online</p>
                            {sx.message && <p className="font-sans text-xs text-[#333333]">{sx.message}</p>}
                          </div>
                          <div className="flex flex-wrap gap-2">
                            {isIncoming && sx.status === 'Requested' && (
                              <>
                                <Button
                                  type="button"
                                  variant="teacher"
                                  size="sm"
                                  onClick={() => {
                                    storageService.updateSkillExchangeStatus(sx.id, 'Accepted');
                                    showToast('Skill exchange accepted!', 'success');
                                    loadData();
                                  }}
                                >
                                  Accept Swap
                                </Button>
                                <Button
                                  type="button"
                                  variant="danger"
                                  size="sm"
                                  onClick={() => {
                                    storageService.updateSkillExchangeStatus(sx.id, 'Declined');
                                    showToast('Skill exchange declined', 'info');
                                    loadData();
                                  }}
                                >
                                  Decline
                                </Button>
                              </>
                            )}
                            {sx.status === 'Accepted' && (
                              <Button
                                type="button"
                                variant="learner"
                                size="sm"
                                onClick={() => {
                                  storageService.updateSkillExchangeStatus(sx.id, 'Completed');
                                  showToast('Skill exchange completed!', 'success');
                                  loadData();
                                }}
                              >
                                Complete Swap
                              </Button>
                            )}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </Card>
              )}

              {/* Reviews Read-Only Card */}
              <Card className="space-y-4">
                <div className="flex items-center justify-between">
                  <h2 className="font-anton text-xl uppercase text-[#111111]">LATEST REVIEWS</h2>
                  <span className="inline-flex items-center gap-1 font-mono text-sm font-bold text-[#111111]">
                    <Star className="w-4 h-4 fill-[#8655FF] text-[#8655FF]" />
                    {ratingStats?.average || 0} ({ratingStats?.count || 0})
                  </span>
                </div>
                {reviews.length === 0 ? (
                  <p className="font-sans text-sm text-[#888888]">No student reviews yet.</p>
                ) : (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    {reviews.slice(0, 4).map((r) => (
                      <div key={r.id} className="p-3.5 bg-[#F7F7F7] border border-[#E5E5E5] rounded-none space-y-1">
                        <div className="flex justify-between font-mono text-xs text-[#111111]">
                          <strong>{r.learnerPublicName}</strong>
                          <span>{r.overallRating} ★ • {formatDateIST(r.createdAt)}</span>
                        </div>
                        <p className="font-sans text-xs text-[#888888]">{r.feedback}</p>
                      </div>
                    ))}
                  </div>
                )}
              </Card>
                </div>
              )}
            </div>
          )}

          {/* ======================== MY TEACHING PROFILE ======================== */}
          {section === 'profile' && (
            <div className="space-y-6">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <h2 className="font-anton text-3xl uppercase text-[#111111]">MY TEACHING PROFILE</h2>
                <Link to={`/teachers/${user.id}`}>
                  <Button type="button" variant="secondary" size="sm" icon={<ExternalLink className="w-4 h-4" />}>
                    See how learners see you
                  </Button>
                </Link>
              </div>

              <Card accent="teacher">
                <form onSubmit={handleSaveProfile} className="space-y-4">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <FormField label="Full Name (Shared)" htmlFor="tp-name" required>
                      <input
                        id="tp-name"
                        type="text"
                        value={editName}
                        onChange={(e) => setEditName(e.target.value)}
                        className="w-full px-3 py-2 min-h-[44px] bg-[#F7F7F7] border border-[#111111] rounded-none text-sm outline-none"
                      />
                    </FormField>
                    <FormField label="Phone (Shared)" htmlFor="tp-phone" required>
                      <input
                        id="tp-phone"
                        type="tel"
                        value={editPhone}
                        onChange={(e) => setEditPhone(e.target.value)}
                        className="w-full px-3 py-2 min-h-[44px] bg-[#F7F7F7] border border-[#111111] rounded-none text-sm outline-none"
                      />
                    </FormField>
                    <FormField label="Headline Title" htmlFor="tp-title">
                      <input
                        id="tp-title"
                        type="text"
                        value={editTitle}
                        onChange={(e) => setEditTitle(e.target.value)}
                        className="w-full px-3 py-2 min-h-[44px] bg-[#F7F7F7] border border-[#111111] rounded-none text-sm outline-none"
                      />
                    </FormField>
                    <FormField label="Location" htmlFor="tp-loc">
                      <input
                        id="tp-loc"
                        type="text"
                        value={editLocation}
                        onChange={(e) => setEditLocation(e.target.value)}
                        className="w-full px-3 py-2 min-h-[44px] bg-[#F7F7F7] border border-[#111111] rounded-none text-sm outline-none"
                      />
                    </FormField>
                  </div>

                  <FormField label="Bio" htmlFor="tp-bio">
                    <textarea
                      id="tp-bio"
                      rows={3}
                      maxLength={300}
                      value={editBio}
                      onChange={(e) => setEditBio(e.target.value)}
                      className="w-full p-3 bg-[#F7F7F7] border border-[#111111] rounded-none text-sm outline-none"
                    />
                  </FormField>

                  <div className="space-y-2">
                    <span className="font-mono text-xs font-bold uppercase text-[#111111] block">Available Days</span>
                    <div className="flex flex-wrap gap-2">
                      {DAYS_LIST.map((d) => {
                        const active = editDays.includes(d);
                        return (
                          <button
                            key={d}
                            type="button"
                            onClick={() =>
                              setEditDays((p) => (p.includes(d) ? p.filter((x) => x !== d) : [...p, d]))
                            }
                            className={`px-3 py-1.5 rounded-none border font-mono text-xs font-bold uppercase ${
                              active ? 'bg-[#8655FF] text-[#FFFFFF] border-[#111111]' : 'bg-[#F7F7F7] text-[#111111] border-[#E5E5E5] hover:border-[#111111]'
                            }`}
                          >
                            {d.slice(0, 3)}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                    <FormField label="Start Time" htmlFor="tp-st">
                      <input
                        id="tp-st"
                        type="time"
                        value={editStart}
                        onChange={(e) => setEditStart(e.target.value)}
                        className="w-full px-3 py-2 min-h-[44px] bg-[#F7F7F7] border border-[#111111] rounded-none font-mono text-sm outline-none"
                      />
                    </FormField>
                    <FormField label="End Time" htmlFor="tp-et">
                      <input
                        id="tp-et"
                        type="time"
                        value={editEnd}
                        onChange={(e) => setEditEnd(e.target.value)}
                        className="w-full px-3 py-2 min-h-[44px] bg-[#F7F7F7] border border-[#111111] rounded-none font-mono text-sm outline-none"
                      />
                    </FormField>
                    <FormField label="Teaching Mode">
                      <div className="w-full px-3 py-2.5 min-h-[44px] bg-[#D7FF38] border border-[#111111] rounded-none font-mono text-xs font-bold uppercase text-[#111111] flex items-center justify-between">
                        <span className="inline-flex items-center gap-2">
                          <Video className="w-4 h-4 text-[#111111]" />
                          <span>Online</span>
                        </span>
                        <CheckCircle2 className="w-4 h-4 text-[#111111]" />
                      </div>
                    </FormField>
                    <FormField label="Price Per Class (₹)" htmlFor="tp-ppc">
                      <input
                        id="tp-ppc"
                        type="number"
                        min={0}
                        max={100000}
                        value={editPricePerClass}
                        onChange={(e) => setEditPricePerClass(e.target.value)}
                        className="w-full px-3 py-2 min-h-[44px] bg-[#F7F7F7] border border-[#111111] rounded-none font-mono text-sm outline-none"
                      />
                    </FormField>
                    <FormField label="Monthly Fee (₹)" htmlFor="tp-mf">
                      <input
                        id="tp-mf"
                        type="number"
                        min={0}
                        max={100000}
                        value={editMonthlyFee}
                        onChange={(e) => setEditMonthlyFee(e.target.value)}
                        className="w-full px-3 py-2 min-h-[44px] bg-[#F7F7F7] border border-[#111111] rounded-none font-mono text-sm outline-none"
                      />
                    </FormField>
                    <div className="flex items-end pb-2">
                      <label className="flex items-center gap-2 cursor-pointer">
                        <input
                          type="checkbox"
                          checked={editHasDemo}
                          onChange={(e) => setEditHasDemo(e.target.checked)}
                          className="w-5 h-5 accent-[#8655FF]"
                        />
                        <span className="font-mono text-xs font-bold uppercase">Offer Free Demo</span>
                      </label>
                    </div>
                  </div>

                  {/* Skill Exchange Settings */}
                  <div className="p-4 bg-[#F7F7F7] border border-[#E5E5E5] space-y-2.5">
                    <label className="flex items-center gap-2 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={editOpenExchange}
                        onChange={(e) => setEditOpenExchange(e.target.checked)}
                        className="w-4 h-4 accent-[#8655FF]"
                      />
                      <span className="font-mono text-xs font-bold uppercase text-[#111111]">
                        Open to Reciprocal 1-on-1 Skill Exchange
                      </span>
                    </label>
                    {editOpenExchange && (
                      <div className="flex flex-wrap gap-1.5 pt-1">
                        {ALL_SKILLS_LIST.filter((s) => !tp.skills.includes(s)).map((sk) => {
                          const picked = editExchangeDesired.includes(sk);
                          return (
                            <button
                              key={sk}
                              type="button"
                              onClick={() =>
                                setEditExchangeDesired((p) => (p.includes(sk) ? p.filter((x) => x !== sk) : [...p, sk]))
                              }
                              className={`px-2.5 py-1 border font-mono text-[11px] font-bold uppercase ${
                                picked ? 'bg-[#D7FF38] text-[#111111] border-[#111111]' : 'bg-[#FFFFFF] text-[#555555] border-[#E5E5E5]'
                              }`}
                            >
                              {picked ? '✓ ' : '+ '}
                              {sk}
                            </button>
                          );
                        })}
                      </div>
                    )}
                  </div>

                  <Button type="submit" variant="teacher">
                    Save Teaching Profile
                  </Button>
                </form>
              </Card>

              {/* 4-Pillar Verification Breakdown */}
              <Card accent="mustard" className="space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#E5E5E5] pb-3">
                  <div>
                    <h3 className="font-anton text-2xl uppercase text-[#111111]">VERIFICATION BREAKDOWN</h3>
                    <p className="font-sans text-xs text-[#555555]">
                      Identity KYC, resume &amp; certificates, skill assessment, and category demo evaluation determine your verified status.
                    </p>
                  </div>
                  <StatusPill status={tp.verificationStatus} size="md" />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 text-xs font-mono">
                  <div className="p-3 bg-[#F7F7F7] border border-[#E5E5E5] space-y-1">
                    <span className="text-[#666666] block">1. IDENTITY KYC (DEMO)</span>
                    <StatusPill status={user.kycStatus} />
                  </div>
                  <div className="p-3 bg-[#F7F7F7] border border-[#E5E5E5] space-y-1">
                    <span className="text-[#666666] block">2. QUALIFICATIONS &amp; CV</span>
                    <StatusPill status={tp.verificationBreakdown?.qualifications || 'Pending Review'} />
                    {tp.resume && (
                      <span className="block text-[11px] text-[#111111] truncate pt-0.5">
                        <FileText className="w-3 h-3 inline mr-1 text-[#8655FF]" />
                        {tp.resume.fileName}
                      </span>
                    )}
                  </div>
                  <div className="p-3 bg-[#F7F7F7] border border-[#E5E5E5] space-y-1">
                    <span className="text-[#666666] block">3. SKILL ASSESSMENT</span>
                    <StatusPill
                      status={
                        tp.verificationBreakdown?.skillAssessment?.status === 'Passed'
                          ? `Passed (${tp.verificationBreakdown.skillAssessment.score}%)`
                          : 'Not Taken'
                      }
                    />
                  </div>
                  <div className="p-3 bg-[#F7F7F7] border border-[#E5E5E5] space-y-1">
                    <span className="text-[#666666] block">4. DEMO EVALUATION</span>
                    <StatusPill status={tp.verificationBreakdown?.demoEvaluation?.status || 'Pending Evaluation'} />
                  </div>
                </div>

                {tp.verificationBreakdown?.isNewSkillCategory && tp.verificationStatus !== 'Verified' && (
                  <div className="p-3 bg-[#D7FF38]/40 border border-[#111111] font-mono text-xs text-[#111111]">
                    <strong>New Skill Category Pending:</strong> First-time teachers in{' '}
                    {tp.verificationBreakdown.newSkillNames?.join(', ')} remain Pending until specialist evaluation is completed. AI upload screening alone does not grant verification.
                  </div>
                )}

                {/* Simulated Specialist Evaluation trigger strictly for Demo testing of Pending New-Category Teacher */}
                {tp.verificationBreakdown?.isNewSkillCategory && tp.verificationStatus !== 'Verified' && (
                  <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                    <span className="font-mono text-[11px] text-[#666666]">
                      Demo Admin Tool — test specialist completion for new skill category:
                    </span>
                    <Button
                      type="button"
                      variant="secondary"
                      size="sm"
                      onClick={() => {
                        storageService.submitVerificationEvaluation({
                          applicantUserId: user.id,
                          evaluatorName: 'SkillSync Specialist Panel (Demo)',
                          evaluatorCategory: tp.skills[0] || 'General',
                          decision: 'Passed',
                          score: 90,
                          notes: 'Demo specialist evaluation completed for new category.',
                        });
                        refreshUser();
                        loadData();
                        showToast('Specialist evaluation approved (Demo)', 'success');
                      }}
                    >
                      Simulate Specialist Evaluation Pass
                    </Button>
                  </div>
                )}
              </Card>

              {/* Certificate Manager */}
              <Card accent="teacher" className="space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <h3 className="font-anton text-2xl uppercase text-[#111111]">CERTIFICATES</h3>
                    <p className="font-mono text-xs text-[#888888]">
                      STATUS: <StatusPill status={tp.verificationStatus} className="ml-1" />
                    </p>
                  </div>
                  <Button
                    type="button"
                    variant="teacher"
                    size="sm"
                    onClick={() => {
                      setEditingCertId(null);
                      setCertName('');
                      setCertOrg('');
                      setCertDate('');
                      setCertFile(null);
                      setShowCertModal(true);
                    }}
                    icon={<Plus className="w-4 h-4" />}
                  >
                    Add Certificate
                  </Button>
                </div>

                {tp.certificates.length === 0 ? (
                  <p className="font-sans text-sm text-[#888888]">No certificates uploaded yet.</p>
                ) : (
                  <div className="space-y-3">
                    {tp.certificates.map((cert) => (
                      <div key={cert.id} className="p-4 bg-[#F7F7F7] border border-[#111111] rounded-none flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                        <div className="space-y-1">
                          <div className="flex items-center gap-2">
                            <strong className="font-sans text-sm text-[#111111]">{cert.name}</strong>
                            <StatusPill status={cert.status} />
                          </div>
                          <p className="font-mono text-xs text-[#888888]">
                            {cert.issuingOrganization} • {formatDateIST(cert.issueDate)} • {cert.fileName}
                          </p>
                          {cert.status === 'Rejected' && (
                            <p className="font-mono text-xs font-bold text-[#111111] bg-[#D7FF38] px-2 py-0.5 border border-[#111111]">
                              Reason: {cert.rejectionReason || 'Document is not clear.'}
                            </p>
                          )}
                        </div>
                        <div className="flex gap-2">
                          <Button
                            type="button"
                            variant="secondary"
                            size="sm"
                            onClick={() => {
                              setEditingCertId(cert.id);
                              setCertName(cert.name);
                              setCertOrg(cert.issuingOrganization);
                              setCertDate(cert.issueDate);
                              setCertType(cert.type);
                              setShowCertModal(true);
                            }}
                            icon={<RefreshCw className="w-3.5 h-3.5" />}
                          >
                            {cert.status === 'Rejected' ? 'Replace & Resubmit' : 'Replace'}
                          </Button>
                          <Button
                            type="button"
                            variant="danger"
                            size="sm"
                            onClick={() => setConfirmRemoveCertId(cert.id)}
                            icon={<Trash2 className="w-3.5 h-3.5" />}
                          >
                            Remove
                          </Button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </Card>
            </div>
          )}

          {/* ======================== MY CLASSES & DEMOS ======================== */}
          {section === 'classes' && (
            <div className="space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <h2 className="font-anton text-3xl uppercase text-[#111111]">SCHEDULE &amp; DEMO REQUESTS</h2>
                <Tabs
                  roleTheme="teacher"
                  activeTab={scheduleSubTab}
                  onChange={(id) => setScheduleSubTab(id as any)}
                  tabs={[
                    { id: 'schedule', label: 'Class Bookings & Reschedules' },
                    { id: 'demos', label: 'Free Demo Requests', count: demoRequests.length + upcomingDemos.length },
                  ]}
                />
              </div>

              {scheduleSubTab === 'schedule' ? (
                <TeacherModulesPanel user={user} onRefresh={loadData} controlledView="schedule" />
              ) : (
                <>
              <Tabs
                roleTheme="teacher"
                activeTab={classTab}
                onChange={(id) => setClassTab(id as any)}
                tabs={[
                  { id: 'requests', label: 'Demo Requests', count: demoRequests.length },
                  { id: 'upcoming', label: 'Upcoming Demos', count: upcomingDemos.length },
                  { id: 'completed', label: 'Completed Demos', count: completedDemos.length },
                ]}
              />

              {(() => {
                const list =
                  classTab === 'requests'
                    ? demoRequests
                    : classTab === 'upcoming'
                    ? upcomingDemos
                    : completedDemos;

                if (list.length === 0) {
                  return (
                    <EmptyState
                      title="No demo classes here"
                      description="New learner demo requests and scheduled sessions appear here."
                    />
                  );
                }

                return (
                  <div className="space-y-3">
                    {list.map((d) => (
                      <Card key={d.id} accent="teacher" padding="sm" className="space-y-3">
                        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                          <div className="space-y-1">
                            <div className="flex flex-wrap items-center gap-2">
                              <span className="font-sans font-bold text-base text-ink">
                                {d.skill} Demo — {d.learnerFirstName}
                              </span>
                              <StatusPill status={d.status} />
                            </div>
                            <p className="font-mono text-xs text-ink-muted">
                              {formatDateIST(d.scheduledDate)} • {d.timeSlot} • {d.mode}
                            </p>
                            {d.notes && (
                              <p className="font-sans text-xs text-ink/80">Goal: {d.notes}</p>
                            )}
                          </div>

                          <div className="flex flex-wrap gap-2">
                            {d.status === 'Requested' && (
                              <>
                                <Button
                                  type="button"
                                  variant="learner"
                                  size="sm"
                                  onClick={() => {
                                    storageService.updateDemoBookingStatus(d.id, 'accept');
                                    showToast('Demo accepted!', 'success');
                                    loadData();
                                  }}
                                  icon={<CheckCircle2 className="w-4 h-4" />}
                                >
                                  Accept
                                </Button>
                                <Button
                                  type="button"
                                  variant="secondary"
                                  size="sm"
                                  onClick={() => {
                                    setRescheduleTargetDemo(d);
                                    setReschedDate(d.scheduledDate);
                                    setReschedSlot(d.timeSlot);
                                  }}
                                  icon={<Clock className="w-4 h-4" />}
                                >
                                  Reschedule
                                </Button>
                                <Button
                                  type="button"
                                  variant="danger"
                                  size="sm"
                                  onClick={() => setRejectTargetDemo(d)}
                                  icon={<XCircle className="w-4 h-4" />}
                                >
                                  Reject
                                </Button>
                              </>
                            )}

                            {d.status === 'Accepted' && (
                              <>
                                <Button
                                  type="button"
                                  variant="teacher"
                                  size="sm"
                                  onClick={() => setActiveJoinDemo(d)}
                                  icon={<Video className="w-4 h-4" />}
                                >
                                  Join Demo
                                </Button>
                                <Button
                                  type="button"
                                  variant="learner"
                                  size="sm"
                                  onClick={() => {
                                    storageService.updateDemoBookingStatus(d.id, 'complete');
                                    showToast('Marked as completed', 'success');
                                    loadData();
                                  }}
                                >
                                  Complete Demo
                                </Button>
                              </>
                            )}
                          </div>
                        </div>
                      </Card>
                    ))}
                  </div>
                );
              })()}
                </>
              )}
            </div>
          )}

          {/* ======================== GROUP COHORTS ======================== */}
          {section === 'groups' && (
            <div className="space-y-5">
              <h2 className="font-anton text-3xl uppercase text-[#111111]">GROUP COHORTS &amp; DYNAMIC TIERS</h2>
              <TeacherModulesPanel user={user} onRefresh={loadData} controlledView="groups" />
            </div>
          )}

          {/* ======================== AVAILABILITY & PRICING TIERS ======================== */}
          {section === 'availability' && (
            <div className="space-y-5">
              <h2 className="font-anton text-3xl uppercase text-[#111111]">AVAILABILITY, BLOCKED DATES &amp; FEES</h2>
              <TeacherModulesPanel user={user} onRefresh={loadData} controlledView="availability" />
            </div>
          )}

          {/* ======================== POST-CLASS QUIZZES ======================== */}
          {section === 'quizzes' && (
            <div className="space-y-5">
              <h2 className="font-anton text-3xl uppercase text-[#111111]">POST-CLASS QUIZZES &amp; GRADING</h2>
              <TeacherModulesPanel user={user} onRefresh={loadData} controlledView="quizzes" />
            </div>
          )}

          {/* ======================== MY REELS ======================== */}
          {section === 'reels' && (
            <div className="space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h2 className="font-anton text-3xl uppercase text-[#111111]">MY REELS</h2>
                  <p className="font-mono text-xs uppercase text-[#888888]">
                    FOLLOWERS: {tp.followersCount} • TOTAL REELS: {reels.length}
                  </p>
                </div>
                <Button
                  type="button"
                  variant="teacher"
                  onClick={() => setShowUploadReelModal(true)}
                  icon={<Plus className="w-4 h-4" />}
                >
                  Upload Reel
                </Button>
              </div>

              {reels.length === 0 ? (
                <EmptyState
                  icon={<Film className="w-6 h-6 text-[#8655FF]" />}
                  title="No reels uploaded yet"
                  description="Upload a 60-second skill tip to attract new learners."
                  actionLabel="Upload Reel"
                  actionVariant="teacher"
                  onAction={() => setShowUploadReelModal(true)}
                />
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                  {reels.map((r) => (
                    <Card key={r.id} accent="teacher" padding="none" className="overflow-hidden flex flex-col justify-between">
                      <img src={r.thumbnailUrl} alt={r.title} className="w-full h-40 object-cover border-b border-[#111111] grayscale hover:grayscale-0 transition" />
                      <div className="p-4 space-y-2">
                        <h3 className="font-sans font-bold text-sm text-[#111111] line-clamp-1">{r.title}</h3>
                        <p className="font-mono text-xs uppercase text-[#888888]">
                          {r.views} VIEWS • {r.likesCount} LIKES • {r.comments?.length || 0} COMMENTS
                        </p>
                        <Button
                          type="button"
                          variant="danger"
                          size="sm"
                          className="w-full"
                          onClick={() => setConfirmDeleteReelId(r.id)}
                          icon={<Trash2 className="w-3.5 h-3.5" />}
                        >
                          Delete Reel
                        </Button>
                      </div>
                    </Card>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* ======================== MY STUDENTS & PROGRESS ======================== */}
          {section === 'students' && (
            <div className="space-y-5">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <h2 className="font-anton text-3xl uppercase text-[#111111]">MY STUDENTS &amp; PROGRESS</h2>
                <Tabs
                  roleTheme="teacher"
                  activeTab={studentsSubTab}
                  onChange={(id) => setStudentsSubTab(id as any)}
                  tabs={[
                    { id: 'plans', label: 'Monthly Students', count: subs.length },
                    { id: 'progress', label: 'Per-Learner Performance Logs' },
                  ]}
                />
              </div>

              {studentsSubTab === 'progress' ? (
                <TeacherModulesPanel user={user} onRefresh={loadData} controlledView="progress" />
              ) : (
                <>
              <div className="relative w-full sm:w-64">
                <Search className="w-4 h-4 text-[#8655FF] absolute left-3 top-3" />
                <input
                  type="text"
                  value={studentSearch}
                  onChange={(e) => setStudentSearch(e.target.value)}
                  placeholder="SEARCH STUDENT OR SKILL..."
                  className="w-full pl-9 pr-3 py-2 min-h-[44px] bg-[#F7F7F7] border border-[#111111] rounded-none font-mono text-xs uppercase outline-none"
                />
              </div>

              {filteredStudents.length === 0 ? (
                <EmptyState
                  title="No students found"
                  description="Learners who subscribe after a free demo appear here."
                />
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {filteredStudents.map((s) => {
                    const firstName = s.learnerName.split(' ')[0];
                    const pct = Math.min(100, Math.round((s.classesAttended / s.totalClassesGoal) * 100));
                    return (
                      <Card key={s.id} accent="teacher" className="space-y-3">
                        <div className="flex items-center justify-between">
                          <div>
                            <h3 className="font-sans font-bold text-base text-[#111111]">{firstName}</h3>
                            <p className="font-mono text-xs uppercase text-[#888888]">SKILL: {s.skill}</p>
                          </div>
                          <StatusPill status={s.status} />
                        </div>

                        <div className="space-y-1">
                          <div className="flex justify-between font-mono text-xs font-bold uppercase text-[#111111]">
                            <span>Progress</span>
                            <span>
                              {s.classesAttended} / {s.totalClassesGoal} CLASSES ({pct}%)
                            </span>
                          </div>
                          <div className="w-full h-2.5 bg-[#F7F7F7] border border-[#111111] rounded-none overflow-hidden">
                            <div className="h-full bg-[#8655FF]" style={{ width: `${pct}%` }} />
                          </div>
                          {s.progressNote && (
                            <p className="font-sans text-xs text-[#888888] pt-1">Note: {s.progressNote}</p>
                          )}
                        </div>

                        <Button
                          type="button"
                          variant="secondary"
                          size="sm"
                          onClick={() => {
                            setProgressSub(s);
                            setProgAttended(s.classesAttended);
                            setProgNote(s.progressNote || '');
                          }}
                        >
                          Update Progress
                        </Button>
                      </Card>
                    );
                  })}
                </div>
              )}
                </>
              )}
            </div>
          )}

          {/* ======================== EARNINGS & PAYOUTS ======================== */}
          {section === 'earnings' && earnings && (
            <div className="space-y-6">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <h2 className="font-anton text-3xl uppercase text-[#111111]">EARNINGS &amp; PAYOUTS</h2>
                <span className="px-3 py-1 bg-[#D7FF38] border border-[#111111] rounded-none font-mono text-[10px] font-bold uppercase text-[#111111]">
                  10% DEMO PLATFORM FEE INCLUDED IN NET
                </span>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-5 gap-3.5">
                <Card accent="teacher" padding="sm">
                  <span className="font-mono text-[10px] uppercase tracking-widest text-[#888888]">TOTAL NET EARNINGS</span>
                  <p className="font-anton text-2xl text-[#111111] mt-1">{formatCurrencyINR(earnings.totalNet)}</p>
                </Card>
                <Card accent="teacher" padding="sm">
                  <span className="font-mono text-[10px] uppercase tracking-widest text-[#888888]">ACTIVE SUBSCRIBERS</span>
                  <p className="font-anton text-2xl text-[#111111] mt-1">{earnings.activeSubscribersCount}</p>
                </Card>
                <Card accent="teacher" padding="sm">
                  <span className="font-mono text-[10px] uppercase tracking-widest text-[#888888]">THIS MONTH NET</span>
                  <p className="font-anton text-2xl text-[#111111] mt-1">{formatCurrencyINR(earnings.thisMonthNet)}</p>
                </Card>
                <Card accent="mustard" padding="sm">
                  <span className="font-mono text-[10px] uppercase tracking-widest text-[#888888]">PENDING PAYOUT</span>
                  <p className="font-anton text-2xl text-[#111111] mt-1">{formatCurrencyINR(earnings.pendingPayout)}</p>
                </Card>
                <Card accent="burgundy" padding="sm" className="col-span-2 sm:col-span-1">
                  <span className="font-mono text-[10px] uppercase tracking-widest text-[#888888]">NEXT PAYOUT</span>
                  <p className="font-mono text-xs font-bold text-[#111111] mt-2">
                    {formatDateIST(earnings.nextPayoutDate)}
                  </p>
                </Card>
              </div>

              {/* 6-Month Bar Chart */}
              <Card accent="teacher" className="space-y-4">
                <div className="flex items-center justify-between">
                  <h3 className="font-anton text-xl uppercase text-[#111111]">6-MONTH NET REVENUE</h3>
                  <span className="font-mono text-xs uppercase text-[#888888]">GROSS: {formatCurrencyINR(earnings.totalGross)}</span>
                </div>
                <div className="grid grid-cols-6 gap-3 items-end h-44 pt-4 px-2 bg-[#F7F7F7] border border-[#111111] rounded-none pb-3">
                  {earnings.monthlySeries.map((m) => {
                    const heightPct = m.netAmount > 0 ? Math.max(12, Math.round((m.netAmount / maxChartVal) * 100)) : 4;
                    return (
                      <div key={m.label} className="flex flex-col items-center justify-end h-full gap-1.5">
                        <span className="font-mono text-[10px] font-bold text-[#111111]">
                          {m.netAmount > 0 ? formatCurrencyINR(m.netAmount) : '₹0'}
                        </span>
                        <div
                          className="w-full max-w-[42px] bg-[#8655FF] border border-[#111111] rounded-none transition-all"
                          style={{ height: `${heightPct}%` }}
                        />
                        <span className="font-mono text-[11px] font-bold text-[#888888]">{m.label}</span>
                      </div>
                    );
                  })}
                </div>
              </Card>

              {/* Mock Bank Account Linking */}
              <Card accent="teacher" className="space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <h3 className="font-anton text-xl uppercase text-[#111111] flex items-center gap-2">
                      <Building2 className="w-5 h-5 text-[#8655FF]" />
                      PAYOUT BANK ACCOUNT
                    </h3>
                    <p className="font-sans text-xs text-[#888888]">Demo only – no real account is linked.</p>
                  </div>

                  {earnings.hasBankLinked && earnings.bankDetails ? (
                    <div className="flex gap-2">
                      <Button type="button" variant="secondary" size="sm" onClick={() => setShowBankModal(true)}>
                        Edit
                      </Button>
                      <Button
                        type="button"
                        variant="danger"
                        size="sm"
                        onClick={() => {
                          storageService.removeTeacherBankAccount(user.id);
                          refreshUser();
                          showToast('Bank account removed. Payouts on hold.', 'info');
                        }}
                      >
                        Remove
                      </Button>
                    </div>
                  ) : (
                    <Button type="button" variant="teacher" size="sm" onClick={() => setShowBankModal(true)}>
                      Link Bank Account
                    </Button>
                  )}
                </div>

                {earnings.bankDetails ? (
                  <div className="p-4 bg-[#F7F7F7] border border-[#111111] rounded-none font-mono text-xs space-y-1 text-[#111111]">
                    <p><strong className="text-[#888888]">HOLDER:</strong> {earnings.bankDetails.accountHolderName}</p>
                    <p><strong className="text-[#888888]">BANK:</strong> {earnings.bankDetails.bankName}</p>
                    <p><strong className="text-[#888888]">ACCOUNT:</strong> {earnings.bankDetails.maskedAccountNumber}</p>
                    <p><strong className="text-[#888888]">IFSC:</strong> {earnings.bankDetails.ifsc}</p>
                  </div>
                ) : (
                  <div className="p-3 bg-[#D7FF38] border border-[#111111] rounded-none font-mono text-xs font-bold uppercase text-[#111111]">
                    No bank account linked yet. Payouts stay <strong>On hold</strong> until linked.
                  </div>
                )}
              </Card>

              {/* Payout History */}
              <Card padding="none" className="overflow-hidden">
                <div className="p-4 bg-[#F7F7F7] border-b border-[#111111]">
                  <h3 className="font-anton text-xl uppercase text-[#111111]">PAYOUT HISTORY</h3>
                </div>
                {earnings.payoutHistory.length === 0 ? (
                  <div className="p-6 text-center font-sans text-sm text-[#888888]">No payouts yet.</div>
                ) : (
                  <div className="divide-y divide-[#E5E5E5]">
                    {earnings.payoutHistory.map((po) => (
                      <div key={po.id} className="p-4 flex flex-wrap items-center justify-between gap-3">
                        <div className="space-y-0.5 font-mono text-xs">
                          <p className="font-bold text-[#111111]">{formatDateIST(po.date)} • {po.reference}</p>
                          <p className="text-[#888888]">{po.maskedBank}</p>
                        </div>
                        <div className="flex items-center gap-3">
                          <span className="font-anton text-xl text-[#111111]">{formatCurrencyINR(po.amount)}</span>
                          <StatusPill status={po.status} />
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </Card>
            </div>
          )}
        </div>
      </div>

      {/* Upload Reel Modal */}
      {showUploadReelModal && (
        <ReelUploadModal
          isOpen={showUploadReelModal}
          onClose={() => setShowUploadReelModal(false)}
          onSuccess={loadData}
        />
      )}

      {/* Delete Reel Confirm */}
      <Modal
        isOpen={Boolean(confirmDeleteReelId)}
        onClose={() => setConfirmDeleteReelId(null)}
        title="Delete Reel?"
        maxWidth="sm"
      >
        <div className="space-y-4">
          <p className="font-sans text-sm text-ink">Are you sure you want to delete this reel?</p>
          <div className="flex justify-end gap-2">
            <Button type="button" variant="secondary" size="sm" onClick={() => setConfirmDeleteReelId(null)}>
              Cancel
            </Button>
            <Button
              type="button"
              variant="danger"
              size="sm"
              onClick={() => {
                if (confirmDeleteReelId) {
                  storageService.deleteReel(confirmDeleteReelId, user.id);
                  setConfirmDeleteReelId(null);
                  showToast('Reel deleted', 'info');
                  loadData();
                }
              }}
            >
              Delete
            </Button>
          </div>
        </div>
      </Modal>

      {/* Reject Demo Modal */}
      <Modal
        isOpen={Boolean(rejectTargetDemo)}
        onClose={() => setRejectTargetDemo(null)}
        title="Reject Demo Request"
        maxWidth="sm"
      >
        <div className="space-y-4">
          <p className="font-sans text-xs text-ink-muted">Optionally share a short reason with the learner:</p>
          <textarea
            rows={2}
            value={rejectReason}
            onChange={(e) => setRejectReason(e.target.value)}
            placeholder="e.g. Slot conflict this week..."
            className="w-full p-3 bg-[#F7F7F7] border border-[#111111] rounded-none text-sm outline-none"
          />
          <div className="flex justify-end gap-2">
            <Button type="button" variant="secondary" size="sm" onClick={() => setRejectTargetDemo(null)}>
              Cancel
            </Button>
            <Button
              type="button"
              variant="danger"
              size="sm"
              onClick={() => {
                if (rejectTargetDemo) {
                  storageService.updateDemoBookingStatus(rejectTargetDemo.id, 'reject', { reason: rejectReason });
                  setRejectTargetDemo(null);
                  setRejectReason('');
                  showToast('Demo rejected', 'info');
                  loadData();
                }
              }}
            >
              Confirm Reject
            </Button>
          </div>
        </div>
      </Modal>

      {/* Reschedule Demo Modal */}
      <Modal
        isOpen={Boolean(rescheduleTargetDemo)}
        onClose={() => setRescheduleTargetDemo(null)}
        title="Reschedule Demo"
        maxWidth="sm"
      >
        <div className="space-y-4">
          <FormField label="New Date" htmlFor="rs-date">
            <input
              id="rs-date"
              type="date"
              min={new Date().toISOString().split('T')[0]}
              value={reschedDate}
              onChange={(e) => setReschedDate(e.target.value)}
              className="w-full px-3 py-2 bg-[#F7F7F7] border border-[#111111] rounded-none text-sm outline-none"
            />
          </FormField>
          <FormField label="New Time Slot (IST)" htmlFor="rs-slot">
            <select
              id="rs-slot"
              value={reschedSlot}
              onChange={(e) => setReschedSlot(e.target.value)}
              className="w-full px-3 py-2 bg-[#F7F7F7] border border-[#111111] rounded-none font-mono text-xs font-bold outline-none"
            >
              <option value="10:00 AM - 10:30 AM IST">10:00 AM - 10:30 AM IST</option>
              <option value="11:00 AM - 11:30 AM IST">11:00 AM - 11:30 AM IST</option>
              <option value="05:00 PM - 05:30 PM IST">05:00 PM - 05:30 PM IST</option>
              <option value="07:00 PM - 07:30 PM IST">07:00 PM - 07:30 PM IST</option>
            </select>
          </FormField>
          <div className="flex justify-end gap-2">
            <Button type="button" variant="secondary" size="sm" onClick={() => setRescheduleTargetDemo(null)}>
              Cancel
            </Button>
            <Button
              type="button"
              variant="teacher"
              size="sm"
              onClick={() => {
                if (rescheduleTargetDemo && reschedDate) {
                  storageService.updateDemoBookingStatus(rescheduleTargetDemo.id, 'reschedule', {
                    suggestedDate: reschedDate,
                    suggestedTimeSlot: reschedSlot || '05:00 PM - 05:30 PM IST',
                  });
                  setRescheduleTargetDemo(null);
                  showToast('Reschedule sent to learner', 'success');
                  loadData();
                }
              }}
            >
              Send Proposal
            </Button>
          </div>
        </div>
      </Modal>

      {/* Join Demo Room Modal */}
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
              <p className="font-mono text-xs text-[#E5E5E5]">LEARNER: {activeJoinDemo.learnerFirstName}</p>
              <p className="font-mono text-xs text-[#8655FF]">{activeJoinDemo.meetingLink}</p>
            </div>
            <div className="flex justify-center gap-3">
              <Button type="button" variant="secondary" size="sm" onClick={() => setActiveJoinDemo(null)}>
                Leave
              </Button>
              <Button
                type="button"
                variant="teacher"
                size="sm"
                onClick={() => {
                  storageService.updateDemoBookingStatus(activeJoinDemo.id, 'complete');
                  setActiveJoinDemo(null);
                  showToast('Demo marked completed!', 'success');
                  loadData();
                }}
              >
                Complete Demo
              </Button>
            </div>
          </div>
        )}
      </Modal>

      {/* Update Student Progress Modal */}
      <Modal
        isOpen={Boolean(progressSub)}
        onClose={() => setProgressSub(null)}
        title="Update Student Progress"
        maxWidth="sm"
      >
        {progressSub && (
          <div className="space-y-4">
            <FormField label={`Classes Attended (of ${progressSub.totalClassesGoal})`} htmlFor="sp-att">
              <input
                id="sp-att"
                type="number"
                min={0}
                max={progressSub.totalClassesGoal}
                value={progAttended}
                onChange={(e) => setProgAttended(Number(e.target.value))}
                className="w-full px-3 py-2 bg-[#F7F7F7] border border-[#111111] rounded-none font-mono text-sm outline-none"
              />
            </FormField>
            <FormField label="Session Topic Covered (Logs to History)" htmlFor="sp-topic">
              <input
                id="sp-topic"
                type="text"
                value={progTopic}
                onChange={(e) => setProgTopic(e.target.value)}
                placeholder={`e.g. ${progressSub.skill} practice drill`}
                className="w-full px-3 py-2 bg-[#F7F7F7] border border-[#111111] rounded-none text-sm outline-none"
              />
            </FormField>
            <FormField label="Progress Note" htmlFor="sp-note">
              <textarea
                id="sp-note"
                rows={3}
                value={progNote}
                onChange={(e) => setProgNote(e.target.value)}
                className="w-full p-3 bg-[#F7F7F7] border border-[#111111] rounded-none text-sm outline-none"
              />
            </FormField>
            <div className="flex justify-end gap-2">
              <Button type="button" variant="secondary" size="sm" onClick={() => setProgressSub(null)}>
                Cancel
              </Button>
              <Button
                type="button"
                variant="teacher"
                size="sm"
                onClick={() => {
                  storageService.updateStudentProgress(progressSub.id, progAttended, progNote, progTopic, 'teacher');
                  setProgressSub(null);
                  setProgTopic('');
                  showToast('Progress updated', 'success');
                  loadData();
                }}
              >
                Save Progress
              </Button>
            </div>
          </div>
        )}
      </Modal>

      {/* Category Peer Demo Evaluation Modal */}
      <Modal
        isOpen={Boolean(evalApplicant)}
        onClose={() => setEvalApplicant(null)}
        title={`Evaluate Applicant: ${evalApplicant?.user.fullName || ''}`}
        maxWidth="md"
      >
        {evalApplicant && (
          <div className="space-y-4">
            <div className="p-3.5 bg-[#F7F7F7] border border-[#111111] font-mono text-xs space-y-1">
              <p><strong>Applicant:</strong> {evalApplicant.user.fullName}</p>
              <p><strong>Skills:</strong> {evalApplicant.skills.join(', ')}</p>
              <p><strong>KYC:</strong> {evalApplicant.kycStatus} • <strong>Skill Score:</strong> {evalApplicant.verificationBreakdown?.skillAssessment?.score || 0}%</p>
              <p><strong>Certificates:</strong> {evalApplicant.certificates.map((c) => `${c.name} (${c.status})`).join(', ') || 'None'}</p>
            </div>

            <FormField label="Demo Teaching Score (%)" htmlFor="ev-score">
              <input
                id="ev-score"
                type="number"
                min={0}
                max={100}
                value={evalScore}
                onChange={(e) => setEvalScore(Number(e.target.value))}
                className="w-full px-3 py-2 bg-[#F7F7F7] border border-[#111111] rounded-none font-mono text-sm outline-none"
              />
            </FormField>

            <FormField label="Evaluation Feedback Notes" htmlFor="ev-notes">
              <textarea
                id="ev-notes"
                rows={3}
                value={evalNotes}
                onChange={(e) => setEvalNotes(e.target.value)}
                className="w-full p-3 bg-[#F7F7F7] border border-[#111111] rounded-none text-sm outline-none"
              />
            </FormField>

            <div className="flex flex-wrap justify-end gap-2">
              <Button
                type="button"
                variant="danger"
                size="sm"
                onClick={() => {
                  storageService.submitVerificationEvaluation({
                    applicantUserId: evalApplicant.userId,
                    evaluatorId: user.id,
                    evaluatorName: user.fullName,
                    evaluatorCategory: tp.skills[0] || 'Category Reviewer',
                    decision: 'Needs Improvement',
                    score: Math.min(69, evalScore),
                    notes: evalNotes,
                  });
                  setEvalApplicant(null);
                  showToast('Evaluation feedback sent to applicant', 'info');
                  loadData();
                }}
              >
                Request Improvement
              </Button>
              <Button
                type="button"
                variant="teacher"
                size="sm"
                onClick={() => {
                  storageService.submitVerificationEvaluation({
                    applicantUserId: evalApplicant.userId,
                    evaluatorId: user.id,
                    evaluatorName: user.fullName,
                    evaluatorCategory: tp.skills[0] || 'Category Reviewer',
                    decision: 'Passed',
                    score: Math.max(70, evalScore),
                    notes: evalNotes,
                  });
                  setEvalApplicant(null);
                  showToast('Applicant approved and marked Verified!', 'success');
                  loadData();
                }}
              >
                Approve Demo &amp; Verify
              </Button>
            </div>
          </div>
        )}
      </Modal>

      {/* Add/Replace Certificate Modal */}
      <Modal
        isOpen={showCertModal}
        onClose={() => setShowCertModal(false)}
        title={editingCertId ? 'Replace Certificate' : 'Add Certificate'}
        maxWidth="md"
      >
        <form onSubmit={handleSaveCert} className="space-y-4">
          <FormField label="Certificate Name" htmlFor="cm-name" required>
            <input
              id="cm-name"
              type="text"
              value={certName}
              onChange={(e) => setCertName(e.target.value)}
              className="w-full px-3 py-2 bg-[#F7F7F7] border border-[#111111] rounded-none text-sm outline-none"
            />
          </FormField>
          <FormField label="Issuing Organization" htmlFor="cm-org" required>
            <input
              id="cm-org"
              type="text"
              value={certOrg}
              onChange={(e) => setCertOrg(e.target.value)}
              className="w-full px-3 py-2 bg-[#F7F7F7] border border-[#111111] rounded-none text-sm outline-none"
            />
          </FormField>
          <div className="grid grid-cols-2 gap-3">
            <FormField label="Issue Date" htmlFor="cm-date" required>
              <input
                id="cm-date"
                type="date"
                max={new Date().toISOString().split('T')[0]}
                value={certDate}
                onChange={(e) => setCertDate(e.target.value)}
                className="w-full px-3 py-2 bg-[#F7F7F7] border border-[#111111] rounded-none text-sm outline-none"
              />
            </FormField>
            <FormField label="Type" htmlFor="cm-type">
              <select
                id="cm-type"
                value={certType}
                onChange={(e) => setCertType(e.target.value)}
                className="w-full px-3 py-2 bg-[#F7F7F7] border border-[#111111] rounded-none font-mono text-xs font-bold uppercase outline-none"
              >
                {CERT_TYPES.map((t) => (
                  <option key={t} value={t}>
                    {t}
                  </option>
                ))}
              </select>
            </FormField>
          </div>
          <FileUpload
            label="Certificate File *"
            accept=".pdf,.jpg,.jpeg,.png"
            allowedMimePrefixes={['application/pdf', 'image/jpeg', 'image/png']}
            allowedExtensionsLabel="PDF, JPG or PNG"
            maxSizeMB={5}
            value={certFile}
            onChange={setCertFile}
            compact
          />
          <div className="flex justify-end gap-2">
            <Button type="button" variant="secondary" size="sm" onClick={() => setShowCertModal(false)}>
              Cancel
            </Button>
            <Button type="submit" variant="teacher" size="sm">
              Save Certificate
            </Button>
          </div>
        </form>
      </Modal>

      {/* Confirm Remove Certificate */}
      <Modal
        isOpen={Boolean(confirmRemoveCertId)}
        onClose={() => setConfirmRemoveCertId(null)}
        title="Remove Certificate?"
        maxWidth="sm"
      >
        <div className="space-y-4">
          <p className="font-sans text-sm text-[#111111]">Are you sure you want to remove this certificate?</p>
          <div className="flex justify-end gap-2">
            <Button type="button" variant="secondary" size="sm" onClick={() => setConfirmRemoveCertId(null)}>
              Cancel
            </Button>
            <Button
              type="button"
              variant="danger"
              size="sm"
              onClick={() => {
                if (confirmRemoveCertId) {
                  storageService.removeTeacherCertificate(user.id, confirmRemoveCertId);
                  refreshUser();
                  setConfirmRemoveCertId(null);
                  showToast('Certificate removed', 'info');
                }
              }}
            >
              Remove
            </Button>
          </div>
        </div>
      </Modal>

      {/* Bank Account Link Modal */}
      <Modal
        isOpen={showBankModal}
        onClose={() => setShowBankModal(false)}
        title="Link Demo Payout Bank Account"
        maxWidth="md"
      >
        <form onSubmit={handleSaveBank} className="space-y-4">
          <p className="font-mono text-xs text-[#111111] bg-[#D7FF38] p-2.5 rounded-none border border-[#111111]">
            Demo only – no real account is linked. Only the last 4 digits are saved.
          </p>
          {bankError && (
            <p role="alert" className="font-mono text-xs font-bold text-[#111111] bg-[#F7F7F7] border border-[#111111] px-2.5 py-1.5">
              {bankError}
            </p>
          )}
          <FormField label="Account Holder Name" htmlFor="bk-hold" required>
            <input
              id="bk-hold"
              type="text"
              value={bankHolder}
              onChange={(e) => setBankHolder(e.target.value)}
              className="w-full px-3 py-2 bg-[#F7F7F7] border border-[#111111] rounded-none text-sm outline-none"
            />
          </FormField>
          <FormField label="Bank Name" htmlFor="bk-name" required>
            <select
              id="bk-name"
              value={bankName}
              onChange={(e) => setBankName(e.target.value)}
              className="w-full px-3 py-2 bg-[#F7F7F7] border border-[#111111] rounded-none font-mono text-xs font-bold outline-none"
            >
              <option value="HDFC Bank">HDFC Bank</option>
              <option value="ICICI Bank">ICICI Bank</option>
              <option value="State Bank of India">State Bank of India</option>
              <option value="Axis Bank">Axis Bank</option>
            </select>
          </FormField>
          <FormField label="Demo Account Number (Masked immediately)" htmlFor="bk-num" required>
            <input
              id="bk-num"
              type="text"
              inputMode="numeric"
              value={bankAccNum}
              onChange={(e) => setBankAccNum(e.target.value.replace(/\D/g, '').slice(0, 16))}
              placeholder="e.g. 1234567890"
              className="w-full px-3 py-2 bg-[#F7F7F7] border border-[#111111] rounded-none font-mono text-sm outline-none"
            />
          </FormField>
          <FormField label="IFSC Code" htmlFor="bk-ifsc" required>
            <input
              id="bk-ifsc"
              type="text"
              value={bankIfsc}
              onChange={(e) => setBankIfsc(e.target.value.toUpperCase())}
              placeholder="e.g. HDFC0001234"
              className="w-full px-3 py-2 bg-[#F7F7F7] border border-[#111111] rounded-none font-mono text-sm uppercase outline-none"
            />
          </FormField>
          <div className="flex justify-end gap-2">
            <Button type="button" variant="secondary" size="sm" onClick={() => setShowBankModal(false)}>
              Cancel
            </Button>
            <Button type="submit" variant="teacher" size="sm">
              Link Demo Account
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
};
