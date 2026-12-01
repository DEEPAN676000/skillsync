import React, { useState, useEffect, useMemo } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  LayoutDashboard,
  User as UserIcon,
  Calendar,
  Film,
  Users,
  IndianRupee,
  Bell,
  Award,
  Radio,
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
} from 'lucide-react';
import { useAuth } from '../context/AuthContext.js';
import { useNotifications } from '../context/NotificationContext.js';
import { useToast } from '../context/ToastContext.js';
import storageService from '../services/storageService.js';
import {
  DemoSessionBooking,
  MonthlySubscription,
  ReelItem,
  TeacherCertificate,
  TeacherReviewRecord,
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

type TeacherSection = 'overview' | 'profile' | 'certificates' | 'classes' | 'reels' | 'students' | 'earnings';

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
  const { user, refreshUser } = useAuth();
  const { unreadCount } = useNotifications();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const [section, setSection] = useState<TeacherSection>('overview');
  const [classTab, setClassTab] = useState<'requests' | 'upcoming' | 'completed'>('requests');
  const [studentSearch, setStudentSearch] = useState('');

  const [demos, setDemos] = useState<DemoSessionBooking[]>([]);
  const [subs, setSubs] = useState<MonthlySubscription[]>([]);
  const [reels, setReels] = useState<ReelItem[]>([]);
  const [reviews, setReviews] = useState<TeacherReviewRecord[]>([]);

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

  // Profile Edit State
  const [editName, setEditName] = useState('');
  const [editPhone, setEditPhone] = useState('');
  const [editLocation, setEditLocation] = useState('');
  const [editTitle, setEditTitle] = useState('');
  const [editBio, setEditBio] = useState('');
  const [editMode, setEditMode] = useState<'Online' | 'Offline' | 'Both'>('Online');
  const [editDays, setEditDays] = useState<string[]>([]);
  const [editStart, setEditStart] = useState('10:00');
  const [editEnd, setEditEnd] = useState('19:00');
  const [editPricePerClass, setEditPricePerClass] = useState('600');
  const [editMonthlyFee, setEditMonthlyFee] = useState('1800');
  const [editHasDemo, setEditHasDemo] = useState(true);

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
      setEditMode(tp.mode);
      setEditDays(tp.availableDays || []);
      setEditStart(tp.startTime || '10:00');
      setEditEnd(tp.endTime || '19:00');
      setEditPricePerClass(String(tp.pricePerClass));
      setEditMonthlyFee(String(tp.monthlyFee));
      setEditHasDemo(tp.hasFreeDemo);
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
    const aiCheck = storageService.generateCertificateAICheck(certFile.fileName, certFile.fileSize);

    if (editingCertId) {
      storageService.replaceTeacherCertificate(user.id, editingCertId, {
        name: certName.trim(),
        issuingOrganization: certOrg.trim(),
        issueDate: certDate,
        type: certType,
        fileName: certFile.fileName,
        status,
        aiCheck,
        rejectionReason: isRejectedTest ? 'Document is not clear.' : undefined,
      });
      if (!isRejectedTest) {
        const targetId = editingCertId;
        setTimeout(() => {
          storageService.updateCertificateForTeacher(user.id, targetId, 'Under Review');
          refreshUser();
        }, 1200);
        setTimeout(() => {
          storageService.updateCertificateForTeacher(user.id, targetId, 'Verified');
          refreshUser();
        }, 3000);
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
        aiCheck,
        rejectionReason: isRejectedTest ? 'Document is not clear.' : undefined,
        uploadedAt: new Date().toISOString(),
      });
      if (!isRejectedTest) {
        setTimeout(() => {
          storageService.updateCertificateForTeacher(user.id, id, 'Under Review');
          refreshUser();
        }, 1200);
        setTimeout(() => {
          storageService.updateCertificateForTeacher(user.id, id, 'Verified');
          refreshUser();
        }, 3000);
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

  const navItems: Array<{ id: TeacherSection | string; label: string; icon: React.ReactNode; route?: string }> = [
    { id: 'overview', label: 'Overview', icon: <LayoutDashboard className="w-4 h-4" /> },
    { id: 'profile', label: 'My Teaching Profile', icon: <UserIcon className="w-4 h-4" /> },
    { id: 'certificates', label: 'Certificate Status', icon: <Award className="w-4 h-4" /> },
    { id: 'classes', label: 'My Classes', icon: <Calendar className="w-4 h-4" /> },
    { id: 'reels', label: 'My Reels', icon: <Film className="w-4 h-4" /> },
    { id: 'live', label: 'Live Sessions', icon: <Radio className="w-4 h-4" />, route: '/live' },
    { id: 'students', label: 'My Students', icon: <Users className="w-4 h-4" /> },
    { id: 'earnings', label: 'Earnings', icon: <IndianRupee className="w-4 h-4" /> },
    { id: 'notif', label: 'Notifications', icon: <Bell className="w-4 h-4" />, route: '/notifications' },
  ];

  const maxChartVal = Math.max(1000, ...(earnings?.monthlySeries.map((m) => m.netAmount) || [1000]));

  return (
    <div className="min-h-screen bg-cream pb-20 md:pb-12">
      {/* Top Terracotta Teacher Header */}
      <div className="bg-terracotta text-softwhite border-b-2 border-ink py-6 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <img
              src={user.avatar}
              alt={user.fullName}
              className="w-14 h-14 rounded-2xl border-2 border-ink object-cover"
            />
            <div>
              <div className="flex flex-wrap items-center gap-2 mb-1">
                <span className="px-2.5 py-0.5 bg-burgundy text-softwhite border border-ink rounded-full font-mono text-[10px] font-bold uppercase">
                  Teacher Dashboard
                </span>
                <StatusPill status={tp.verificationStatus} />
              </div>
              <h1 className="font-bungee text-2xl sm:text-3xl text-softwhite">
                {user.fullName.toUpperCase()}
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
              variant="primary"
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
        <div className="bg-[#FEF3C7] border-b-2 border-ink px-4 py-3">
          <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-between gap-2 font-sans text-xs sm:text-sm text-ink">
            <div className="flex items-center gap-2">
              <AlertCircle className="w-4 h-4 text-[#92400E] shrink-0" />
              <span>
                <strong>Status: {tp.verificationStatus}.</strong> Your profile is visible but shows 'Verification in progress'. Complete KYC and verify at least one certificate for the Verified Teacher badge.
              </span>
            </div>
            <button
              type="button"
              onClick={() => setSection('profile')}
              className="font-mono text-xs font-bold uppercase text-burgundy underline"
            >
              Complete Verification →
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
                    if (item.route) {
                      navigate(item.route);
                    } else {
                      setSection(item.id as TeacherSection);
                    }
                  }}
                  className={`w-full flex items-center justify-between px-3.5 py-2.5 min-h-[44px] rounded-xl font-mono text-xs font-bold uppercase transition text-left ${
                    active
                      ? 'bg-terracotta text-softwhite border-2 border-ink shadow-brutal-sm'
                      : 'text-ink hover:bg-cream'
                  }`}
                >
                  <span className="flex items-center gap-2.5">
                    {item.icon}
                    <span>{item.label}</span>
                  </span>
                  {item.id === 'notif' && unreadCount > 0 && (
                    <span className="px-1.5 py-0.5 bg-burgundy text-softwhite rounded-full text-[10px] border border-ink">
                      {unreadCount}
                    </span>
                  )}
                  {item.id === 'classes' && demoRequests.length > 0 && (
                    <span className="px-1.5 py-0.5 bg-mustard text-ink rounded-full text-[10px] border border-ink">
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
              .filter((i) => !i.route)
              .map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setSection(item.id as TeacherSection)}
                  className={`px-3.5 py-2 min-h-[44px] rounded-xl border-2 font-mono text-xs font-bold uppercase shrink-0 ${
                    section === item.id
                      ? 'bg-terracotta text-softwhite border-ink'
                      : 'bg-softwhite text-ink border-ink/30'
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
                  <span className="font-mono text-[10px] uppercase text-ink-muted">Total Students</span>
                  <p className="font-bungee text-2xl text-ink mt-1">{subs.length}</p>
                </Card>
                <Card accent="teacher" padding="sm">
                  <span className="font-mono text-[10px] uppercase text-ink-muted">Active Students</span>
                  <p className="font-bungee text-2xl text-ink mt-1">
                    {subs.filter((s) => s.status === 'Active').length}
                  </p>
                </Card>
                <Card accent="teacher" padding="sm">
                  <span className="font-mono text-[10px] uppercase text-ink-muted">Upcoming</span>
                  <p className="font-bungee text-2xl text-ink mt-1">{upcomingDemos.length}</p>
                </Card>
                <Card accent="mustard" padding="sm">
                  <span className="font-mono text-[10px] uppercase text-ink-muted">Demo Requests</span>
                  <p className="font-bungee text-2xl text-ink mt-1">{demoRequests.length}</p>
                </Card>
                <Card accent="burgundy" padding="sm" className="col-span-2 sm:col-span-1">
                  <span className="font-mono text-[10px] uppercase text-ink-muted">Monthly Net</span>
                  <p className="font-bungee text-2xl text-ink mt-1">
                    {formatCurrencyINR(earnings?.thisMonthNet || 0)}
                  </p>
                </Card>
              </div>

              {/* Profile Completeness + What To Do Next */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <Card accent="teacher" className="space-y-4">
                  <div className="flex items-center justify-between">
                    <h2 className="font-bungee text-lg text-ink">Profile Completeness</h2>
                    <span className="font-bungee text-xl text-terracotta-dark">{completenessPct}%</span>
                  </div>
                  <div className="w-full h-3 bg-cream-dark border border-ink rounded-full overflow-hidden">
                    <div className="h-full bg-terracotta transition-all" style={{ width: `${completenessPct}%` }} />
                  </div>
                  {missingItems.length > 0 ? (
                    <div className="space-y-1">
                      <p className="font-mono text-xs font-bold uppercase text-ink-muted">Missing items:</p>
                      <ul className="list-disc pl-5 font-sans text-xs text-ink">
                        {missingItems.map((m) => (
                          <li key={m.label}>{m.label}</li>
                        ))}
                      </ul>
                    </div>
                  ) : (
                    <p className="font-sans text-xs text-[#166534] font-bold">
                      All key profile items complete!
                    </p>
                  )}
                </Card>

                <Card accent="mustard" className="space-y-3">
                  <h2 className="font-bungee text-lg text-ink">Pending Actions & Next Steps</h2>
                  <div className="space-y-2">
                    {demoRequests.length > 0 && (
                      <button
                        type="button"
                        onClick={() => {
                          setSection('classes');
                          setClassTab('requests');
                        }}
                        className="w-full p-2.5 bg-cream border border-ink rounded-xl flex items-center justify-between text-xs font-mono font-bold hover:bg-mustard/40"
                      >
                        <span>Review {demoRequests.length} pending demo request(s)</span>
                        <span>→</span>
                      </button>
                    )}
                    {rejectedCerts.length > 0 && (
                      <button
                        type="button"
                        onClick={() => setSection('profile')}
                        className="w-full p-2.5 bg-red-50 border border-red-700 text-red-900 rounded-xl flex items-center justify-between text-xs font-mono font-bold"
                      >
                        <span>Replace {rejectedCerts.length} rejected certificate(s)</span>
                        <span>→</span>
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => setShowUploadReelModal(true)}
                      className="w-full p-2.5 bg-cream border border-ink rounded-xl flex items-center justify-between text-xs font-mono font-bold hover:bg-terracotta/20"
                    >
                      <span>Upload a short skill reel</span>
                      <span>→</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setSection('profile')}
                      className="w-full p-2.5 bg-cream border border-ink rounded-xl flex items-center justify-between text-xs font-mono font-bold hover:bg-terracotta/20"
                    >
                      <span>Set availability & fees</span>
                      <span>→</span>
                    </button>
                  </div>
                </Card>
              </div>

              {/* Reviews Read-Only Card */}
              <Card className="space-y-4">
                <div className="flex items-center justify-between">
                  <h2 className="font-bungee text-xl text-ink">LATEST REVIEWS</h2>
                  <span className="inline-flex items-center gap-1 font-mono text-sm font-bold">
                    <Star className="w-4 h-4 fill-mustard text-ink" />
                    {ratingStats?.average || 0} ({ratingStats?.count || 0})
                  </span>
                </div>
                {reviews.length === 0 ? (
                  <p className="font-sans text-sm text-ink-muted">No student reviews yet.</p>
                ) : (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    {reviews.slice(0, 4).map((r) => (
                      <div key={r.id} className="p-3.5 bg-cream border border-ink/30 rounded-xl space-y-1">
                        <div className="flex justify-between font-mono text-xs">
                          <strong>{r.learnerPublicName}</strong>
                          <span>{r.overallRating} ★ • {formatDateIST(r.createdAt)}</span>
                        </div>
                        <p className="font-sans text-xs text-ink/85">{r.feedback}</p>
                      </div>
                    ))}
                  </div>
                )}
              </Card>
            </div>
          )}

          {/* ======================== MY TEACHING PROFILE ======================== */}
          {section === 'profile' && (
            <div className="space-y-6">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <h2 className="font-bungee text-2xl text-ink">MY TEACHING PROFILE</h2>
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
                        className="w-full px-3 py-2 min-h-[44px] bg-cream border-2 border-ink rounded-xl text-sm"
                      />
                    </FormField>
                    <FormField label="Phone (Shared)" htmlFor="tp-phone" required>
                      <input
                        id="tp-phone"
                        type="tel"
                        value={editPhone}
                        onChange={(e) => setEditPhone(e.target.value)}
                        className="w-full px-3 py-2 min-h-[44px] bg-cream border-2 border-ink rounded-xl text-sm"
                      />
                    </FormField>
                    <FormField label="Headline Title" htmlFor="tp-title">
                      <input
                        id="tp-title"
                        type="text"
                        value={editTitle}
                        onChange={(e) => setEditTitle(e.target.value)}
                        className="w-full px-3 py-2 min-h-[44px] bg-cream border-2 border-ink rounded-xl text-sm"
                      />
                    </FormField>
                    <FormField label="Location" htmlFor="tp-loc">
                      <input
                        id="tp-loc"
                        type="text"
                        value={editLocation}
                        onChange={(e) => setEditLocation(e.target.value)}
                        className="w-full px-3 py-2 min-h-[44px] bg-cream border-2 border-ink rounded-xl text-sm"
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
                      className="w-full p-3 bg-cream border-2 border-ink rounded-xl text-sm"
                    />
                  </FormField>

                  <div className="space-y-2">
                    <span className="font-mono text-xs font-bold uppercase text-ink block">Available Days</span>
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
                            className={`px-3 py-1.5 rounded-xl border-2 font-mono text-xs font-bold ${
                              active ? 'bg-terracotta text-softwhite border-ink' : 'bg-cream text-ink border-ink/30'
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
                        className="w-full px-3 py-2 min-h-[44px] bg-cream border-2 border-ink rounded-xl font-mono text-sm"
                      />
                    </FormField>
                    <FormField label="End Time" htmlFor="tp-et">
                      <input
                        id="tp-et"
                        type="time"
                        value={editEnd}
                        onChange={(e) => setEditEnd(e.target.value)}
                        className="w-full px-3 py-2 min-h-[44px] bg-cream border-2 border-ink rounded-xl font-mono text-sm"
                      />
                    </FormField>
                    <FormField label="Teaching Mode" htmlFor="tp-mode">
                      <select
                        id="tp-mode"
                        value={editMode}
                        onChange={(e) => setEditMode(e.target.value as any)}
                        className="w-full px-3 py-2 min-h-[44px] bg-cream border-2 border-ink rounded-xl text-sm"
                      >
                        <option value="Online">Online</option>
                        <option value="Offline">Offline</option>
                        <option value="Both">Both</option>
                      </select>
                    </FormField>
                    <FormField label="Price Per Class (₹)" htmlFor="tp-ppc">
                      <input
                        id="tp-ppc"
                        type="number"
                        min={0}
                        max={100000}
                        value={editPricePerClass}
                        onChange={(e) => setEditPricePerClass(e.target.value)}
                        className="w-full px-3 py-2 min-h-[44px] bg-cream border-2 border-ink rounded-xl font-mono text-sm"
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
                        className="w-full px-3 py-2 min-h-[44px] bg-cream border-2 border-ink rounded-xl font-mono text-sm"
                      />
                    </FormField>
                    <div className="flex items-end pb-2">
                      <label className="flex items-center gap-2 cursor-pointer">
                        <input
                          type="checkbox"
                          checked={editHasDemo}
                          onChange={(e) => setEditHasDemo(e.target.checked)}
                          className="w-5 h-5 accent-[#D98778]"
                        />
                        <span className="font-mono text-xs font-bold uppercase">Offer Free Demo</span>
                      </label>
                    </div>
                  </div>

                  <Button type="submit" variant="teacher">
                    Save Teaching Profile
                  </Button>
                </form>
              </Card>

              {/* Certificate Manager */}
              <Card accent="teacher" className="space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <h3 className="font-bungee text-xl text-ink">CERTIFICATES</h3>
                    <p className="font-sans text-xs text-ink-muted">
                      Status: <StatusPill status={tp.verificationStatus} className="ml-1" />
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
                  <p className="font-sans text-sm text-ink-muted">No certificates uploaded yet.</p>
                ) : (
                  <div className="space-y-3">
                    {tp.certificates.map((cert) => (
                      <div key={cert.id} className="p-4 bg-cream border-2 border-ink rounded-xl flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                        <div className="space-y-1">
                          <div className="flex items-center gap-2">
                            <strong className="font-sans text-sm text-ink">{cert.name}</strong>
                            <StatusPill status={cert.status} />
                          </div>
                          <p className="font-mono text-xs text-ink-muted">
                            {cert.issuingOrganization} • {formatDateIST(cert.issueDate)} • {cert.fileName}
                          </p>
                          {cert.status === 'Rejected' && (
                            <p className="font-sans text-xs font-semibold text-red-700">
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

          {/* ======================== MY CLASSES (DEMOS) ======================== */}
          {section === 'classes' && (
            <div className="space-y-5">
              <h2 className="font-bungee text-2xl text-ink">MY CLASSES & DEMO REQUESTS</h2>

              <Tabs
                roleTheme="teacher"
                activeTab={classTab}
                onChange={(id) => setClassTab(id as any)}
                tabs={[
                  { id: 'requests', label: 'Demo Requests', count: demoRequests.length },
                  { id: 'upcoming', label: 'Upcoming Classes', count: upcomingDemos.length },
                  { id: 'completed', label: 'Completed / History', count: completedDemos.length },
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
                                {d.mode === 'Online' && (
                                  <Button
                                    type="button"
                                    variant="teacher"
                                    size="sm"
                                    onClick={() => setActiveJoinDemo(d)}
                                    icon={<Video className="w-4 h-4" />}
                                  >
                                    Join Demo
                                  </Button>
                                )}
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
            </div>
          )}

          {/* ======================== MY REELS ======================== */}
          {section === 'reels' && (
            <div className="space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h2 className="font-bungee text-2xl text-ink">MY REELS</h2>
                  <p className="font-mono text-xs text-ink-muted">
                    Followers: {tp.followersCount} • Total Reels: {reels.length}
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
                  icon={<Film className="w-6 h-6 text-terracotta" />}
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
                      <img src={r.thumbnailUrl} alt={r.title} className="w-full h-40 object-cover border-b-2 border-ink" />
                      <div className="p-4 space-y-2">
                        <h3 className="font-sans font-bold text-sm text-ink line-clamp-1">{r.title}</h3>
                        <p className="font-mono text-xs text-ink-muted">
                          {r.views} views • {r.likesCount} likes • {formatDateIST(r.createdAt)}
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

          {/* ======================== MY STUDENTS (PRIVACY SAFE) ======================== */}
          {section === 'students' && (
            <div className="space-y-5">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <h2 className="font-bungee text-2xl text-ink">MY STUDENTS</h2>
                <div className="relative w-full sm:w-64">
                  <Search className="w-4 h-4 text-ink/50 absolute left-3 top-3" />
                  <input
                    type="text"
                    value={studentSearch}
                    onChange={(e) => setStudentSearch(e.target.value)}
                    placeholder="Search student or skill..."
                    className="w-full pl-9 pr-3 py-2 min-h-[44px] bg-softwhite border-2 border-ink rounded-xl font-sans text-sm"
                  />
                </div>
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
                            <h3 className="font-sans font-bold text-base text-ink">{firstName}</h3>
                            <p className="font-mono text-xs text-ink-muted">Skill: {s.skill}</p>
                          </div>
                          <StatusPill status={s.status} />
                        </div>

                        <div className="space-y-1">
                          <div className="flex justify-between font-mono text-xs font-bold">
                            <span>Progress</span>
                            <span>
                              {s.classesAttended} / {s.totalClassesGoal} classes ({pct}%)
                            </span>
                          </div>
                          <div className="w-full h-2.5 bg-cream-dark border border-ink rounded-full overflow-hidden">
                            <div className="h-full bg-terracotta" style={{ width: `${pct}%` }} />
                          </div>
                          {s.progressNote && (
                            <p className="font-sans text-xs text-ink/80 pt-1">Note: {s.progressNote}</p>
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
            </div>
          )}

          {/* ======================== EARNINGS & PAYOUTS ======================== */}
          {section === 'earnings' && earnings && (
            <div className="space-y-6">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <h2 className="font-bungee text-2xl text-ink">EARNINGS & PAYOUTS</h2>
                <span className="px-3 py-1 bg-mustard border border-ink rounded-full font-mono text-xs font-bold">
                  10% Demo Platform Fee Included in Net
                </span>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-5 gap-3.5">
                <Card accent="teacher" padding="sm">
                  <span className="font-mono text-[10px] uppercase text-ink-muted">Total Net Earnings</span>
                  <p className="font-bungee text-xl text-ink mt-1">{formatCurrencyINR(earnings.totalNet)}</p>
                </Card>
                <Card accent="teacher" padding="sm">
                  <span className="font-mono text-[10px] uppercase text-ink-muted">Active Subscribers</span>
                  <p className="font-bungee text-xl text-ink mt-1">{earnings.activeSubscribersCount}</p>
                </Card>
                <Card accent="teacher" padding="sm">
                  <span className="font-mono text-[10px] uppercase text-ink-muted">This Month Net</span>
                  <p className="font-bungee text-xl text-ink mt-1">{formatCurrencyINR(earnings.thisMonthNet)}</p>
                </Card>
                <Card accent="mustard" padding="sm">
                  <span className="font-mono text-[10px] uppercase text-ink-muted">Pending Payout</span>
                  <p className="font-bungee text-xl text-ink mt-1">{formatCurrencyINR(earnings.pendingPayout)}</p>
                </Card>
                <Card accent="burgundy" padding="sm" className="col-span-2 sm:col-span-1">
                  <span className="font-mono text-[10px] uppercase text-ink-muted">Next Payout</span>
                  <p className="font-mono text-sm font-bold text-ink mt-1.5">
                    {formatDateIST(earnings.nextPayoutDate)}
                  </p>
                </Card>
              </div>

              {/* 6-Month Bar Chart */}
              <Card accent="teacher" className="space-y-4">
                <div className="flex items-center justify-between">
                  <h3 className="font-bungee text-lg text-ink">6-MONTH NET REVENUE</h3>
                  <span className="font-mono text-xs text-ink-muted">Gross: {formatCurrencyINR(earnings.totalGross)}</span>
                </div>
                <div className="grid grid-cols-6 gap-3 items-end h-44 pt-4 px-2 bg-cream border border-ink/20 rounded-xl pb-3">
                  {earnings.monthlySeries.map((m) => {
                    const heightPct = m.netAmount > 0 ? Math.max(12, Math.round((m.netAmount / maxChartVal) * 100)) : 4;
                    return (
                      <div key={m.label} className="flex flex-col items-center justify-end h-full gap-1.5">
                        <span className="font-mono text-[10px] font-bold text-ink">
                          {m.netAmount > 0 ? formatCurrencyINR(m.netAmount) : '₹0'}
                        </span>
                        <div
                          className="w-full max-w-[42px] bg-terracotta border-2 border-ink rounded-t-lg transition-all"
                          style={{ height: `${heightPct}%` }}
                        />
                        <span className="font-mono text-[11px] font-bold text-ink-muted">{m.label}</span>
                      </div>
                    );
                  })}
                </div>
              </Card>

              {/* Mock Bank Account Linking */}
              <Card accent="teacher" className="space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <h3 className="font-bungee text-lg text-ink flex items-center gap-2">
                      <Building2 className="w-5 h-5 text-burgundy" />
                      PAYOUT BANK ACCOUNT
                    </h3>
                    <p className="font-sans text-xs text-ink-muted">Demo only – no real account is linked.</p>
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
                  <div className="p-4 bg-cream border-2 border-ink rounded-xl font-mono text-xs space-y-1">
                    <p><strong>Holder:</strong> {earnings.bankDetails.accountHolderName}</p>
                    <p><strong>Bank:</strong> {earnings.bankDetails.bankName}</p>
                    <p><strong>Account:</strong> {earnings.bankDetails.maskedAccountNumber}</p>
                    <p><strong>IFSC:</strong> {earnings.bankDetails.ifsc}</p>
                  </div>
                ) : (
                  <div className="p-3 bg-[#FEF3C7] border border-[#92400E] rounded-xl font-sans text-xs font-semibold text-ink">
                    No bank account linked yet. Payouts stay <strong>On hold</strong> until linked.
                  </div>
                )}
              </Card>

              {/* Payout History */}
              <Card padding="none" className="overflow-hidden">
                <div className="p-4 bg-cream border-b-2 border-ink">
                  <h3 className="font-bungee text-lg text-ink">PAYOUT HISTORY</h3>
                </div>
                {earnings.payoutHistory.length === 0 ? (
                  <div className="p-6 text-center font-sans text-sm text-ink-muted">No payouts yet.</div>
                ) : (
                  <div className="divide-y divide-ink/10">
                    {earnings.payoutHistory.map((po) => (
                      <div key={po.id} className="p-4 flex flex-wrap items-center justify-between gap-3">
                        <div className="space-y-0.5 font-mono text-xs">
                          <p className="font-bold text-ink">{formatDateIST(po.date)} • {po.reference}</p>
                          <p className="text-ink-muted">{po.maskedBank}</p>
                        </div>
                        <div className="flex items-center gap-3">
                          <span className="font-bungee text-lg text-ink">{formatCurrencyINR(po.amount)}</span>
                          <StatusPill status={po.status} />
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </Card>
            </div>
          )}

          {/* ======================== CERTIFICATE STATUS & AI RESULTS ======================== */}
          {section === 'certificates' && (
            <div className="space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h2 className="font-bungee text-2xl text-ink">CERTIFICATE STATUS</h2>
                  <p className="font-sans text-xs text-ink-muted">
                    Uploaded certificates, automatic AI-assisted preliminary check results, and manual verification status.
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
                  Upload Certificate
                </Button>
              </div>

              {tp.certificates.length === 0 ? (
                <EmptyState
                  icon={<Award className="w-6 h-6 text-terracotta" />}
                  title="No certificates uploaded yet"
                  description="Upload teaching or education certificates to earn your Verified Teacher badge."
                  actionLabel="Upload Certificate"
                  actionVariant="teacher"
                  onAction={() => setShowCertModal(true)}
                />
              ) : (
                <div className="space-y-4">
                  {tp.certificates.map((cert) => (
                    <Card key={cert.id} accent="teacher" className="space-y-3">
                      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                        <div className="space-y-1">
                          <div className="flex flex-wrap items-center gap-2">
                            <h3 className="font-sans font-bold text-base text-ink">{cert.name}</h3>
                            <StatusPill status={cert.status} />
                          </div>
                          <p className="font-mono text-xs text-ink-muted">
                            {cert.issuingOrganization} • {cert.type} • {formatDateIST(cert.issueDate)}
                          </p>
                          <p className="font-mono text-[11px] text-ink/70">File: {cert.fileName}</p>
                        </div>

                        <div className="flex gap-2 shrink-0">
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
                            Replace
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

                      {cert.aiCheck && (
                        <div className="p-3.5 bg-cream border border-ink/30 rounded-xl space-y-1">
                          <div className="flex flex-wrap items-center justify-between gap-2">
                            <span className="font-mono text-xs font-bold uppercase text-burgundy">
                              AI-Assisted Preliminary Check: {cert.aiCheck.indicator}
                            </span>
                            <span className="font-mono text-[11px] text-ink-muted">
                              Demo Estimate: {cert.aiCheck.aiProbabilityEstimate}%
                            </span>
                          </div>
                          <p className="font-sans text-xs text-ink/85">{cert.aiCheck.summary}</p>
                          <p className="font-sans text-[11px] text-ink-muted">
                            Note: AI checking is an estimate only and does not verify or reject certificates automatically.
                          </p>
                        </div>
                      )}
                    </Card>
                  ))}
                </div>
              )}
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
            className="w-full p-3 bg-cream border-2 border-ink rounded-xl text-sm"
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
              className="w-full px-3 py-2 bg-cream border-2 border-ink rounded-xl text-sm"
            />
          </FormField>
          <FormField label="New Time Slot (IST)" htmlFor="rs-slot">
            <select
              id="rs-slot"
              value={reschedSlot}
              onChange={(e) => setReschedSlot(e.target.value)}
              className="w-full px-3 py-2 bg-cream border-2 border-ink rounded-xl text-sm"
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
            <div className="p-6 bg-ink text-softwhite rounded-2xl space-y-2">
              <Video className="w-10 h-10 text-mustard mx-auto animate-pulse" />
              <p className="font-bungee text-lg">{activeJoinDemo.skill} Demo</p>
              <p className="font-mono text-xs text-softwhite/80">Learner: {activeJoinDemo.learnerFirstName}</p>
              <p className="font-mono text-xs text-sage">{activeJoinDemo.meetingLink}</p>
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
                className="w-full px-3 py-2 bg-cream border-2 border-ink rounded-xl text-sm"
              />
            </FormField>
            <FormField label="Progress Note" htmlFor="sp-note">
              <textarea
                id="sp-note"
                rows={3}
                value={progNote}
                onChange={(e) => setProgNote(e.target.value)}
                className="w-full p-3 bg-cream border-2 border-ink rounded-xl text-sm"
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
                  storageService.updateStudentProgress(progressSub.id, progAttended, progNote);
                  setProgressSub(null);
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
              className="w-full px-3 py-2 bg-cream border-2 border-ink rounded-xl text-sm"
            />
          </FormField>
          <FormField label="Issuing Organization" htmlFor="cm-org" required>
            <input
              id="cm-org"
              type="text"
              value={certOrg}
              onChange={(e) => setCertOrg(e.target.value)}
              className="w-full px-3 py-2 bg-cream border-2 border-ink rounded-xl text-sm"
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
                className="w-full px-3 py-2 bg-cream border-2 border-ink rounded-xl text-sm"
              />
            </FormField>
            <FormField label="Type" htmlFor="cm-type">
              <select
                id="cm-type"
                value={certType}
                onChange={(e) => setCertType(e.target.value)}
                className="w-full px-3 py-2 bg-cream border-2 border-ink rounded-xl text-sm"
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
          <p className="font-sans text-sm text-ink">Are you sure you want to remove this certificate?</p>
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
          <p className="font-mono text-xs text-ink-muted bg-mustard/25 p-2.5 rounded-lg border border-ink">
            Demo only – no real account is linked. Only the last 4 digits are saved.
          </p>
          {bankError && (
            <p role="alert" className="text-xs font-semibold text-red-700">
              {bankError}
            </p>
          )}
          <FormField label="Account Holder Name" htmlFor="bk-hold" required>
            <input
              id="bk-hold"
              type="text"
              value={bankHolder}
              onChange={(e) => setBankHolder(e.target.value)}
              className="w-full px-3 py-2 bg-cream border-2 border-ink rounded-xl text-sm"
            />
          </FormField>
          <FormField label="Bank Name" htmlFor="bk-name" required>
            <select
              id="bk-name"
              value={bankName}
              onChange={(e) => setBankName(e.target.value)}
              className="w-full px-3 py-2 bg-cream border-2 border-ink rounded-xl text-sm"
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
              className="w-full px-3 py-2 bg-cream border-2 border-ink rounded-xl font-mono text-sm"
            />
          </FormField>
          <FormField label="IFSC Code" htmlFor="bk-ifsc" required>
            <input
              id="bk-ifsc"
              type="text"
              value={bankIfsc}
              onChange={(e) => setBankIfsc(e.target.value.toUpperCase())}
              placeholder="e.g. HDFC0001234"
              className="w-full px-3 py-2 bg-cream border-2 border-ink rounded-xl font-mono text-sm uppercase"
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
