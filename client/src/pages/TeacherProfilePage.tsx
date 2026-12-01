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
      <div className="min-h-[60vh] flex items-center justify-center bg-cream">
        <div className="w-10 h-10 border-4 border-ink border-t-mustard rounded-full animate-spin" />
      </div>
    );
  }

  if (!teacher) {
    return (
      <div className="min-h-[60vh] bg-cream flex items-center justify-center p-6">
        <Card className="max-w-md w-full text-center space-y-4">
          <h1 className="font-bungee text-2xl text-ink">Teacher Not Found</h1>
          <p className="font-sans text-sm text-ink-muted">This teacher profile is unavailable.</p>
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
    <div className="min-h-screen bg-cream py-8 sm:py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-6xl mx-auto space-y-8">
        <Link
          to="/teachers"
          className="inline-flex items-center gap-2 font-mono text-xs font-bold uppercase text-ink hover:text-burgundy"
        >
          <ArrowLeft className="w-4 h-4" /> Back to Find Teachers
        </Link>

        {/* Main Profile Header Card */}
        <Card accent="teacher" padding="lg" className="space-y-6">
          <div className="flex flex-col lg:flex-row lg:items-start justify-between gap-6">
            <div className="flex flex-col sm:flex-row items-center sm:items-start gap-5 text-center sm:text-left">
              <img
                src={teacher.user.avatar}
                alt={teacher.user.fullName}
                className="w-28 h-28 rounded-2xl object-cover border-2 border-ink shadow-brutal-sm shrink-0"
              />
              <div className="space-y-2">
                <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2">
                  <h1 className="font-bungee text-2xl sm:text-4xl text-ink">
                    {teacher.user.fullName}
                  </h1>
                  {teacher.verificationStatus === 'Verified' ? (
                    <span className="inline-flex items-center gap-1 px-2.5 py-1 bg-[#DCFCE7] text-[#166534] border border-[#166534] rounded-full font-mono text-xs font-bold uppercase">
                      <ShieldCheck className="w-4 h-4" /> Verified Teacher
                    </span>
                  ) : (
                    <StatusPill status="Verification in progress" tone="pending" size="md" />
                  )}
                </div>

                <p className="font-sans text-base font-semibold text-terracotta-dark">{teacher.title}</p>

                <div className="flex flex-wrap items-center justify-center sm:justify-start gap-4 font-mono text-xs text-ink-muted">
                  <span className="inline-flex items-center gap-1 text-ink font-bold">
                    <Star className="w-4 h-4 fill-mustard text-ink" />
                    {ratingStats?.count ? `${ratingStats.average} (${ratingStats.count} reviews)` : 'New teacher'}
                  </span>
                  <span className="inline-flex items-center gap-1">
                    <MapPin className="w-3.5 h-3.5 text-burgundy" /> {teacher.location}
                  </span>
                  <span className="inline-flex items-center gap-1">
                    <Globe className="w-3.5 h-3.5 text-burgundy" /> {teacher.languages.join(', ')}
                  </span>
                  <span className="inline-flex items-center gap-1">
                    <Clock className="w-3.5 h-3.5 text-burgundy" /> {teacher.experienceYears} years exp
                  </span>
                </div>

                <div className="flex flex-wrap justify-center sm:justify-start gap-1.5 pt-1">
                  {teacher.skills.map((skill) => (
                    <span
                      key={skill}
                      className="px-2.5 py-1 bg-cream border border-ink rounded-lg font-mono text-xs font-bold text-ink"
                    >
                      {skill}
                    </span>
                  ))}
                </div>
              </div>
            </div>

            {/* Right Action & Fee Card */}
            <div className="w-full lg:w-80 bg-cream border-2 border-ink rounded-2xl p-5 space-y-4 shrink-0">
              <div className="flex items-baseline justify-between border-b border-ink/15 pb-3">
                <div>
                  <span className="font-mono text-[10px] uppercase text-ink-muted block">Monthly Subscription</span>
                  <span className="font-bungee text-3xl text-ink">{formatCurrencyINR(teacher.monthlyFee)}</span>
                  <span className="font-mono text-xs text-ink-muted">/mo</span>
                </div>
                <span className="font-mono text-xs font-bold text-ink">
                  {formatCurrencyINR(teacher.pricePerClass)}/class
                </span>
              </div>

              <div className="flex items-center justify-between font-mono text-xs">
                <span>Mode: <strong>{teacher.mode}</strong></span>
                <span
                  className={`px-2 py-0.5 rounded-full border font-bold ${
                    teacher.hasFreeDemo
                      ? 'bg-[#DCFCE7] text-[#166534] border-[#166534]'
                      : 'bg-gray-100 text-gray-700 border-gray-400'
                  }`}
                >
                  {teacher.hasFreeDemo ? `${teacher.demoDurationMinutes}m Free Demo` : 'No free demo'}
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
                  size="sm"
                  className="w-full"
                  disabled={user?.id === teacher.userId}
                  onClick={handleFollow}
                  icon={isFollowing ? <UserCheck className="w-4 h-4" /> : <UserPlus className="w-4 h-4" />}
                >
                  {isFollowing ? 'Following' : 'Follow'} ({teacher.followersCount})
                </Button>
              </div>
            </div>
          </div>

          <div className="pt-4 border-t border-ink/15 space-y-2">
            <h2 className="font-mono text-xs font-bold uppercase text-ink">About This Teacher</h2>
            <p className="font-sans text-sm text-ink/90 leading-relaxed">{teacher.bio}</p>
            <p className="font-mono text-xs text-ink-muted pt-1">
              Available Days: {teacher.availableDays.join(', ')} • Class Duration: {teacher.classDurationMinutes} min
            </p>
          </div>
        </Card>

        {/* Certificates (Names + Status only) & Portfolio */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <Card className="space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="font-bungee text-xl text-ink flex items-center gap-2">
                <Award className="w-5 h-5 text-burgundy" />
                Certificates
              </h2>
              <span className="font-mono text-xs text-ink-muted">{teacher.certificates.length} listed</span>
            </div>
            {teacher.certificates.length === 0 ? (
              <p className="font-sans text-sm text-ink-muted">No certificates listed yet.</p>
            ) : (
              <div className="space-y-2.5">
                {teacher.certificates.map((cert) => (
                  <div
                    key={cert.id}
                    className="p-3.5 bg-cream border border-ink rounded-xl flex items-center justify-between gap-3"
                  >
                    <div>
                      <p className="font-sans text-sm font-bold text-ink">{cert.name}</p>
                      <p className="font-mono text-xs text-ink-muted">
                        {cert.issuingOrganization} • {cert.type}
                      </p>
                    </div>
                    <StatusPill status={cert.status} />
                  </div>
                ))}
              </div>
            )}
          </Card>

          <Card className="space-y-4">
            <h2 className="font-bungee text-xl text-ink">Portfolio</h2>
            {teacher.portfolio.length === 0 ? (
              <p className="font-sans text-sm text-ink-muted">No portfolio items uploaded yet.</p>
            ) : (
              <div className="grid grid-cols-2 gap-3">
                {teacher.portfolio.map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setLightboxItem(item)}
                    className="text-left bg-cream border-2 border-ink rounded-xl overflow-hidden hover:shadow-brutal-sm transition"
                  >
                    {item.mediaUrl && item.type === 'image' ? (
                      <img src={item.mediaUrl} alt={item.title} className="w-full h-28 object-cover" />
                    ) : (
                      <div className="w-full h-28 bg-ink/10 flex items-center justify-center">
                        <Film className="w-7 h-7 text-burgundy" />
                      </div>
                    )}
                    <div className="p-2.5">
                      <p className="font-sans text-xs font-bold text-ink truncate">{item.title}</p>
                      <p className="font-mono text-[10px] text-ink-muted truncate">{item.categoryTag}</p>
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
            <div className="flex items-center justify-between">
              <h2 className="font-bungee text-xl text-ink">Reels by {teacher.user.fullName}</h2>
              <Link to="/showcase" className="font-mono text-xs font-bold text-burgundy hover:underline">
                Open Reels Feed →
              </Link>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              {reels.map((r) => (
                <Link
                  key={r.id}
                  to="/showcase"
                  className="bg-cream border-2 border-ink rounded-xl overflow-hidden hover:shadow-brutal-sm transition"
                >
                  <img src={r.thumbnailUrl} alt={r.title} className="w-full h-36 object-cover" />
                  <div className="p-3">
                    <p className="font-sans text-sm font-bold text-ink truncate">{r.title}</p>
                    <p className="font-mono text-xs text-ink-muted">{r.views} views • {r.likesCount} likes</p>
                  </div>
                </Link>
              ))}
            </div>
          </Card>
        )}

        {/* Reviews & Ratings Section */}
        <Card padding="lg" className="space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-ink/15 pb-4">
            <div>
              <h2 className="font-bungee text-2xl text-ink">REVIEWS & RATINGS</h2>
              <p className="font-sans text-xs text-ink-muted">
                Verified feedback from learners who attended classes.
              </p>
            </div>

            {user?.id !== teacher.userId && (
              canReview ? (
                <Button type="button" variant="learner" size="sm" onClick={handleOpenEditReview}>
                  {existingMyReview ? 'Edit Your Review' : 'Write a Review'}
                </Button>
              ) : (
                <span className="px-3 py-2 bg-cream border border-ink/40 rounded-xl font-mono text-xs text-ink-muted">
                  Complete a class to write a review
                </span>
              )
            )}
          </div>

          {/* Rating Breakdown + 5-to-1 Bar Distribution */}
          {ratingStats && ratingStats.count > 0 && (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 p-4 bg-cream border-2 border-ink rounded-2xl">
              <div className="flex flex-col items-center justify-center text-center border-b md:border-b-0 md:border-r border-ink/15 pb-4 md:pb-0">
                <span className="font-bungee text-5xl text-ink">{ratingStats.average}</span>
                <div className="flex items-center gap-1 my-1">
                  {[1, 2, 3, 4, 5].map((s) => (
                    <Star
                      key={s}
                      className={`w-4 h-4 ${
                        s <= Math.round(ratingStats.average) ? 'fill-mustard text-ink' : 'text-ink/20'
                      }`}
                    />
                  ))}
                </div>
                <span className="font-mono text-xs text-ink-muted">{ratingStats.count} total reviews</span>
              </div>

              {/* 5 to 1 Bar Distribution */}
              <div className="space-y-1.5 flex flex-col justify-center">
                {[5, 4, 3, 2, 1].map((star) => {
                  const cnt = ratingStats.distribution[star] || 0;
                  const pct = ratingStats.count > 0 ? Math.round((cnt / ratingStats.count) * 100) : 0;
                  return (
                    <div key={star} className="flex items-center gap-2 font-mono text-xs">
                      <span className="w-8 font-bold">{star} ★</span>
                      <div className="flex-1 h-2.5 bg-softwhite border border-ink/30 rounded-full overflow-hidden">
                        <div className="h-full bg-mustard" style={{ width: `${pct}%` }} />
                      </div>
                      <span className="w-8 text-right text-ink-muted">{cnt}</span>
                    </div>
                  );
                })}
              </div>

              {/* 3 Sub-rating Averages */}
              <div className="space-y-2 flex flex-col justify-center font-mono text-xs">
                <div className="flex justify-between">
                  <span>Teaching Quality</span>
                  <strong>{ratingStats.teachingQualityAvg} / 5</strong>
                </div>
                <div className="flex justify-between">
                  <span>Communication</span>
                  <strong>{ratingStats.communicationAvg} / 5</strong>
                </div>
                <div className="flex justify-between">
                  <span>Class Experience</span>
                  <strong>{ratingStats.classExperienceAvg} / 5</strong>
                </div>
              </div>
            </div>
          )}

          {/* Review Write/Edit Form */}
          {showReviewForm && (
            <div className="p-5 bg-cream border-2 border-ink rounded-2xl space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="font-bungee text-lg text-ink">
                  {existingMyReview ? 'Edit Your Review' : 'Write a Review'}
                </h3>
                <button type="button" onClick={() => setShowReviewForm(false)} className="font-mono text-xs underline">
                  Cancel
                </button>
              </div>

              {reviewError && (
                <p role="alert" className="text-xs font-semibold text-red-700 flex items-center gap-1.5">
                  <AlertCircle className="w-4 h-4" />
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
                      <label htmlFor="rev-fb" className="font-mono text-xs font-bold uppercase text-ink">
                        Written Feedback (Optional, 10–500 chars)
                      </label>
                      <span className="font-mono text-xs text-ink-muted">{feedback.length}/500</span>
                    </div>
                    <textarea
                      id="rev-fb"
                      rows={3}
                      maxLength={500}
                      value={feedback}
                      onChange={(e) => setFeedback(e.target.value)}
                      placeholder="Share how the class felt and what you learned..."
                      className="w-full p-3 bg-softwhite border-2 border-ink rounded-xl font-sans text-sm"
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
                <div className="space-y-3 p-4 bg-softwhite border border-ink rounded-xl">
                  <p className="font-mono text-xs font-bold uppercase text-burgundy">Preview</p>
                  <p className="font-sans text-sm font-bold">Overall: {overallRating}/5 Stars</p>
                  <p className="font-mono text-xs text-ink-muted">
                    Teaching: {teachingQuality}/5 • Communication: {communication}/5 • Experience: {classExperience}/5
                  </p>
                  {feedback && <p className="font-sans text-sm text-ink">{feedback}</p>}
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
              <span className="font-mono text-xs font-bold uppercase text-ink">
                Learner Feedback ({reviews.length})
              </span>
              <select
                value={reviewSort}
                onChange={(e) => setReviewSort(e.target.value as any)}
                aria-label="Sort reviews"
                className="px-3 py-1.5 bg-cream border border-ink rounded-lg font-mono text-xs font-bold"
              >
                <option value="newest">Newest</option>
                <option value="highest">Highest Rated</option>
                <option value="lowest">Lowest Rated</option>
              </select>
            </div>

            {sortedReviews.length === 0 ? (
              <p className="font-sans text-sm text-ink-muted">No reviews yet.</p>
            ) : (
              <div className="space-y-3">
                {sortedReviews.slice(0, reviewsVisible).map((rev) => {
                  const isOwn = user?.id === rev.learnerId;
                  return (
                    <div key={rev.id} className="p-4 bg-cream/60 border border-ink/30 rounded-xl space-y-2">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div className="flex items-center gap-2">
                          <span className="font-sans text-sm font-bold text-ink">{rev.learnerPublicName}</span>
                          <span className="font-mono text-xs text-ink-muted">• {formatDateIST(rev.createdAt)}</span>
                        </div>
                        <div className="flex items-center gap-2">
                          <div className="flex items-center gap-0.5">
                            {[1, 2, 3, 4, 5].map((s) => (
                              <Star
                                key={s}
                                className={`w-3.5 h-3.5 ${
                                  s <= rev.overallRating ? 'fill-mustard text-ink' : 'text-ink/20'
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
                                className="p-1 text-ink hover:text-burgundy"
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
                                className="p-1 text-red-700"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            </>
                          )}
                        </div>
                      </div>
                      {rev.feedback && <p className="font-sans text-sm text-ink/90">{rev.feedback}</p>}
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
                <video src={lightboxItem.mediaUrl} controls className="w-full max-h-[420px] rounded-xl bg-ink" />
              ) : (
                <img src={lightboxItem.mediaUrl} alt={lightboxItem.title} className="w-full max-h-[420px] object-contain rounded-xl" />
              )
            ) : (
              <p className="text-center font-sans text-sm text-ink-muted py-8">
                Preview not available after refresh.
              </p>
            )}
            <p className="font-sans text-sm text-ink">{lightboxItem.caption}</p>
          </div>
        )}
      </Modal>
    </div>
  );
};
