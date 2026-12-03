import React, { useState, useEffect, useMemo } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import {
  ArrowLeft,
  ShieldCheck,
  MapPin,
  Globe,
  Clock,
  Calendar,
  Star,
  UserPlus,
  UserCheck,
  Award,
  CreditCard,
  Film,
  Edit2,
  Trash2,
  AlertCircle,
  ArrowLeftRight,
  FileText,
  Info,
} from 'lucide-react';
import storageService from '../services/storageService.js';
import { useAuth } from '../context/AuthContext.js';
import { useToast } from '../context/ToastContext.js';
import { TeacherDirectoryItem, TeacherReviewRecord, ReelItem, PortfolioItem } from '../types/index.js';
import { formatCurrencyINR, formatDateIST } from '../utils/formatters.js';
import { StatusPill } from '../components/common/StatusPill.js';
import { Card } from '../components/common/Card.js';
import { Button } from '../components/common/Button.js';
import { Modal } from '../components/common/Modal.js';
import { DemoBookingModal } from '../components/course/DemoBookingModal.js';
import { FlexibleBookingModal } from '../components/scheduling/FlexibleBookingModal.js';

export const TeacherProfilePage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const { user } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const [teacher, setTeacher] = useState<TeacherDirectoryItem | null>(null);
  const [reviews, setReviews] = useState<TeacherReviewRecord[]>([]);
  const [reels, setReels] = useState<ReelItem[]>([]);
  const [loading, setLoading] = useState(true);

  const [showDemoModal, setShowDemoModal] = useState(false);
  const [showFlexibleModal, setShowFlexibleModal] = useState(false);
  const [flexibleDefaultTab, setFlexibleDefaultTab] = useState<'individual' | 'group'>('individual');
  const [showExchangeModal, setShowExchangeModal] = useState(false);
  const [exchangeOfferedSkill, setExchangeOfferedSkill] = useState('');
  const [exchangeRequestedSkill, setExchangeRequestedSkill] = useState('');
  const [exchangeSchedule, setExchangeSchedule] = useState('Saturday 05:00 PM IST');
  const [exchangeMessage, setExchangeMessage] = useState('');
  const [lightboxItem, setLightboxItem] = useState<PortfolioItem | null>(null);

  // Review state
  const [reviewSort, setReviewSort] = useState<'newest' | 'highest' | 'lowest'>('newest');
  const [reviewsVisible, setReviewsVisible] = useState(4);
  const [showReviewForm, setShowReviewForm] = useState(false);
  const [overallRating, setOverallRating] = useState(5);
  const [teachingQuality, setTeachingQuality] = useState(5);
  const [communication, setCommunication] = useState(5);
  const [classExperience, setClassExperience] = useState(5);
  const [feedback, setFeedback] = useState('');
  const [previewReview, setPreviewReview] = useState(false);
  const [reviewError, setReviewError] = useState('');

  const loadData = () => {
    if (!id) return;
    const found = storageService.getTeacherById(id);
    setTeacher(found);
    if (found) {
      setReviews(storageService.getReviewsForTeacher(found.userId));
      setReels(storageService.getTeacherReels(found.userId));
    }
    setLoading(false);
  };

  useEffect(() => {
    loadData();
    const onUpdate = () => loadData();
    window.addEventListener('skillsync-storage-update', onUpdate);
    return () => window.removeEventListener('skillsync-storage-update', onUpdate);
  }, [id]);

  const ratingStats = useMemo(() => {
    if (!teacher) return null;
    return storageService.computeTeacherRating(teacher.userId);
  }, [teacher, reviews]);

  const sortedReviews = useMemo(() => {
    const copy = [...reviews];
    if (reviewSort === 'highest') return copy.sort((a, b) => b.overallRating - a.overallRating);
    if (reviewSort === 'lowest') return copy.sort((a, b) => a.overallRating - b.overallRating);
    return copy.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
  }, [reviews, reviewSort]);

  const existingMyReview = useMemo(() => {
    if (!user || !teacher) return null;
    return reviews.find((r) => r.learnerId === user.id) || null;
  }, [user, teacher, reviews]);

  const canReview = useMemo(() => {
    if (!user || !teacher) return false;
    return storageService.canLearnerReviewTeacher(user.id, teacher.userId);
  }, [user, teacher]);

  const isFollowing = user && teacher ? storageService.isFollowingTeacher(user.id, teacher.userId) : false;

  if (loading) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center bg-[#FFFFFF]">
        <div className="w-10 h-10 border-2 border-[#111111] border-t-[#8655FF] animate-spin" />
      </div>
    );
  }

  if (!teacher) {
    return (
      <div className="min-h-[60vh] bg-[#FFFFFF] flex items-center justify-center p-6">
        <Card className="max-w-md w-full text-center space-y-4">
          <h1 className="font-anton text-3xl uppercase text-[#111111]">TEACHER NOT FOUND</h1>
          <p className="font-sans text-sm text-[#888888]">This teacher profile is unavailable.</p>
          <Link to="/teachers">
            <Button variant="secondary" icon={<ArrowLeft className="w-4 h-4" />}>
              Find Teachers
            </Button>
          </Link>
        </Card>
      </div>
    );
  }

  const handleFollow = () => {
    if (!user) {
      showToast('Please log in to follow', 'info');
      navigate('/login');
      return;
    }
    try {
      const res = storageService.toggleFollowTeacher(teacher.userId, user.id);
      showToast(res.following ? 'Following teacher' : 'Unfollowed teacher', 'success');
      loadData();
    } catch (err: any) {
      showToast(err.message, 'error');
    }
  };

  const handleOpenEditReview = () => {
    if (existingMyReview) {
      setOverallRating(existingMyReview.overallRating);
      setTeachingQuality(existingMyReview.teachingQuality);
      setCommunication(existingMyReview.communication);
      setClassExperience(existingMyReview.classExperience);
      setFeedback(existingMyReview.feedback);
    }
    setPreviewReview(false);
    setReviewError('');
    setShowReviewForm(true);
  };

  const handleSubmitReview = () => {
    if (!user) return;
    const trimmed = feedback.trim();
    if (trimmed && (trimmed.length < 10 || trimmed.length > 500)) {
      setReviewError('Feedback must be 10–500 characters if provided.');
      return;
    }
    try {
      storageService.submitOrUpdateReview({
        teacherId: teacher.userId,
        learnerId: user.id,
        overallRating,
        teachingQuality,
        communication,
        classExperience,
        feedback: trimmed,
      });
      showToast('Review saved!', 'success');
      setShowReviewForm(false);
      setPreviewReview(false);
      loadData();
    } catch (err: any) {
      setReviewError(err.message);
    }
  };

  const StarSelector: React.FC<{ label: string; value: number; onChange: (n: number) => void }> = ({
    label,
    value,
    onChange,
  }) => (
    <div className="flex items-center justify-between gap-3">
      <span className="font-mono text-xs font-bold text-ink uppercase">{label}</span>
      <div className="flex items-center gap-1">
        {[1, 2, 3, 4, 5].map((star) => (
          <button
            key={star}
            type="button"
            onClick={() => onChange(star)}
            aria-label={`${label}: ${star} stars`}
            className="p-1"
          >
            <Star
              className={`w-5 h-5 ${star <= value ? 'fill-mustard text-ink' : 'text-ink/25'}`}
            />
          </button>
        ))}
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-[#FFFFFF] py-8 sm:py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-6xl mx-auto space-y-8">
        <Link
          to="/teachers"
          className="inline-flex items-center gap-2 font-mono text-xs font-bold uppercase tracking-widest text-[#111111] hover:text-[#8655FF]"
        >
          <ArrowLeft className="w-4 h-4" /> BACK TO FIND TEACHERS
        </Link>

        {/* Main Profile Header Card */}
        <Card accent="teacher" padding="lg" className="space-y-6">
          <div className="flex flex-col lg:flex-row lg:items-start justify-between gap-6">
            <div className="flex flex-col sm:flex-row items-center sm:items-start gap-5 text-center sm:text-left">
              <img
                src={teacher.user.avatar}
                alt={teacher.user.fullName}
                className="w-28 h-28 rounded-none object-cover border border-[#111111] grayscale hover:grayscale-0 transition-all shrink-0"
              />
              <div className="space-y-2.5">
                <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2.5">
                  <h1 className="font-anton text-4xl sm:text-5xl uppercase text-[#111111] tracking-tight leading-none">
                    {teacher.user.fullName}
                  </h1>
                  {teacher.verificationStatus === 'Verified' ? (
                    <span className="inline-flex items-center gap-1 px-2.5 py-1 bg-[#D7FF38] text-[#111111] border border-[#111111] rounded-none font-mono text-[11px] font-bold uppercase tracking-widest">
                      <ShieldCheck className="w-3.5 h-3.5" /> VERIFIED TEACHER
                    </span>
                  ) : (
                    <StatusPill status="Verification in progress" tone="pending" size="md" />
                  )}
                </div>

                <p className="font-mono text-sm font-bold uppercase text-[#8655FF]">{teacher.title}</p>

                <div className="flex flex-wrap items-center justify-center sm:justify-start gap-4 font-mono text-xs text-[#666666]">
                  <span className="inline-flex items-center gap-1 text-[#111111] font-bold">
                    <Star className="w-4 h-4 fill-[#111111] text-[#111111]" />
                    {ratingStats?.count ? `${ratingStats.average} (${ratingStats.count} REVIEWS)` : 'NEW TEACHER'}
                  </span>
                  <span className="inline-flex items-center gap-1">
                    <MapPin className="w-3.5 h-3.5 text-[#8655FF]" /> {teacher.location}
                  </span>
                  <span className="inline-flex items-center gap-1">
                    <Globe className="w-3.5 h-3.5 text-[#8655FF]" /> {teacher.languages.join(', ')}
                  </span>
                  <span className="inline-flex items-center gap-1">
                    <Clock className="w-3.5 h-3.5 text-[#8655FF]" /> {teacher.experienceYears} YRS EXP
                  </span>
                </div>

                <div className="flex flex-wrap justify-center sm:justify-start gap-2 pt-1">
                  {teacher.skills.map((skill) => (
                    <span
                      key={skill}
                      className="px-2.5 py-1 bg-[#F7F7F7] border border-[#E5E5E5] rounded-none font-mono text-xs font-bold uppercase text-[#111111]"
                    >
                      {skill}
                    </span>
                  ))}
                </div>
              </div>
            </div>

            {/* Right Action & Fee Card */}
            <div className="w-full lg:w-80 bg-[#F7F7F7] border border-[#111111] rounded-none p-5 sm:p-6 space-y-4 shrink-0">
              <div className="flex items-baseline justify-between border-b border-[#E5E5E5] pb-3">
                <div>
                  <span className="font-mono text-[11px] uppercase tracking-widest text-[#666666] block">
                    MONTHLY PLAN
                  </span>
                  <span className="font-anton text-3xl sm:text-4xl text-[#111111]">{formatCurrencyINR(teacher.monthlyFee)}</span>
                  <span className="font-mono text-xs text-[#666666]">/MO</span>
                </div>
                <span className="font-mono text-xs font-bold text-[#111111]">
                  {formatCurrencyINR(teacher.pricePerClass)}/CLASS
                </span>
              </div>

              <div className="flex items-center justify-between font-mono text-xs uppercase">
                <span className="text-[#666666]">MODE: <strong className="text-[#111111]">ONLINE</strong></span>
                <span
                  className={`px-2.5 py-0.5 rounded-none border font-bold ${teacher.hasFreeDemo
                    ? 'bg-[#D7FF38] text-[#111111] border-[#111111]'
                    : 'bg-[#FFFFFF] text-[#666666] border-[#E5E5E5]'
                    }`}
                >
                  {teacher.hasFreeDemo ? `${teacher.demoDurationMinutes}M FREE DEMO` : 'NO FREE DEMO'}
                </span>
              </div>

              <div className="space-y-2.5">
                {teacher.hasFreeDemo && (
                  <Button
                    type="button"
                    variant="learner"
                    className="w-full"
                    onClick={() => {
                      if (!user) {
                        navigate('/login');
                        return;
                      }
                      if (user.id === teacher.userId) {
                        showToast('Cannot book demo with yourself', 'error');
                        return;
                      }
                      setShowDemoModal(true);
                    }}
                    icon={<Calendar className="w-4 h-4" />}
                  >
                    BOOK FREE DEMO
                  </Button>
                )}

                <Button
                  type="button"
                  variant="teacher"
                  className="w-full"
                  onClick={() => {
                    if (!user) {
                      navigate('/login');
                      return;
                    }
                    navigate(`/subscribe/${teacher.userId}`);
                  }}
                  icon={<CreditCard className="w-4 h-4" />}
                >
                  Subscribe Monthly
                </Button>

                <Button
                  type="button"
                  variant="secondary"
                  className="w-full"
                  onClick={() => {
                    if (!user) {
                      navigate('/login');
                      return;
                    }
                    setFlexibleDefaultTab('individual');
                    setShowFlexibleModal(true);
                  }}
                  icon={<Clock className="w-4 h-4" />}
                >
                  FLEXIBLE 1-ON-1 SCHEDULE
                </Button>

                <Button
                  type="button"
                  variant="secondary"
                  className="w-full"
                  onClick={() => {
                    if (!user) {
                      navigate('/login');
                      return;
                    }
                    setFlexibleDefaultTab('group');
                    setShowFlexibleModal(true);
                  }}
                >
                  GROUP COHORTS & TIERS
                </Button>

                <Button
                  type="button"
                  variant="secondary"
                  size="sm"
                  className="w-full"
                  disabled={user?.id === teacher.userId}
                  onClick={handleFollow}
                  icon={isFollowing ? <UserCheck className="w-4 h-4" /> : <UserPlus className="w-4 h-4" />}
                >
                  {isFollowing ? 'Following' : 'Follow'} ({teacher.followersCount})
                </Button>

                {teacher.openToSkillExchange && (
                  <Button
                    type="button"
                    variant="secondary"
                    size="sm"
                    className="w-full"
                    disabled={user?.id === teacher.userId}
                    onClick={() => {
                      if (!user) {
                        navigate('/login');
                        return;
                      }
                      if (!user.teacherProfile) {
                        showToast('Activate your Teacher profile to propose a 1-on-1 Skill Exchange', 'info');
                        navigate('/register/teacher');
                        return;
                      }
                      setExchangeOfferedSkill(user.teacherProfile.skills[0] || '');
                      setExchangeRequestedSkill(teacher.skills[0] || '');
                      setShowExchangeModal(true);
                    }}
                    icon={<ArrowLeftRight className="w-4 h-4 text-[#8655FF]" />}
                  >
                    Propose Skill Exchange
                  </Button>
                )}
              </div>
            </div>
          </div>

          <div className="pt-5 border-t border-[#E5E5E5] space-y-2.5">
            <h2 className="font-mono text-xs font-bold uppercase tracking-wider text-[#111111]">About This Teacher</h2>
            <p className="font-sans text-sm sm:text-base text-[#333333] leading-relaxed">{teacher.bio}</p>
            <p className="font-mono text-xs text-[#666666] pt-1">
              Available Days: {teacher.availableDays.join(', ')} • Class Duration: {teacher.classDurationMinutes} min
            </p>
          </div>
        </Card>

        {/* Certificates & Portfolio */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <Card className="space-y-4">
            <div className="flex items-center justify-between border-b border-[#E5E5E5] pb-3">
              <h2 className="font-anton text-2xl uppercase text-[#111111] flex items-center gap-2">
                <Award className="w-5 h-5 text-[#8655FF]" />
                CERTIFICATES
              </h2>
              <span className="font-mono text-xs text-[#666666]">{teacher.certificates.length} LISTED</span>
            </div>
            {teacher.certificates.length === 0 ? (
              <p className="font-sans text-sm text-[#666666]">No certificates listed yet.</p>
            ) : (
              <div className="space-y-2.5">
                {teacher.certificates.map((cert) => (
                  <div
                    key={cert.id}
                    className="p-4 bg-[#F7F7F7] border border-[#E5E5E5] rounded-none flex items-center justify-between gap-3"
                  >
                    <div>
                      <p className="font-sans text-sm sm:text-base font-bold text-[#111111]">{cert.name}</p>
                      <p className="font-mono text-xs text-[#666666] mt-0.5">
                        {cert.issuingOrganization} • {cert.type}
                      </p>
                      {cert.status === 'Rejected' && cert.rejectionReason && (
                        <p className="font-mono text-[11px] font-bold text-[#111111] bg-[#D7FF38] border border-[#111111] px-2 py-0.5 mt-1 inline-block">
                          Rejected: {cert.rejectionReason}
                        </p>
                      )}
                    </div>
                    <StatusPill status={cert.status} />
                  </div>
                ))}
              </div>
            )}

            {/* Trust & 4-Pillar Verification Breakdown */}
            <div className="pt-4 border-t border-[#E5E5E5] space-y-3">
              <div className="flex items-center justify-between">
                <span className="font-mono text-xs font-bold uppercase text-[#111111] flex items-center gap-1.5">
                  <Info className="w-4 h-4 text-[#8655FF]" />
                  VERIFICATION &amp; TRUST BREAKDOWN
                </span>
                <StatusPill status={teacher.verificationStatus} />
              </div>

              <div className="grid grid-cols-2 gap-2 text-xs font-mono">
                <div className="p-2.5 bg-[#F7F7F7] border border-[#E5E5E5] flex items-center justify-between gap-2">
                  <span className="text-[#555555]">KYC IDENTITY</span>
                  <StatusPill status={teacher.kycStatus} />
                </div>
                <div className="p-2.5 bg-[#F7F7F7] border border-[#E5E5E5] flex items-center justify-between gap-2">
                  <span className="text-[#555555]">SKILL CHECK</span>
                  <StatusPill
                    status={
                      teacher.verificationBreakdown?.skillAssessment?.status === 'Passed'
                        ? `Passed (${teacher.verificationBreakdown.skillAssessment.score}%)`
                        : teacher.verificationBreakdown?.skillAssessment?.status || 'Pending'
                    }
                  />
                </div>
                <div className="p-2.5 bg-[#F7F7F7] border border-[#E5E5E5] flex items-center justify-between gap-2">
                  <span className="text-[#555555]">DEMO EVAL</span>
                  <StatusPill
                    status={teacher.verificationBreakdown?.demoEvaluation?.status || 'Pending Evaluation'}
                  />
                </div>
                <div className="p-2.5 bg-[#F7F7F7] border border-[#E5E5E5] flex items-center justify-between gap-2">
                  <span className="text-[#555555]">RESUME / CV</span>
                  <span className="inline-flex items-center gap-1 font-bold text-[#111111] truncate">
                    <FileText className="w-3.5 h-3.5 text-[#8655FF] shrink-0" />
                    <span className="truncate">{teacher.resume ? teacher.resume.fileName : 'Not uploaded'}</span>
                  </span>
                </div>
              </div>

              {teacher.verificationBreakdown?.demoEvaluation?.notes && (
                <p className="font-sans text-xs text-[#555555] bg-[#F7F7F7] border border-[#E5E5E5] p-2.5">
                  <strong>Evaluation note:</strong> {teacher.verificationBreakdown.demoEvaluation.notes}
                </p>
              )}

              <p className="font-mono text-[11px] text-[#666666] leading-relaxed">
                Verified badge requires simulated KYC, document review, skill assessment, and category demo evaluation. Preliminary AI screening never guarantees document authenticity; new skill categories stay Pending until specialist review.
              </p>
            </div>
          </Card>

          <Card className="space-y-4">
            <div className="border-b border-[#E5E5E5] pb-3">
              <h2 className="font-anton text-2xl uppercase text-[#111111]">PORTFOLIO</h2>
            </div>
            {teacher.portfolio.length === 0 ? (
              <p className="font-sans text-sm text-[#666666]">No portfolio items uploaded yet.</p>
            ) : (
              <div className="grid grid-cols-2 gap-3.5">
                {teacher.portfolio.map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setLightboxItem(item)}
                    className="text-left bg-[#F7F7F7] border border-[#111111] rounded-none overflow-hidden hover:border-[#8655FF] transition-colors"
                  >
                    {item.mediaUrl && item.type === 'image' ? (
                      <img src={item.mediaUrl} alt={item.title} className="w-full h-32 object-cover grayscale hover:grayscale-0 transition-all" />
                    ) : (
                      <div className="w-full h-32 bg-[#E5E5E5] flex items-center justify-center">
                        <Film className="w-7 h-7 text-[#8655FF]" />
                      </div>
                    )}
                    <div className="p-3">
                      <p className="font-sans text-xs sm:text-sm font-bold text-[#111111] truncate">{item.title}</p>
                      <p className="font-mono text-[11px] uppercase text-[#666666] truncate">{item.categoryTag}</p>
                    </div>
                  </button>
                ))}
              </div>
            )}
          </Card>
        </div>

        {/* Teacher's Reels */}
        {reels.length > 0 && (
          <Card className="space-y-4">
            <div className="flex items-center justify-between border-b border-[#E5E5E5] pb-3">
              <h2 className="font-anton text-2xl uppercase text-[#111111]">REELS BY {teacher.user.fullName}</h2>
              <Link to="/showcase" className="font-mono text-xs font-bold uppercase text-[#8655FF] hover:text-[#111111]">
                OPEN REELS FEED →
              </Link>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              {reels.map((r) => (
                <Link
                  key={r.id}
                  to="/showcase"
                  className="bg-[#F7F7F7] border border-[#111111] rounded-none overflow-hidden hover:border-[#8655FF] transition-colors"
                >
                  <img src={r.thumbnailUrl} alt={r.title} className="w-full h-40 object-cover grayscale hover:grayscale-0 transition-all" />
                  <div className="p-3.5">
                    <p className="font-sans text-sm font-bold text-[#111111] truncate">{r.title}</p>
                    <p className="font-mono text-xs text-[#666666] mt-0.5">{r.views} VIEWS • {r.likesCount} LIKES</p>
                  </div>
                </Link>
              ))}
            </div>
          </Card>
        )}

        {/* Reviews & Ratings Section */}
        <Card padding="lg" className="space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-[#E5E5E5] pb-4">
            <div>
              <h2 className="font-anton text-2xl sm:text-3xl uppercase text-[#111111]">REVIEWS & RATINGS</h2>
              <p className="font-sans text-sm text-[#555555] mt-1">
                Verified feedback from learners who attended classes.
              </p>
            </div>

            {user?.id !== teacher.userId && (
              canReview ? (
                <Button type="button" variant="learner" size="sm" onClick={handleOpenEditReview}>
                  {existingMyReview ? 'Edit Your Review' : 'Write a Review'}
                </Button>
              ) : (
                <span className="px-3 py-2 bg-[#F7F7F7] border border-[#E5E5E5] rounded-none font-mono text-xs uppercase text-[#888888]">
                  Complete a class to write a review
                </span>
              )
            )}
          </div>

          {/* Rating Breakdown */}
          {ratingStats && ratingStats.count > 0 && (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 p-4 bg-[#F7F7F7] border border-[#111111] rounded-none">
              <div className="flex flex-col items-center justify-center text-center border-b md:border-b-0 md:border-r border-[#E5E5E5] pb-4 md:pb-0">
                <span className="font-anton text-5xl text-[#111111]">{ratingStats.average}</span>
                <div className="flex items-center gap-1 my-1">
                  {[1, 2, 3, 4, 5].map((s) => (
                    <Star
                      key={s}
                      className={`w-4 h-4 ${s <= Math.round(ratingStats.average) ? 'fill-[#8655FF] text-[#8655FF]' : 'text-[#E5E5E5]'
                        }`}
                    />
                  ))}
                </div>
                <span className="font-mono text-xs uppercase text-[#888888]">{ratingStats.count} TOTAL REVIEWS</span>
              </div>

              {/* 5 to 1 Bar Distribution */}
              <div className="space-y-1.5 flex flex-col justify-center">
                {[5, 4, 3, 2, 1].map((star) => {
                  const cnt = ratingStats.distribution[star] || 0;
                  const pct = ratingStats.count > 0 ? Math.round((cnt / ratingStats.count) * 100) : 0;
                  return (
                    <div key={star} className="flex items-center gap-2 font-mono text-xs">
                      <span className="w-8 font-bold">{star} ★</span>
                      <div className="flex-1 h-2.5 bg-[#FFFFFF] border border-[#111111] rounded-none overflow-hidden">
                        <div className="h-full bg-[#8655FF]" style={{ width: `${pct}%` }} />
                      </div>
                      <span className="w-8 text-right text-[#888888]">{cnt}</span>
                    </div>
                  );
                })}
              </div>

              {/* 3 Sub-rating Averages */}
              <div className="space-y-2 flex flex-col justify-center font-mono text-xs uppercase">
                <div className="flex justify-between">
                  <span className="text-[#888888]">Teaching Quality</span>
                  <strong className="text-[#111111]">{ratingStats.teachingQualityAvg} / 5</strong>
                </div>
                <div className="flex justify-between">
                  <span className="text-[#888888]">Communication</span>
                  <strong className="text-[#111111]">{ratingStats.communicationAvg} / 5</strong>
                </div>
                <div className="flex justify-between">
                  <span className="text-[#888888]">Class Experience</span>
                  <strong className="text-[#111111]">{ratingStats.classExperienceAvg} / 5</strong>
                </div>
              </div>
            </div>
          )}

          {/* Review Write/Edit Form */}
          {showReviewForm && (
            <div className="p-5 bg-[#F7F7F7] border border-[#111111] rounded-none space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="font-anton text-lg uppercase text-[#111111]">
                  {existingMyReview ? 'EDIT YOUR REVIEW' : 'WRITE A REVIEW'}
                </h3>
                <button type="button" onClick={() => setShowReviewForm(false)} className="font-mono text-xs uppercase underline text-[#888888]">
                  Cancel
                </button>
              </div>

              {reviewError && (
                <p role="alert" className="text-xs font-mono font-bold text-[#111111] bg-[#D7FF38] border border-[#111111] px-3 py-2 flex items-center gap-1.5">
                  <AlertCircle className="w-4 h-4 shrink-0" />
                  {reviewError}
                </p>
              )}

              {!previewReview ? (
                <>
                  <div className="space-y-2.5 max-w-md">
                    <StarSelector label="Overall Rating *" value={overallRating} onChange={setOverallRating} />
                    <StarSelector label="Teaching Quality" value={teachingQuality} onChange={setTeachingQuality} />
                    <StarSelector label="Communication" value={communication} onChange={setCommunication} />
                    <StarSelector label="Class Experience" value={classExperience} onChange={setClassExperience} />
                  </div>

                  <div>
                    <div className="flex justify-between mb-1">
                      <label htmlFor="rev-fb" className="font-mono text-xs font-bold uppercase text-[#111111]">
                        Written Feedback (Optional, 10–500 chars)
                      </label>
                      <span className="font-mono text-xs text-[#888888]">{feedback.length}/500</span>
                    </div>
                    <textarea
                      id="rev-fb"
                      rows={3}
                      maxLength={500}
                      value={feedback}
                      onChange={(e) => setFeedback(e.target.value)}
                      placeholder="Share how the class felt and what you learned..."
                      className="w-full p-3 bg-[#FFFFFF] border border-[#111111] rounded-none font-sans text-sm outline-none"
                    />
                  </div>

                  <Button
                    type="button"
                    variant="secondary"
                    size="sm"
                    onClick={() => {
                      const trimmed = feedback.trim();
                      if (trimmed && trimmed.length < 10) {
                        setReviewError('Write at least 10 characters or leave feedback empty.');
                        return;
                      }
                      setReviewError('');
                      setPreviewReview(true);
                    }}
                  >
                    Preview Review
                  </Button>
                </>
              ) : (
                <div className="space-y-3 p-4 bg-[#FFFFFF] border border-[#111111] rounded-none">
                  <p className="font-mono text-xs font-bold uppercase text-[#8655FF]">PREVIEW</p>
                  <p className="font-sans text-sm font-bold text-[#111111]">Overall: {overallRating}/5 Stars</p>
                  <p className="font-mono text-xs text-[#888888]">
                    Teaching: {teachingQuality}/5 • Communication: {communication}/5 • Experience: {classExperience}/5
                  </p>
                  {feedback && <p className="font-sans text-sm text-[#111111]">{feedback}</p>}
                  <div className="flex gap-2 pt-2">
                    <Button type="button" variant="secondary" size="sm" onClick={() => setPreviewReview(false)}>
                      Edit
                    </Button>
                    <Button type="button" variant="learner" size="sm" onClick={handleSubmitReview}>
                      Submit Review
                    </Button>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* Review Sort & List */}
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <span className="font-mono text-xs font-bold uppercase text-[#111111]">
                LEARNER FEEDBACK ({reviews.length})
              </span>
              <select
                value={reviewSort}
                onChange={(e) => setReviewSort(e.target.value as any)}
                aria-label="Sort reviews"
                className="px-3 py-1.5 bg-[#F7F7F7] border border-[#111111] rounded-none font-mono text-xs font-bold uppercase"
              >
                <option value="newest">NEWEST</option>
                <option value="highest">HIGHEST RATED</option>
                <option value="lowest">LOWEST RATED</option>
              </select>
            </div>

            {sortedReviews.length === 0 ? (
              <p className="font-sans text-sm text-[#888888]">No reviews yet.</p>
            ) : (
              <div className="space-y-3">
                {sortedReviews.slice(0, reviewsVisible).map((rev) => {
                  const isOwn = user?.id === rev.learnerId;
                  return (
                    <div key={rev.id} className="p-4 bg-[#F7F7F7] border border-[#E5E5E5] rounded-none space-y-2">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div className="flex items-center gap-2">
                          <span className="font-sans text-sm font-bold text-[#111111]">{rev.learnerPublicName}</span>
                          <span className="font-mono text-xs text-[#888888]">• {formatDateIST(rev.createdAt)}</span>
                        </div>
                        <div className="flex items-center gap-2">
                          <div className="flex items-center gap-0.5">
                            {[1, 2, 3, 4, 5].map((s) => (
                              <Star
                                key={s}
                                className={`w-3.5 h-3.5 ${s <= rev.overallRating ? 'fill-[#8655FF] text-[#8655FF]' : 'text-[#E5E5E5]'
                                  }`}
                              />
                            ))}
                          </div>
                          {isOwn && (
                            <>
                              <button
                                type="button"
                                onClick={handleOpenEditReview}
                                aria-label="Edit my review"
                                className="p-1 text-[#111111] hover:text-[#8655FF]"
                              >
                                <Edit2 className="w-3.5 h-3.5" />
                              </button>
                              <button
                                type="button"
                                onClick={() => {
                                  if (user) {
                                    storageService.deleteReview(rev.id, user.id);
                                    showToast('Review deleted', 'info');
                                    loadData();
                                  }
                                }}
                                aria-label="Delete my review"
                                className="p-1 text-[#111111] hover:text-[#8655FF]"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            </>
                          )}
                        </div>
                      </div>
                      {rev.feedback && <p className="font-sans text-sm text-[#111111]">{rev.feedback}</p>}
                    </div>
                  );
                })}
              </div>
            )}

            {reviewsVisible < sortedReviews.length && (
              <Button type="button" variant="secondary" size="sm" onClick={() => setReviewsVisible((n) => n + 5)}>
                Load more reviews
              </Button>
            )}
          </div>
        </Card>
      </div>

      {/* Demo Booking Modal */}
      <DemoBookingModal
        teacher={teacher}
        isOpen={showDemoModal}
        onClose={() => setShowDemoModal(false)}
        onSuccess={() => loadData()}
      />

      {/* Flexible Class, Multi-Slot, Group Cohort & Waitlist Modal */}
      <FlexibleBookingModal
        teacher={teacher}
        defaultTab={flexibleDefaultTab}
        isOpen={showFlexibleModal}
        onClose={() => setShowFlexibleModal(false)}
        onSuccess={() => loadData()}
      />

      {/* Reciprocal Skill Exchange Proposal Modal */}
      <Modal
        isOpen={showExchangeModal}
        onClose={() => setShowExchangeModal(false)}
        title={`Propose 1-on-1 Skill Exchange with ${teacher.user.fullName}`}
        maxWidth="md"
      >
        <form
          onSubmit={(e) => {
            e.preventDefault();
            if (!user) return;
            try {
              storageService.requestSkillExchange({
                fromUserId: user.id,
                toUserId: teacher.userId,
                offeredSkill: exchangeOfferedSkill,
                requestedSkill: exchangeRequestedSkill,
                proposedSchedule: exchangeSchedule,
                message: exchangeMessage,
              });
              setShowExchangeModal(false);
              setExchangeMessage('');
              showToast('Skill exchange proposal sent!', 'success');
            } catch (err: any) {
              showToast(err.message, 'error');
            }
          }}
          className="space-y-4"
        >
          <p className="font-sans text-sm text-[#555555]">
            Propose a two-way online skill swap where you teach one of your skills and learn one from{' '}
            <strong>{teacher.user.fullName}</strong> without extra platform charges.
          </p>

          <div>
            <label className="block font-mono text-xs font-bold uppercase text-[#111111] mb-1.5">
              Skill You Offer to Teach
            </label>
            <select
              value={exchangeOfferedSkill}
              onChange={(e) => setExchangeOfferedSkill(e.target.value)}
              className="w-full px-3 py-2.5 min-h-[44px] bg-[#F7F7F7] border border-[#111111] rounded-none font-mono text-xs font-bold"
            >
              {(user?.teacherProfile?.skills || []).map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block font-mono text-xs font-bold uppercase text-[#111111] mb-1.5">
              Skill You Want to Learn
            </label>
            <select
              value={exchangeRequestedSkill}
              onChange={(e) => setExchangeRequestedSkill(e.target.value)}
              className="w-full px-3 py-2.5 min-h-[44px] bg-[#F7F7F7] border border-[#111111] rounded-none font-mono text-xs font-bold"
            >
              {teacher.skills.map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block font-mono text-xs font-bold uppercase text-[#111111] mb-1.5">
              Proposed Online Schedule
            </label>
            <input
              type="text"
              required
              value={exchangeSchedule}
              onChange={(e) => setExchangeSchedule(e.target.value)}
              className="w-full px-3 py-2.5 min-h-[44px] bg-[#F7F7F7] border border-[#111111] rounded-none font-mono text-xs"
            />
          </div>

          <div>
            <label className="block font-mono text-xs font-bold uppercase text-[#111111] mb-1.5">
              Note (Optional)
            </label>
            <textarea
              rows={2}
              value={exchangeMessage}
              onChange={(e) => setExchangeMessage(e.target.value)}
              placeholder="Share what you'd like to swap or practice together..."
              className="w-full px-3 py-2 bg-[#F7F7F7] border border-[#111111] rounded-none font-sans text-sm"
            />
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <Button type="button" variant="secondary" size="sm" onClick={() => setShowExchangeModal(false)}>
              Cancel
            </Button>
            <Button type="submit" variant="teacher" size="sm">
              Send Skill Swap Proposal
            </Button>
          </div>
        </form>
      </Modal>

      {/* Portfolio Lightbox */}
      <Modal
        isOpen={Boolean(lightboxItem)}
        onClose={() => setLightboxItem(null)}
        title={lightboxItem?.title || 'Portfolio Item'}
        maxWidth="2xl"
      >
        {lightboxItem && (
          <div className="space-y-3">
            {lightboxItem.mediaUrl ? (
              lightboxItem.type === 'video' ? (
                <video src={lightboxItem.mediaUrl} controls className="w-full max-h-[420px] rounded-none bg-[#111111]" />
              ) : (
                <img src={lightboxItem.mediaUrl} alt={lightboxItem.title} className="w-full max-h-[420px] object-contain rounded-none" />
              )
            ) : (
              <p className="text-center font-sans text-sm text-[#888888] py-8">
                Preview not available after refresh.
              </p>
            )}
            <p className="font-sans text-sm text-[#111111]">{lightboxItem.caption}</p>
          </div>
        )}
      </Modal>
    </div>
  );
};
