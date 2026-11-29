import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import API from '../services/api.js';
import { useAuth } from '../context/AuthContext.js';
import { Course, LiveClass, Booking, Category } from '../types/index.js';
import { JitsiMeetingModal } from '../components/live/JitsiMeetingModal.js';
import { VideoUploadModal } from '../components/video/VideoUploadModal.js';
import { SubscriptionModal } from '../components/payment/SubscriptionModal.js';
import {
  DollarSign,
  Users,
  BookOpen,
  Star,
  Plus,
  Video,
  Calendar,
  Clock,
  ShieldCheck,
  CheckCircle2,
  AlertCircle,
  ExternalLink,
  Sparkles,
  Zap,
  Palette,
  Layers,
  Award,
  ArrowRight,
  X,
  FileText,
} from 'lucide-react';

export const TeacherDashboard: React.FC = () => {
  const { user } = useAuth();
  const [data, setData] = useState<any>(null);
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<'overview' | 'demos' | 'courses' | 'classes' | 'bookings' | 'profile' | 'verification'>('overview');

  // Modals
  const [showCreateCourseModal, setShowCreateCourseModal] = useState(false);
  const [showCreateClassModal, setShowCreateClassModal] = useState(false);
  const [showUploadVideoModal, setShowUploadVideoModal] = useState(false);
  const [showSubscriptionModal, setShowSubscriptionModal] = useState(false);
  const [activeLiveMeeting, setActiveLiveMeeting] = useState<LiveClass | null>(null);

  // Add lesson to course modal
  const [selectedCourseForLesson, setSelectedCourseForLesson] = useState<Course | null>(null);
  const [lessonTitle, setLessonTitle] = useState('');
  const [lessonDuration, setLessonDuration] = useState(15);
  const [lessonVideoUrl, setLessonVideoUrl] = useState('');
  const [lessonContent, setLessonContent] = useState('');
  const [isLessonPreview, setIsLessonPreview] = useState(false);
  const [addingLesson, setAddingLesson] = useState(false);

  // New Course Form State
  const [newCourseTitle, setNewCourseTitle] = useState('');
  const [newCourseDesc, setNewCourseDesc] = useState('');
  const [newCourseCat, setNewCourseCat] = useState('');
  const [newCoursePrice, setNewCoursePrice] = useState('999');
  const [newCourseDifficulty, setNewCourseDifficulty] = useState('beginner');
  const [newCourseThumbnail, setNewCourseThumbnail] = useState('');
  const [creatingCourse, setCreatingCourse] = useState(false);

  // New Live Class Form State
  const [classTitle, setClassTitle] = useState('');
  const [classDesc, setClassDesc] = useState('');
  const [classCat, setClassCat] = useState('');
  const [classTime, setClassTime] = useState('');
  const [classDuration, setClassDuration] = useState('60');
  const [classPrice, setClassPrice] = useState('499');
  const [classCapacity, setClassCapacity] = useState('15');
  const [schedulingClass, setSchedulingClass] = useState(false);

  // Profile Edit State
  const [profileTitle, setProfileTitle] = useState('');
  const [profileBio, setProfileBio] = useState('');
  const [profileSkills, setProfileSkills] = useState('');
  const [profileRate, setProfileRate] = useState('500');
  const [savingProfile, setSavingProfile] = useState(false);

  // Verification request form state
  const [verificationNote, setVerificationNote] = useState('');
  const [verificationDocUrl, setVerificationDocUrl] = useState('');
  const [submittingVerification, setSubmittingVerification] = useState(false);

  const fetchDashboard = async () => {
    try {
      const [dashRes, catRes] = await Promise.all([
        API.get('/users/teacher-dashboard'),
        API.get('/categories'),
      ]);

      if (dashRes.data.success) {
        setData(dashRes.data.data);
        const p = dashRes.data.data.profile;
        if (p) {
          setProfileTitle(p.title || '');
          setProfileBio(p.bio || '');
          setProfileSkills(p.skills?.join(', ') || '');
          setProfileRate(String(p.hourlyRate || 500));
        }
      }

      if (catRes.data.success) {
        setCategories(catRes.data.data);
        if (catRes.data.data.length > 0) {
          setNewCourseCat(catRes.data.data[0]._id);
          setClassCat(catRes.data.data[0]._id);
        }
      }
    } catch (err) {
      console.error('Failed to load teacher dashboard:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDashboard();
  }, []);

  const handleCreateCourse = async (e: React.FormEvent) => {
    e.preventDefault();
    setCreatingCourse(true);
    try {
      const res = await API.post('/courses', {
        title: newCourseTitle,
        description: newCourseDesc,
        category: newCourseCat,
        price: Number(newCoursePrice) || 0,
        difficulty: newCourseDifficulty,
        thumbnail:
          newCourseThumbnail ||
          'https://images.unsplash.com/photo-1516321318423-f06f85e504b3?auto=format&fit=crop&q=80&w=600',
      });
      if (res.data.success) {
        setShowCreateCourseModal(false);
        setNewCourseTitle('');
        setNewCourseDesc('');
        fetchDashboard();
      }
    } catch (err: any) {
      alert(err.response?.data?.message || 'Failed to create course');
    } finally {
      setCreatingCourse(false);
    }
  };

  const handleAddLesson = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedCourseForLesson) return;
    setAddingLesson(true);
    try {
      const res = await API.post(`/courses/${selectedCourseForLesson._id}/lessons`, {
        title: lessonTitle,
        durationMinutes: Number(lessonDuration) || 15,
        videoUrl: lessonVideoUrl,
        content: lessonContent,
        isFreePreview: isLessonPreview,
      });
      if (res.data.success) {
        setSelectedCourseForLesson(null);
        setLessonTitle('');
        setLessonVideoUrl('');
        setLessonContent('');
        fetchDashboard();
      }
    } catch (err: any) {
      alert(err.response?.data?.message || 'Failed to add lesson');
    } finally {
      setAddingLesson(false);
    }
  };

  const handleScheduleClass = async (e: React.FormEvent) => {
    e.preventDefault();
    setSchedulingClass(true);
    try {
      const res = await API.post('/live-classes', {
        title: classTitle,
        description: classDesc,
        category: classCat,
        scheduledAt: classTime,
        durationMinutes: Number(classDuration) || 60,
        price: Number(classPrice) || 0,
        maxCapacity: Number(classCapacity) || 15,
      });
      if (res.data.success) {
        setShowCreateClassModal(false);
        setClassTitle('');
        setClassDesc('');
        fetchDashboard();
      }
    } catch (err: any) {
      alert(err.response?.data?.message || 'Failed to schedule live class');
    } finally {
      setSchedulingClass(false);
    }
  };

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingProfile(true);
    try {
      const skillsArray = profileSkills
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean);

      const res = await API.put('/teachers/profile', {
        title: profileTitle,
        bio: profileBio,
        skills: skillsArray,
        hourlyRate: Number(profileRate) || 500,
      });
      if (res.data.success) {
        alert('Artist studio profile updated successfully!');
        fetchDashboard();
      }
    } catch (err: any) {
      alert(err.response?.data?.message || 'Failed to save profile');
    } finally {
      setSavingProfile(false);
    }
  };

  const handleVerificationRequest = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmittingVerification(true);
    try {
      const res = await API.post('/teachers/verify-request', {
        note: verificationNote,
        documents: verificationDocUrl
          ? [{ title: 'Certificate/Credential Document', fileUrl: verificationDocUrl }]
          : [],
      });
      if (res.data.success) {
        alert('Curatorial verification dossier submitted for review!');
        fetchDashboard();
      }
    } catch (err: any) {
      alert(err.response?.data?.message || 'Failed to submit verification request');
    } finally {
      setSubmittingVerification(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-[70vh] flex flex-col items-center justify-center bg-gallery">
        <div className="w-12 h-12 border-4 border-charcoal border-t-acid rounded-full animate-spin"></div>
        <p className="mt-4 font-mono text-xs uppercase tracking-widest text-charcoal/70">
          Mounting Resident Atelier Console...
        </p>
      </div>
    );
  }

  const {
    profile,
    courses = [],
    liveClasses = [],
    bookings = [],
    demoBookings = [],
    stats = {
      totalEarnings: 0,
      monthlyEarnings: 0,
      totalStudents: 0,
      activeCoursesCount: 0,
      avgRating: 5.0,
      totalReviews: 0,
      totalBookingsCount: 0,
      demoRequestsCount: 0,
    },
  } = data || {};

  const handleAcceptDemo = async (demoId: string) => {
    try {
      const res = await API.put(`/demos/${demoId}/status`, { action: 'accept' });
      if (res.data.success) {
        alert('Demo accepted! Jitsi video conference room generated and sent to learner.');
        fetchDashboard();
      }
    } catch (err: any) {
      alert(err.response?.data?.message || 'Failed to accept demo');
    }
  };

  const handleRejectDemo = async (demoId: string) => {
    const reason = prompt('Please enter a reason for declining this demo request:', 'Instructor is unavailable at this scheduled time.');
    if (!reason) return;
    try {
      const res = await API.put(`/demos/${demoId}/status`, { action: 'reject', rejectionReason: reason });
      if (res.data.success) {
        alert('Demo request declined.');
        fetchDashboard();
      }
    } catch (err: any) {
      alert(err.response?.data?.message || 'Failed to reject demo');
    }
  };

  const handleSuggestTime = async (demoId: string) => {
    const newTime = prompt('Suggest an alternative date and time (e.g. Next Tuesday at 4:00 PM):');
    if (!newTime) return;
    try {
      const res = await API.put(`/demos/${demoId}/status`, { action: 'suggest_time', suggestedTime: newTime });
      if (res.data.success) {
        alert('Alternative time proposed to learner.');
        fetchDashboard();
      }
    } catch (err: any) {
      alert(err.response?.data?.message || 'Failed to suggest time');
    }
  };

  const handleCompleteDemo = async (demoId: string) => {
    if (!confirm('Mark this demo class as completed?')) return;
    try {
      const res = await API.put(`/demos/${demoId}/status`, { action: 'complete' });
      if (res.data.success) {
        alert('Demo class marked as completed!');
        fetchDashboard();
      }
    } catch (err: any) {
      alert(err.response?.data?.message || 'Failed to complete demo');
    }
  };

  const isApproved = profile?.verificationStatus === 'approved' || profile?.verificationStatus === 'verified';

  return (
    <div className="min-h-screen bg-gallery text-charcoal py-8 sm:py-12 relative overflow-hidden">
      {/* Decorative graffiti accent stamps */}
      <div className="absolute top-12 right-6 pointer-events-none opacity-10 select-none hidden lg:block">
        <span className="font-graffiti text-9xl text-charcoal transform rotate-12 block">
          ATELIER
        </span>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8 relative z-10">
        
        {/* Verification Alert Banner if Not Approved */}
        {!isApproved && (
          <div className="p-4 sm:p-5 bg-acid/40 border-2 border-charcoal rounded-2xl shadow-brutal flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <AlertCircle className="w-6 h-6 text-tangerine shrink-0" />
              <div>
                <h4 className="font-display font-black text-sm text-forest uppercase">
                  Instructor Accreditation Status: {profile?.verificationStatus?.replace('_', ' ').toUpperCase() || 'NOT SUBMITTED'}
                </h4>
                <p className="font-mono text-xs text-charcoal/80 mt-0.5">
                  Only verified/approved instructors can publish paid courses and receive paid enrollments. Please submit or review your accreditation dossier.
                </p>
              </div>
            </div>
            <Link
              to="/register/teacher"
              className="px-4 py-2 bg-forest text-acid font-mono text-xs font-bold uppercase border-2 border-charcoal shadow-brutal-sm hover:shadow-brutal shrink-0 text-center"
            >
              Instructor Application Dossier →
            </Link>
          </div>
        )}

        {/* Top Header Card - Curator & Resident Artist Atelier Console */}
        <div className="bg-gallery-canvas rounded-2xl border-2 border-charcoal p-6 sm:p-8 shadow-brutal-lg flex flex-col md:flex-row items-start md:items-center justify-between gap-6 relative">
          {/* Tape strip top decoration */}
          <div className="absolute -top-3 left-10 bg-acid px-3 py-0.5 border border-charcoal font-mono text-[10px] font-bold tracking-widest uppercase shadow-brutal-sm rotate-[-1deg]">
            RESIDENT ARTIST ATELIER • STUDIO CONSOLE
          </div>

          <div className="flex items-center gap-5">
            <div className="relative">
              <div className="p-1 bg-white border-2 border-charcoal shadow-brutal-sm rounded-xl rotate-[-2deg]">
                <img
                  src={user?.avatar}
                  alt={user?.name}
                  className="w-16 h-16 sm:w-20 sm:h-20 rounded-lg object-cover"
                />
              </div>
              {profile?.verificationStatus === 'verified' && (
                <div
                  className="absolute -bottom-2 -right-2 bg-acid text-charcoal p-1.5 rounded-full border-2 border-charcoal shadow-brutal-sm"
                  title="Verified Atelier Master"
                >
                  <ShieldCheck className="w-4 h-4" />
                </div>
              )}
            </div>

            <div>
              <div className="flex flex-wrap items-center gap-2">
                <h1 className="text-2xl sm:text-3xl font-display font-extrabold tracking-tight text-charcoal">
                  {user?.name}
                </h1>
                <span className="px-2.5 py-0.5 rounded-full bg-forest text-acid border border-charcoal font-mono text-[11px] font-bold uppercase tracking-wider shadow-brutal-sm">
                  {profile?.subscriptionTier || 'Basic'} Pass
                </span>
                {profile?.verificationStatus === 'verified' ? (
                  <span className="px-2.5 py-0.5 rounded-full bg-acid text-charcoal text-[11px] font-mono font-bold border border-charcoal">
                    ✓ VERIFIED MASTER
                  </span>
                ) : (
                  <span className="px-2.5 py-0.5 rounded-full bg-tangerine/20 text-tangerine text-[11px] font-mono font-bold border border-tangerine/40">
                    {profile?.verificationStatus === 'pending' ? 'DOSSIER IN REVIEW' : 'UNVERIFIED'}
                  </span>
                )}
              </div>
              <p className="font-mono text-xs text-charcoal/70 mt-1 flex items-center gap-2">
                <Palette className="w-3.5 h-3.5 text-forest" />
                {profile?.title || 'Master Craftsman & Resident Instructor'}
              </p>
            </div>
          </div>

          {/* Quick Action Buttons */}
          <div className="flex flex-wrap items-center gap-3">
            <button
              onClick={() => setShowSubscriptionModal(true)}
              className="px-4 py-2.5 rounded-xl bg-lavender/30 hover:bg-lavender/50 text-charcoal border-2 border-charcoal font-mono font-bold text-xs shadow-brutal-sm transition-transform active:translate-y-0.5 flex items-center gap-1.5"
            >
              <Zap className="w-4 h-4 text-forest" /> Atelier Tier
            </button>
            <button
              onClick={() => setShowUploadVideoModal(true)}
              className="px-4 py-2.5 rounded-xl bg-white hover:bg-gallery-mat text-charcoal border-2 border-charcoal font-mono font-bold text-xs shadow-brutal-sm transition-transform active:translate-y-0.5 flex items-center gap-1.5"
            >
              <Video className="w-4 h-4 text-tangerine" /> Drop Reel
            </button>
            <button
              onClick={() => setShowCreateCourseModal(true)}
              className="px-4 py-2.5 rounded-xl bg-forest hover:bg-forest/90 text-acid border-2 border-charcoal font-mono font-bold text-xs shadow-brutal transition-transform hover:-translate-y-0.5 active:translate-y-0.5 flex items-center gap-1.5"
            >
              <Plus className="w-4 h-4 stroke-[3]" /> Curate Exhibition
            </button>
          </div>
        </div>

        {/* Database-Calculated KPI Statistics (Gallery Ledger Cards) */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
          <div className="p-5 rounded-2xl bg-gallery-canvas border-2 border-charcoal shadow-brutal space-y-1 relative group">
            <div className="flex items-center justify-between text-charcoal/70">
              <span className="font-mono text-[11px] font-bold uppercase tracking-wider">Gross Acquisitions</span>
              <div className="p-1.5 bg-acid rounded-lg border border-charcoal">
                <DollarSign className="w-4 h-4 text-charcoal" />
              </div>
            </div>
            <div className="text-2xl sm:text-3xl font-display font-extrabold text-charcoal">
              ₹{stats.totalEarnings.toLocaleString()}
            </div>
            <p className="font-mono text-[11px] text-forest font-bold">
              +₹{stats.monthlyEarnings.toLocaleString()} this cycle
            </p>
          </div>

          <div className="p-5 rounded-2xl bg-gallery-canvas border-2 border-charcoal shadow-brutal space-y-1">
            <div className="flex items-center justify-between text-charcoal/70">
              <span className="font-mono text-[11px] font-bold uppercase tracking-wider">Apprentices</span>
              <div className="p-1.5 bg-lavender rounded-lg border border-charcoal">
                <Users className="w-4 h-4 text-charcoal" />
              </div>
            </div>
            <div className="text-2xl sm:text-3xl font-display font-extrabold text-charcoal">
              {stats.totalStudents}
            </div>
            <p className="font-mono text-[11px] text-charcoal/60">Across all masterclasses & ateliers</p>
          </div>

          <div className="p-5 rounded-2xl bg-gallery-canvas border-2 border-charcoal shadow-brutal space-y-1">
            <div className="flex items-center justify-between text-charcoal/70">
              <span className="font-mono text-[11px] font-bold uppercase tracking-wider">Active Exhibitions</span>
              <div className="p-1.5 bg-rose rounded-lg border border-charcoal">
                <BookOpen className="w-4 h-4 text-charcoal" />
              </div>
            </div>
            <div className="text-2xl sm:text-3xl font-display font-extrabold text-charcoal">
              {stats.activeCoursesCount}
            </div>
            <p className="font-mono text-[11px] text-charcoal/60">Mounted on the gallery floor</p>
          </div>

          <div className="p-5 rounded-2xl bg-gallery-canvas border-2 border-charcoal shadow-brutal space-y-1">
            <div className="flex items-center justify-between text-charcoal/70">
              <span className="font-mono text-[11px] font-bold uppercase tracking-wider">Critique Score</span>
              <div className="p-1.5 bg-tangerine rounded-lg border border-charcoal">
                <Star className="w-4 h-4 text-charcoal fill-charcoal" />
              </div>
            </div>
            <div className="text-2xl sm:text-3xl font-display font-extrabold text-charcoal">
              {stats.avgRating.toFixed(1)} ★
            </div>
            <p className="font-mono text-[11px] text-charcoal/60">{stats.totalReviews} peer critiques</p>
          </div>
        </div>

        {/* Dashboard Navigation Tabs */}
        <div className="flex items-center gap-2 border-b-2 border-charcoal pb-3 overflow-x-auto">
          {[
            { id: 'overview', label: 'Overview & Ledger' },
            { id: 'demos', label: `Demo Requests (${demoBookings.filter((d: any) => d.status === 'requested').length})` },
            { id: 'courses', label: `My Exhibitions (${courses.length})` },
            { id: 'classes', label: `Live Ateliers (${liveClasses.length})` },
            { id: 'bookings', label: `Apprentice Bookings (${bookings.length})` },
            { id: 'profile', label: 'Curator Dossier' },
            { id: 'verification', label: 'Resident Verification' },
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as any)}
              className={`px-4 py-2.5 rounded-xl font-mono text-xs font-bold uppercase tracking-wider shrink-0 transition-all ${
                activeTab === tab.id
                  ? 'bg-charcoal text-acid border-2 border-charcoal shadow-brutal-sm translate-y-[-2px]'
                  : 'bg-gallery-canvas text-charcoal hover:bg-gallery-mat border-2 border-transparent hover:border-charcoal/40'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {/* Tab 1: Overview */}
        {activeTab === 'overview' && (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            <div className="lg:col-span-2 space-y-6">
              <div className="bg-gallery-canvas p-6 rounded-2xl border-2 border-charcoal shadow-brutal space-y-4">
                <div className="flex items-center justify-between border-b border-charcoal/10 pb-3">
                  <div>
                    <h3 className="font-display font-bold text-base text-charcoal">Recent Apprentice Acquisitions</h3>
                    <p className="font-mono text-[11px] text-charcoal/60">Live ledger of student enrollments</p>
                  </div>
                  <button
                    onClick={() => setActiveTab('bookings')}
                    className="font-mono text-xs text-forest hover:text-charcoal font-bold underline underline-offset-4"
                  >
                    View Ledger →
                  </button>
                </div>
                {bookings.length === 0 ? (
                  <p className="font-mono text-xs text-charcoal/50 py-8 text-center italic">
                    No apprentice acquisitions recorded yet.
                  </p>
                ) : (
                  <div className="divide-y divide-charcoal/10">
                    {bookings.slice(0, 5).map((b: Booking) => (
                      <div key={b._id} className="py-3 flex items-center justify-between">
                        <div className="flex items-center gap-3">
                          <img
                            src={b.learner?.avatar}
                            alt={b.learner?.name}
                            className="w-10 h-10 rounded-lg object-cover border border-charcoal shadow-brutal-sm"
                          />
                          <div>
                            <p className="font-display font-bold text-sm text-charcoal">{b.learner?.name}</p>
                            <p className="font-mono text-xs text-charcoal/60">
                              {b.course?.title || b.type.replace('_', ' ')}
                            </p>
                          </div>
                        </div>
                        <div className="text-right">
                          <span className="font-mono font-bold text-sm text-charcoal block">₹{b.amount}</span>
                          <span className="inline-block px-2 py-0.5 rounded-full bg-acid/40 text-charcoal border border-charcoal/30 font-mono text-[10px] font-bold uppercase">
                            {b.status}
                          </span>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>

            {/* Quick Actions & Subscription Card */}
            <div className="space-y-6">
              <div className="bg-forest text-gallery-canvas p-6 rounded-2xl border-2 border-charcoal shadow-brutal space-y-4 relative overflow-hidden">
                <div className="flex items-center justify-between">
                  <span className="font-mono text-xs font-bold text-acid uppercase tracking-wider">
                    ATELIER SUBSCRIPTION
                  </span>
                  <span className="px-2.5 py-0.5 rounded-full bg-acid text-charcoal font-mono text-[10px] font-black uppercase border border-charcoal">
                    {profile?.subscriptionTier?.toUpperCase()} PASS
                  </span>
                </div>
                <div>
                  <h4 className="font-display font-extrabold text-xl text-white">Monetize Your Craft</h4>
                  <p className="font-sans text-xs text-gallery-mat/80 mt-1.5 leading-relaxed">
                    Enjoy up to 50 active exhibitions, spotlight curatorial placement, and the lowest 5% platform fee with PRO Studio.
                  </p>
                </div>
                <button
                  onClick={() => setShowSubscriptionModal(true)}
                  className="w-full py-2.5 rounded-xl bg-acid text-charcoal font-mono font-bold text-xs border-2 border-charcoal shadow-brutal-sm hover:translate-y-[-1px] transition"
                >
                  UPGRADE ATELIER PASS
                </button>
              </div>

              <div className="bg-gallery-canvas p-6 rounded-2xl border-2 border-charcoal shadow-brutal space-y-3">
                <h4 className="font-mono font-bold text-xs uppercase tracking-wider text-charcoal">
                  Curator Shortcuts
                </h4>
                <div className="space-y-2">
                  <button
                    onClick={() => setShowCreateClassModal(true)}
                    className="w-full text-left p-3 rounded-xl bg-white hover:bg-gallery-mat border-2 border-charcoal font-mono text-xs font-bold text-charcoal transition flex items-center justify-between shadow-brutal-sm"
                  >
                    <span>Schedule Live Atelier</span>
                    <Calendar className="w-4 h-4 text-forest" />
                  </button>
                  <Link
                    to={`/teachers/${user?.id}`}
                    className="w-full text-left p-3 rounded-xl bg-white hover:bg-gallery-mat border-2 border-charcoal font-mono text-xs font-bold text-charcoal transition flex items-center justify-between shadow-brutal-sm"
                  >
                    <span>View Public Monograph</span>
                    <ExternalLink className="w-4 h-4 text-forest" />
                  </Link>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Tab: Demo Class Requests & Management */}
        {activeTab === 'demos' && (
          <div className="space-y-6">
            <div className="bg-gallery-canvas p-6 rounded-2xl border-2 border-charcoal shadow-brutal flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
              <div>
                <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 bg-acid text-charcoal font-mono text-[10px] font-bold uppercase tracking-wider mb-1 border border-charcoal">
                  1-ON-1 DEMO WORKFLOW
                </div>
                <h3 className="font-display font-bold text-lg text-charcoal">
                  Free Demo Class Inquiries & Trial Sessions
                </h3>
                <p className="font-mono text-xs text-charcoal/70 mt-0.5">
                  Accept trial requests, suggest alternative time slots, or join confirmed video calls via Jitsi.
                </p>
              </div>
              <div className="flex items-center gap-2 font-mono text-xs bg-lavender/30 border-2 border-charcoal px-4 py-2 rounded-xl font-bold">
                <Clock className="w-4 h-4 text-forest" />
                <span>Pending Requests: {demoBookings.filter((d: any) => d.status === 'requested').length}</span>
              </div>
            </div>

            {demoBookings.length === 0 ? (
              <div className="p-12 text-center bg-gallery-canvas border-2 border-charcoal shadow-brutal rounded-2xl space-y-3">
                <Zap className="w-10 h-10 text-tangerine mx-auto" />
                <h3 className="font-display font-black text-base text-forest">NO DEMO INQUIRIES RECORDED</h3>
                <p className="font-mono text-xs text-charcoal/70 uppercase">
                  When learners request free demo sessions for your courses, they will appear here for your review and scheduling.
                </p>
              </div>
            ) : (
              <div className="space-y-6">
                {/* 1. Pending Action Requests */}
                {demoBookings.filter((d: any) => d.status === 'requested').length > 0 && (
                  <div className="space-y-3">
                    <h4 className="font-mono text-xs font-bold uppercase tracking-wider text-tangerine flex items-center gap-2">
                      <Clock className="w-4 h-4" />
                      Awaiting Your Confirmation ({demoBookings.filter((d: any) => d.status === 'requested').length})
                    </h4>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                      {demoBookings
                        .filter((d: any) => d.status === 'requested')
                        .map((demo: any) => (
                          <div
                            key={demo._id || demo.id}
                            className="p-5 bg-gallery-canvas border-2 border-charcoal shadow-brutal rounded-xl space-y-4"
                          >
                            <div className="flex items-start justify-between gap-3">
                              <div className="flex items-center gap-3">
                                <img
                                  src={demo.learner?.avatar || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&q=80&w=300'}
                                  alt={demo.learner?.name}
                                  className="w-12 h-12 rounded-lg object-cover border-2 border-charcoal"
                                />
                                <div>
                                  <h5 className="font-display font-bold text-sm text-charcoal">{demo.learner?.name}</h5>
                                  <p className="font-mono text-[11px] text-charcoal/60">{demo.learner?.email}</p>
                                </div>
                              </div>
                              <span className="px-2 py-0.5 bg-acid text-charcoal font-mono text-[10px] font-bold uppercase border border-charcoal shadow-brutal-sm">
                                REQUESTED
                              </span>
                            </div>

                            <div className="p-3 bg-gallery-mat/40 border border-charcoal/20 rounded-lg space-y-1 font-mono text-xs">
                              <div>Course: <strong>{demo.course?.title || 'Selected Course'}</strong></div>
                              <div>Date: <strong>{demo.scheduledDate}</strong></div>
                              <div>Slot: <strong>{demo.timeSlot}</strong></div>
                              {demo.notes && <div className="text-[11px] text-charcoal/70 pt-1">Note: "{demo.notes}"</div>}
                            </div>

                            <div className="grid grid-cols-3 gap-2 pt-2 border-t border-charcoal/10 font-mono text-xs">
                              <button
                                onClick={() => handleAcceptDemo(demo._id || demo.id)}
                                className="py-2 bg-acid text-charcoal border-2 border-charcoal shadow-brutal-sm font-bold uppercase hover:bg-forest hover:text-acid transition"
                              >
                                Accept
                              </button>
                              <button
                                onClick={() => handleSuggestTime(demo._id || demo.id)}
                                className="py-2 bg-lavender text-charcoal border-2 border-charcoal shadow-brutal-sm font-bold uppercase hover:bg-gallery-mat transition"
                              >
                                New Time
                              </button>
                              <button
                                onClick={() => handleRejectDemo(demo._id || demo.id)}
                                className="py-2 bg-rose text-charcoal border-2 border-charcoal shadow-brutal-sm font-bold uppercase hover:bg-charcoal hover:text-white transition"
                              >
                                Decline
                              </button>
                            </div>
                          </div>
                        ))}
                    </div>
                  </div>
                )}

                {/* 2. Confirmed & Upcoming Demos */}
                {demoBookings.filter((d: any) => d.status === 'accepted').length > 0 && (
                  <div className="space-y-3">
                    <h4 className="font-mono text-xs font-bold uppercase tracking-wider text-forest flex items-center gap-2">
                      <CheckCircle2 className="w-4 h-4" />
                      Confirmed Upcoming Demos ({demoBookings.filter((d: any) => d.status === 'accepted').length})
                    </h4>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                      {demoBookings
                        .filter((d: any) => d.status === 'accepted')
                        .map((demo: any) => (
                          <div
                            key={demo._id || demo.id}
                            className="p-5 bg-gallery-canvas border-2 border-charcoal shadow-brutal rounded-xl space-y-4"
                          >
                            <div className="flex items-start justify-between gap-3">
                              <div className="flex items-center gap-3">
                                <img
                                  src={demo.learner?.avatar || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&q=80&w=300'}
                                  alt={demo.learner?.name}
                                  className="w-12 h-12 rounded-lg object-cover border-2 border-charcoal"
                                />
                                <div>
                                  <h5 className="font-display font-bold text-sm text-charcoal">{demo.learner?.name}</h5>
                                  <p className="font-mono text-[11px] text-charcoal/60">{demo.learner?.email}</p>
                                </div>
                              </div>
                              <span className="px-2 py-0.5 bg-lavender text-charcoal font-mono text-[10px] font-bold uppercase border border-charcoal shadow-brutal-sm">
                                CONFIRMED
                              </span>
                            </div>

                            <div className="p-3 bg-gallery-mat/40 border border-charcoal/20 rounded-lg space-y-1 font-mono text-xs">
                              <div>Course: <strong>{demo.course?.title || 'Selected Course'}</strong></div>
                              <div>Date: <strong>{demo.scheduledDate}</strong></div>
                              <div>Slot: <strong>{demo.timeSlot}</strong></div>
                            </div>

                            <div className="space-y-2 pt-2 border-t border-charcoal/10">
                              {demo.meetingLink && (
                                <a
                                  href={demo.meetingLink}
                                  target="_blank"
                                  rel="noreferrer"
                                  className="w-full py-2.5 bg-forest text-acid font-mono text-xs font-bold uppercase flex items-center justify-center gap-2 border-2 border-charcoal shadow-brutal-sm hover:bg-tangerine hover:text-white transition"
                                >
                                  <Video className="w-4 h-4" />
                                  Enter Jitsi Video Room
                                </a>
                              )}
                              <button
                                onClick={() => handleCompleteDemo(demo._id || demo.id)}
                                className="w-full py-2 bg-gallery-mat text-charcoal border-2 border-charcoal font-mono text-xs font-bold uppercase hover:bg-acid transition"
                              >
                                Mark Session Completed ✓
                              </button>
                            </div>
                          </div>
                        ))}
                    </div>
                  </div>
                )}

                {/* 3. Completed Sessions History */}
                {demoBookings.filter((d: any) => d.status === 'completed').length > 0 && (
                  <div className="space-y-3">
                    <h4 className="font-mono text-xs font-bold uppercase tracking-wider text-charcoal/80 flex items-center gap-2">
                      <Award className="w-4 h-4" />
                      Completed Demos ({demoBookings.filter((d: any) => d.status === 'completed').length})
                    </h4>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      {demoBookings
                        .filter((d: any) => d.status === 'completed')
                        .map((demo: any) => (
                          <div
                            key={demo._id || demo.id}
                            className="p-4 bg-[#FAF7F2] border-2 border-charcoal/40 rounded-xl flex items-center justify-between"
                          >
                            <div>
                              <p className="font-display font-bold text-sm text-forest">{demo.learner?.name}</p>
                              <p className="font-mono text-xs text-charcoal/70">{demo.course?.title}</p>
                              <p className="font-mono text-[10px] text-charcoal/50">Attended: {demo.scheduledDate}</p>
                            </div>
                            <div>
                              <span
                                className={`px-2 py-0.5 text-[10px] font-mono font-bold uppercase border border-charcoal ${
                                  demo.learnerFeedback === 'enrolled'
                                    ? 'bg-acid text-charcoal'
                                    : demo.learnerFeedback === 'not_interested'
                                    ? 'bg-rose/40 text-charcoal'
                                    : 'bg-gallery-mat text-charcoal/70'
                                }`}
                              >
                                {demo.learnerFeedback === 'enrolled'
                                  ? 'ENROLLED IN COURSE 🎉'
                                  : demo.learnerFeedback === 'not_interested'
                                  ? 'PASSED (0 CHARGES)'
                                  : 'FEEDBACK PENDING'}
                              </span>
                            </div>
                          </div>
                        ))}
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>
        )}

        {/* Tab 2: Courses Management & Add Lessons */}
        {activeTab === 'courses' && (
          <div className="space-y-6">
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 bg-gallery-canvas p-6 rounded-2xl border-2 border-charcoal shadow-brutal">
              <div>
                <h3 className="font-display font-bold text-lg text-charcoal">Your Curated Masterclass Exhibitions</h3>
                <p className="font-mono text-xs text-charcoal/70">
                  Structure your creative curriculum, attach high-res process videos, and release apprentice assignments.
                </p>
              </div>
              <button
                onClick={() => setShowCreateCourseModal(true)}
                className="px-4 py-2.5 rounded-xl bg-forest text-acid font-mono text-xs font-bold border-2 border-charcoal shadow-brutal hover:-translate-y-0.5 active:translate-y-0 transition flex items-center gap-1.5"
              >
                <Plus className="w-4 h-4 stroke-[3]" /> Mount New Exhibition
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {courses.map((c: Course) => (
                <div
                  key={c._id}
                  className="bg-gallery-canvas rounded-2xl border-2 border-charcoal shadow-brutal overflow-hidden flex flex-col justify-between"
                >
                  <div>
                    <div className="relative aspect-[16/10] overflow-hidden border-b-2 border-charcoal bg-gallery-mat">
                      <img src={c.thumbnail} alt={c.title} className="w-full h-full object-cover" />
                      <div className="absolute top-2.5 right-2.5 bg-acid text-charcoal border border-charcoal font-mono text-xs font-black px-2.5 py-0.5 rounded shadow-brutal-sm">
                        ₹{c.price}
                      </div>
                      <div className="absolute bottom-2.5 left-2.5 bg-forest text-acid border border-charcoal font-mono text-[10px] font-bold px-2 py-0.5 rounded uppercase">
                        {c.category?.name || 'STUDIO WING'}
                      </div>
                    </div>

                    <div className="p-5 space-y-2">
                      <h4 className="font-display font-bold text-base text-charcoal leading-snug">{c.title}</h4>
                      <p className="font-sans text-xs text-charcoal/70 line-clamp-2">{c.description}</p>
                      <div className="pt-2 flex items-center justify-between font-mono text-xs text-charcoal/60 border-t border-charcoal/10">
                        <span>{c.lessonsCount || 0} studio lessons</span>
                        <span>{c.enrolledCount || 0} apprentices</span>
                      </div>
                    </div>
                  </div>

                  <div className="p-5 pt-0 flex items-center gap-2">
                    <button
                      onClick={() => setSelectedCourseForLesson(c)}
                      className="flex-1 py-2.5 rounded-xl bg-white hover:bg-gallery-mat text-charcoal font-mono font-bold text-xs border-2 border-charcoal shadow-brutal-sm transition"
                    >
                      + Add Lesson
                    </button>
                    <Link
                      to={`/courses/${c.slug || c._id}`}
                      className="p-2.5 rounded-xl bg-gallery-mat hover:bg-white text-charcoal border-2 border-charcoal shadow-brutal-sm transition"
                      title="Preview in Gallery Wall"
                    >
                      <ExternalLink className="w-4 h-4" />
                    </Link>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Tab 3: Live Classes Management */}
        {activeTab === 'classes' && (
          <div className="space-y-6">
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 bg-gallery-canvas p-6 rounded-2xl border-2 border-charcoal shadow-brutal">
              <div>
                <h3 className="font-display font-bold text-lg text-charcoal">Live Atelier Workshops</h3>
                <p className="font-mono text-xs text-charcoal/70">
                  Host real-time studio critiques and interactive masterclasses powered by Jitsi conferencing.
                </p>
              </div>
              <button
                onClick={() => setShowCreateClassModal(true)}
                className="px-4 py-2.5 rounded-xl bg-forest text-acid font-mono text-xs font-bold border-2 border-charcoal shadow-brutal hover:-translate-y-0.5 active:translate-y-0 transition flex items-center gap-1.5"
              >
                <Plus className="w-4 h-4 stroke-[3]" /> Schedule Live Atelier
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {liveClasses.map((cls: LiveClass) => (
                <div
                  key={cls._id}
                  className="p-6 rounded-2xl bg-gallery-canvas border-2 border-charcoal shadow-brutal space-y-4 flex flex-col justify-between"
                >
                  <div className="space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="font-mono text-xs font-bold text-forest bg-acid px-2.5 py-0.5 rounded border border-charcoal uppercase">
                        {cls.category?.name || 'WORKSHOP'}
                      </span>
                      <span className="font-mono text-xs font-bold text-charcoal">
                        {cls.enrolledLearners?.length || 0} / {cls.maxCapacity} Apprentices
                      </span>
                    </div>
                    <h4 className="font-display font-bold text-lg text-charcoal">{cls.title}</h4>
                    <p className="font-sans text-xs text-charcoal/70">{cls.description}</p>
                    <div className="p-3.5 rounded-xl bg-white border border-charcoal/20 font-mono text-xs text-charcoal space-y-1">
                      <p className="font-bold">📅 {new Date(cls.scheduledAt).toLocaleString()}</p>
                      <p className="text-charcoal/70">⏱️ Duration: {cls.durationMinutes} min • Atelier Pass: ₹{cls.price}</p>
                    </div>
                  </div>

                  <button
                    onClick={() => setActiveLiveMeeting(cls)}
                    className="w-full py-2.5 rounded-xl bg-charcoal text-acid font-mono font-bold text-xs border-2 border-charcoal shadow-brutal hover:bg-forest transition flex items-center justify-center gap-2"
                  >
                    <Video className="w-4 h-4 text-acid" /> Launch Jitsi Studio Room
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Tab 4: Student Bookings */}
        {activeTab === 'bookings' && (
          <div className="bg-gallery-canvas rounded-2xl border-2 border-charcoal shadow-brutal overflow-hidden">
            <div className="p-5 border-b-2 border-charcoal bg-gallery-mat font-mono font-bold text-xs text-charcoal uppercase tracking-wider flex items-center justify-between">
              <span>Apprentice Acquisition Log & Enrollment Archive</span>
              <span className="text-[11px] text-charcoal/60">Total: {bookings.length}</span>
            </div>
            <div className="divide-y-2 border-t-0 divide-charcoal/10">
              {bookings.length === 0 ? (
                <div className="p-10 text-center font-mono text-xs text-charcoal/50 italic">
                  No apprentice records in ledger.
                </div>
              ) : (
                bookings.map((b: Booking) => (
                  <div key={b._id} className="p-4 sm:p-5 flex items-center justify-between hover:bg-gallery-mat/50 transition">
                    <div className="flex items-center gap-4">
                      <img
                        src={b.learner?.avatar}
                        alt={b.learner?.name}
                        className="w-10 h-10 rounded-lg object-cover border-2 border-charcoal shadow-brutal-sm"
                      />
                      <div>
                        <p className="font-display font-bold text-sm text-charcoal">{b.learner?.name}</p>
                        <p className="font-mono text-xs text-charcoal/60">
                          {b.learner?.email} • {b.course?.title || b.type}
                        </p>
                      </div>
                    </div>
                    <div className="text-right">
                      <span className="font-mono font-bold text-sm text-charcoal block">₹{b.amount}</span>
                      <span className="inline-block px-2.5 py-0.5 rounded-full bg-acid text-charcoal border border-charcoal font-mono text-[10px] font-bold uppercase">
                        {b.status}
                      </span>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        )}

        {/* Tab 5: Manage Profile & Rate */}
        {activeTab === 'profile' && (
          <div className="max-w-3xl bg-gallery-canvas p-6 sm:p-8 rounded-2xl border-2 border-charcoal shadow-brutal space-y-6">
            <div className="border-b border-charcoal/10 pb-4">
              <h3 className="font-display font-bold text-xl text-charcoal">Curator & Artist Dossier</h3>
              <p className="font-mono text-xs text-charcoal/70 mt-1">
                Update your public exhibition moniker, artistic pedagogy statement, medium tags, and 1-on-1 studio critique rate.
              </p>
            </div>

            <form onSubmit={handleSaveProfile} className="space-y-5">
              <div>
                <label className="block font-mono text-xs font-bold text-charcoal uppercase mb-1.5">
                  Artistic Title / Moniker
                </label>
                <input
                  type="text"
                  required
                  value={profileTitle}
                  onChange={(e) => setProfileTitle(e.target.value)}
                  placeholder="e.g. Master Classical Guitarist & Street Art Muralist"
                  className="w-full font-mono text-xs rounded-xl border-2 border-charcoal p-3 bg-white outline-none focus:bg-acid/10 shadow-brutal-sm"
                />
              </div>

              <div>
                <label className="block font-mono text-xs font-bold text-charcoal uppercase mb-1.5">
                  1-on-1 Studio Critique Rate (₹ INR / Hour)
                </label>
                <input
                  type="number"
                  required
                  value={profileRate}
                  onChange={(e) => setProfileRate(e.target.value)}
                  className="w-full font-mono text-xs rounded-xl border-2 border-charcoal p-3 bg-white outline-none focus:bg-acid/10 shadow-brutal-sm"
                />
              </div>

              <div>
                <label className="block font-mono text-xs font-bold text-charcoal uppercase mb-1.5">
                  Mediums & Craft Specialties (comma-separated)
                </label>
                <input
                  type="text"
                  value={profileSkills}
                  onChange={(e) => setProfileSkills(e.target.value)}
                  placeholder="Street Art, Acrylics, Sound Synthesis, Ceramic Wheel"
                  className="w-full font-mono text-xs rounded-xl border-2 border-charcoal p-3 bg-white outline-none focus:bg-acid/10 shadow-brutal-sm"
                />
              </div>

              <div>
                <label className="block font-mono text-xs font-bold text-charcoal uppercase mb-1.5">
                  Artist Biography & Pedagogy
                </label>
                <textarea
                  rows={5}
                  value={profileBio}
                  onChange={(e) => setProfileBio(e.target.value)}
                  className="w-full font-mono text-xs rounded-xl border-2 border-charcoal p-3 bg-white outline-none focus:bg-acid/10 shadow-brutal-sm"
                  placeholder="Artistic background, gallery exhibits, philosophies, and masterclass structure..."
                />
              </div>

              <button
                type="submit"
                disabled={savingProfile}
                className="px-6 py-3 rounded-xl bg-forest text-acid font-mono font-bold text-xs border-2 border-charcoal shadow-brutal hover:-translate-y-0.5 active:translate-y-0 transition disabled:opacity-50"
              >
                {savingProfile ? 'ARCHIVING CHANGES...' : 'SAVE DOSSIER UPDATES'}
              </button>
            </form>
          </div>
        )}

        {/* Tab 6: Teacher Verification Workflow */}
        {activeTab === 'verification' && (
          <div className="max-w-3xl bg-gallery-canvas p-6 sm:p-8 rounded-2xl border-2 border-charcoal shadow-brutal space-y-6">
            <div className="flex items-center gap-4 border-b border-charcoal/10 pb-4">
              <div className="w-12 h-12 rounded-xl bg-acid text-charcoal border-2 border-charcoal shadow-brutal-sm flex items-center justify-center font-bold">
                <ShieldCheck className="w-7 h-7" />
              </div>
              <div>
                <h3 className="font-display font-bold text-xl text-charcoal">Resident Artist Verification</h3>
                <p className="font-mono text-xs text-charcoal/70">
                  Current Status:{' '}
                  <strong className="uppercase font-bold text-forest bg-acid px-2 py-0.5 rounded border border-charcoal">
                    {profile?.verificationStatus || 'Unverified'}
                  </strong>
                </p>
              </div>
            </div>

            {profile?.verificationStatus === 'verified' ? (
              <div className="p-5 rounded-xl bg-acid/30 border-2 border-charcoal shadow-brutal text-xs font-medium space-y-2">
                <p className="font-display font-bold text-sm text-charcoal flex items-center gap-2">
                  <CheckCircle2 className="w-5 h-5 text-forest" /> Your atelier account holds Official Resident Artist status!
                </p>
                <p className="font-mono text-charcoal/80">
                  An official verified emblem appears on your public monograph and your exhibitions enjoy priority placement on the Gallery Wall.
                </p>
              </div>
            ) : (
              <form onSubmit={handleVerificationRequest} className="space-y-5">
                <p className="font-sans text-xs text-charcoal/80 leading-relaxed">
                  Submit credentials of your artistic practice (degree, museum catalog citations, exhibition portfolio, or verified web link) for appraisal by the Chief Curatorial Board.
                </p>

                <div>
                  <label className="block font-mono text-xs font-bold text-charcoal uppercase mb-1.5">
                    Portfolio or Exhibition Monograph URL *
                  </label>
                  <input
                    type="url"
                    required
                    value={verificationDocUrl}
                    onChange={(e) => setVerificationDocUrl(e.target.value)}
                    placeholder="https://drive.google.com/... or https://instagram.com/... or https://behance.net/..."
                    className="w-full font-mono text-xs rounded-xl border-2 border-charcoal p-3 bg-white outline-none focus:bg-acid/10 shadow-brutal-sm"
                  />
                </div>

                <div>
                  <label className="block font-mono text-xs font-bold text-charcoal uppercase mb-1.5">
                    Curatorial Cover Letter & Experience
                  </label>
                  <textarea
                    rows={4}
                    value={verificationNote}
                    onChange={(e) => setVerificationNote(e.target.value)}
                    placeholder="Detail your years of apprentice mentorship, gallery representations, solo shows, or mastercraft awards..."
                    className="w-full font-mono text-xs rounded-xl border-2 border-charcoal p-3 bg-white outline-none focus:bg-acid/10 shadow-brutal-sm"
                  />
                </div>

                <button
                  type="submit"
                  disabled={submittingVerification}
                  className="px-6 py-3 rounded-xl bg-forest text-acid font-mono font-bold text-xs border-2 border-charcoal shadow-brutal hover:-translate-y-0.5 active:translate-y-0 transition disabled:opacity-50"
                >
                  {submittingVerification ? 'SUBMITTING DOSSIER...' : 'SUBMIT VERIFICATION DOSSIER'}
                </button>
              </form>
            )}
          </div>
        )}
      </div>

      {/* Create Course Modal */}
      {showCreateCourseModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-charcoal/80 backdrop-blur-sm p-4 overflow-y-auto">
          <div className="relative w-full max-w-lg bg-gallery-canvas rounded-2xl border-2 border-charcoal p-6 sm:p-8 shadow-brutal-xl space-y-5 my-8">
            <div className="flex items-center justify-between border-b border-charcoal/10 pb-3">
              <div>
                <span className="font-mono text-[10px] font-bold text-forest uppercase tracking-widest bg-acid px-2 py-0.5 rounded border border-charcoal">
                  NEW EXHIBITION
                </span>
                <h3 className="font-display font-bold text-xl text-charcoal mt-1">Curate Masterclass Exhibition</h3>
              </div>
              <button
                onClick={() => setShowCreateCourseModal(false)}
                className="p-1 rounded-lg border border-charcoal hover:bg-gallery-mat"
              >
                <X className="w-5 h-5 text-charcoal" />
              </button>
            </div>

            <form onSubmit={handleCreateCourse} className="space-y-4">
              <div>
                <label className="block font-mono text-xs font-bold text-charcoal uppercase mb-1">Title *</label>
                <input
                  type="text"
                  required
                  value={newCourseTitle}
                  onChange={(e) => setNewCourseTitle(e.target.value)}
                  placeholder="e.g. Master Screenprinting & Layered Wheatpaste"
                  className="w-full font-mono text-xs rounded-xl border-2 border-charcoal p-2.5 bg-white outline-none shadow-brutal-sm"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-mono text-xs font-bold text-charcoal uppercase mb-1">Gallery Wing *</label>
                  <select
                    value={newCourseCat}
                    onChange={(e) => setNewCourseCat(e.target.value)}
                    className="w-full font-mono text-xs rounded-xl border-2 border-charcoal p-2.5 bg-white outline-none shadow-brutal-sm"
                  >
                    {categories.map((c) => (
                      <option key={c._id} value={c._id}>
                        {c.name}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block font-mono text-xs font-bold text-charcoal uppercase mb-1">Acquisition Fee (₹) *</label>
                  <input
                    type="number"
                    required
                    value={newCoursePrice}
                    onChange={(e) => setNewCoursePrice(e.target.value)}
                    className="w-full font-mono text-xs rounded-xl border-2 border-charcoal p-2.5 bg-white outline-none shadow-brutal-sm"
                  />
                </div>
              </div>

              <div>
                <label className="block font-mono text-xs font-bold text-charcoal uppercase mb-1">Exhibit Canvas Image URL</label>
                <input
                  type="url"
                  value={newCourseThumbnail}
                  onChange={(e) => setNewCourseThumbnail(e.target.value)}
                  placeholder="https://images.unsplash.com/..."
                  className="w-full font-mono text-xs rounded-xl border-2 border-charcoal p-2.5 bg-white outline-none shadow-brutal-sm"
                />
              </div>

              <div>
                <label className="block font-mono text-xs font-bold text-charcoal uppercase mb-1">Exhibition Description *</label>
                <textarea
                  required
                  rows={4}
                  value={newCourseDesc}
                  onChange={(e) => setNewCourseDesc(e.target.value)}
                  placeholder="Comprehensive course syllabus, studio supplies required, and apprentice outcomes..."
                  className="w-full font-mono text-xs rounded-xl border-2 border-charcoal p-2.5 bg-white outline-none shadow-brutal-sm"
                />
              </div>

              <div className="flex items-center justify-end gap-3 pt-3 border-t border-charcoal/10">
                <button
                  type="button"
                  onClick={() => setShowCreateCourseModal(false)}
                  className="px-4 py-2 font-mono text-xs font-bold text-charcoal hover:bg-gallery-mat rounded-xl border border-charcoal"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={creatingCourse}
                  className="px-6 py-2.5 rounded-xl bg-forest text-acid font-mono font-bold text-xs border-2 border-charcoal shadow-brutal hover:-translate-y-0.5 active:translate-y-0 transition"
                >
                  {creatingCourse ? 'MOUNTING...' : 'PUBLISH EXHIBITION'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Add Lesson Modal */}
      {selectedCourseForLesson && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-charcoal/80 backdrop-blur-sm p-4 overflow-y-auto">
          <div className="relative w-full max-w-lg bg-gallery-canvas rounded-2xl border-2 border-charcoal p-6 sm:p-8 shadow-brutal-xl space-y-5 my-8">
            <div className="flex items-center justify-between border-b border-charcoal/10 pb-3">
              <div>
                <span className="font-mono text-[10px] font-bold text-forest uppercase tracking-widest bg-acid px-2 py-0.5 rounded border border-charcoal">
                  STUDIO LESSON
                </span>
                <h3 className="font-display font-bold text-xl text-charcoal mt-1">
                  Add Lesson to "{selectedCourseForLesson.title}"
                </h3>
              </div>
              <button
                onClick={() => setSelectedCourseForLesson(null)}
                className="p-1 rounded-lg border border-charcoal hover:bg-gallery-mat"
              >
                <X className="w-5 h-5 text-charcoal" />
              </button>
            </div>

            <form onSubmit={handleAddLesson} className="space-y-4">
              <div>
                <label className="block font-mono text-xs font-bold text-charcoal uppercase mb-1">Lesson Title *</label>
                <input
                  type="text"
                  required
                  value={lessonTitle}
                  onChange={(e) => setLessonTitle(e.target.value)}
                  placeholder="e.g. Lesson 01: Pigment Grinding & Surface Preparation"
                  className="w-full font-mono text-xs rounded-xl border-2 border-charcoal p-2.5 bg-white outline-none shadow-brutal-sm"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-mono text-xs font-bold text-charcoal uppercase mb-1">Duration (min)</label>
                  <input
                    type="number"
                    value={lessonDuration}
                    onChange={(e) => setLessonDuration(Number(e.target.value))}
                    className="w-full font-mono text-xs rounded-xl border-2 border-charcoal p-2.5 bg-white outline-none shadow-brutal-sm"
                  />
                </div>
                <div className="flex items-center pt-6">
                  <label className="flex items-center gap-2 font-mono text-xs font-bold text-charcoal cursor-pointer">
                    <input
                      type="checkbox"
                      checked={isLessonPreview}
                      onChange={(e) => setIsLessonPreview(e.target.checked)}
                      className="rounded border-charcoal text-forest focus:ring-forest"
                    />
                    <span>Open Atelier Preview</span>
                  </label>
                </div>
              </div>

              <div>
                <label className="block font-mono text-xs font-bold text-charcoal uppercase mb-1">Video Recording URL</label>
                <input
                  type="url"
                  value={lessonVideoUrl}
                  onChange={(e) => setLessonVideoUrl(e.target.value)}
                  placeholder="https://..."
                  className="w-full font-mono text-xs rounded-xl border-2 border-charcoal p-2.5 bg-white outline-none shadow-brutal-sm"
                />
              </div>

              <div>
                <label className="block font-mono text-xs font-bold text-charcoal uppercase mb-1">Studio Notes & Critique Prompt</label>
                <textarea
                  rows={4}
                  value={lessonContent}
                  onChange={(e) => setLessonContent(e.target.value)}
                  placeholder="Art supplies list, reference sketches, and homework instructions..."
                  className="w-full font-mono text-xs rounded-xl border-2 border-charcoal p-2.5 bg-white outline-none shadow-brutal-sm"
                />
              </div>

              <div className="flex items-center justify-end gap-3 pt-3 border-t border-charcoal/10">
                <button
                  type="button"
                  onClick={() => setSelectedCourseForLesson(null)}
                  className="px-4 py-2 font-mono text-xs font-bold text-charcoal hover:bg-gallery-mat rounded-xl border border-charcoal"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={addingLesson}
                  className="px-6 py-2.5 rounded-xl bg-forest text-acid font-mono font-bold text-xs border-2 border-charcoal shadow-brutal hover:-translate-y-0.5 active:translate-y-0 transition"
                >
                  {addingLesson ? 'ADDING...' : 'ADD STUDIO LESSON'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Schedule Live Class Modal */}
      {showCreateClassModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-charcoal/80 backdrop-blur-sm p-4 overflow-y-auto">
          <div className="relative w-full max-w-lg bg-gallery-canvas rounded-2xl border-2 border-charcoal p-6 sm:p-8 shadow-brutal-xl space-y-5 my-8">
            <div className="flex items-center justify-between border-b border-charcoal/10 pb-3">
              <div>
                <span className="font-mono text-[10px] font-bold text-forest uppercase tracking-widest bg-acid px-2 py-0.5 rounded border border-charcoal">
                  LIVE ATELIER
                </span>
                <h3 className="font-display font-bold text-xl text-charcoal mt-1">Schedule Live Masterclass</h3>
              </div>
              <button
                onClick={() => setShowCreateClassModal(false)}
                className="p-1 rounded-lg border border-charcoal hover:bg-gallery-mat"
              >
                <X className="w-5 h-5 text-charcoal" />
              </button>
            </div>

            <form onSubmit={handleScheduleClass} className="space-y-4">
              <div>
                <label className="block font-mono text-xs font-bold text-charcoal uppercase mb-1">Session Title *</label>
                <input
                  type="text"
                  required
                  value={classTitle}
                  onChange={(e) => setClassTitle(e.target.value)}
                  placeholder="e.g. Live Portrait Critique & Wash Technique Clinic"
                  className="w-full font-mono text-xs rounded-xl border-2 border-charcoal p-2.5 bg-white outline-none shadow-brutal-sm"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-mono text-xs font-bold text-charcoal uppercase mb-1">Wing *</label>
                  <select
                    value={classCat}
                    onChange={(e) => setClassCat(e.target.value)}
                    className="w-full font-mono text-xs rounded-xl border-2 border-charcoal p-2.5 bg-white outline-none shadow-brutal-sm"
                  >
                    {categories.map((c) => (
                      <option key={c._id} value={c._id}>
                        {c.name}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block font-mono text-xs font-bold text-charcoal uppercase mb-1">Scheduled Date & Time *</label>
                  <input
                    type="datetime-local"
                    required
                    value={classTime}
                    onChange={(e) => setClassTime(e.target.value)}
                    className="w-full font-mono text-xs rounded-xl border-2 border-charcoal p-2.5 bg-white outline-none shadow-brutal-sm"
                  />
                </div>
              </div>

              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="block font-mono text-xs font-bold text-charcoal uppercase mb-1">Duration (min)</label>
                  <input
                    type="number"
                    value={classDuration}
                    onChange={(e) => setClassDuration(e.target.value)}
                    className="w-full font-mono text-xs rounded-xl border-2 border-charcoal p-2.5 bg-white outline-none shadow-brutal-sm"
                  />
                </div>
                <div>
                  <label className="block font-mono text-xs font-bold text-charcoal uppercase mb-1">Pass Fee (₹)</label>
                  <input
                    type="number"
                    value={classPrice}
                    onChange={(e) => setClassPrice(e.target.value)}
                    className="w-full font-mono text-xs rounded-xl border-2 border-charcoal p-2.5 bg-white outline-none shadow-brutal-sm"
                  />
                </div>
                <div>
                  <label className="block font-mono text-xs font-bold text-charcoal uppercase mb-1">Easel Limit</label>
                  <input
                    type="number"
                    value={classCapacity}
                    onChange={(e) => setClassCapacity(e.target.value)}
                    className="w-full font-mono text-xs rounded-xl border-2 border-charcoal p-2.5 bg-white outline-none shadow-brutal-sm"
                  />
                </div>
              </div>

              <div>
                <label className="block font-mono text-xs font-bold text-charcoal uppercase mb-1">Workshop Brief</label>
                <textarea
                  rows={3}
                  value={classDesc}
                  onChange={(e) => setClassDesc(e.target.value)}
                  placeholder="Outline what techniques and portfolio pieces will be reviewed..."
                  className="w-full font-mono text-xs rounded-xl border-2 border-charcoal p-2.5 bg-white outline-none shadow-brutal-sm"
                />
              </div>

              <div className="flex items-center justify-end gap-3 pt-3 border-t border-charcoal/10">
                <button
                  type="button"
                  onClick={() => setShowCreateClassModal(false)}
                  className="px-4 py-2 font-mono text-xs font-bold text-charcoal hover:bg-gallery-mat rounded-xl border border-charcoal"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={schedulingClass}
                  className="px-6 py-2.5 rounded-xl bg-forest text-acid font-mono font-bold text-xs border-2 border-charcoal shadow-brutal hover:-translate-y-0.5 active:translate-y-0 transition"
                >
                  {schedulingClass ? 'SCHEDULING...' : 'SCHEDULE ATELIER'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Video Upload Modal */}
      {showUploadVideoModal && (
        <VideoUploadModal
          isOpen={showUploadVideoModal}
          onClose={() => setShowUploadVideoModal(false)}
          categories={categories}
          courses={courses}
          onSuccess={fetchDashboard}
        />
      )}

      {/* Subscription Modal */}
      {showSubscriptionModal && (
        <SubscriptionModal
          isOpen={showSubscriptionModal}
          onClose={() => setShowSubscriptionModal(false)}
          currentPlan={profile?.subscriptionTier || 'basic'}
          onSuccess={fetchDashboard}
        />
      )}

      {/* Live Jitsi Room */}
      {activeLiveMeeting && (
        <JitsiMeetingModal
          isOpen={Boolean(activeLiveMeeting)}
          onClose={() => setActiveLiveMeeting(null)}
          liveClass={activeLiveMeeting}
        />
      )}
    </div>
  );
};
