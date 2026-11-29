import React, { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import API from '../services/api.js';
import { Course, Lesson, TeacherProfile, Review, DemoBooking } from '../types/index.js';
import { useAuth } from '../context/AuthContext.js';
import { StarRating } from '../components/common/StarRating.js';
import { CheckoutModal } from '../components/payment/CheckoutModal.js';
import { DemoBookingModal } from '../components/course/DemoBookingModal.js';
import {
  BookOpen,
  Clock,
  Users,
  ShieldCheck,
  CheckCircle2,
  Lock,
  Play,
  FileText,
  AlertCircle,
  Sparkles,
  ArrowRight,
  Palette,
  ArrowLeft,
  X,
  Zap,
  Video,
  Check,
} from 'lucide-react';

export const CourseDetailPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const { user } = useAuth();
  const navigate = useNavigate();

  const [course, setCourse] = useState<Course | null>(null);
  const [teacherProfile, setTeacherProfile] = useState<TeacherProfile | null>(null);
  const [lessons, setLessons] = useState<Lesson[]>([]);
  const [reviews, setReviews] = useState<Review[]>([]);
  const [isEnrolled, setIsEnrolled] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [showCheckout, setShowCheckout] = useState(false);
  const [showDemoModal, setShowDemoModal] = useState(false);
  const [demoBooking, setDemoBooking] = useState<DemoBooking | null>(null);
  const [feedbackLoading, setFeedbackLoading] = useState(false);
  const [previewVideoUrl, setPreviewVideoUrl] = useState<string | null>(null);

  const fetchCourseData = async () => {
    try {
      const res = await API.get(`/courses/${id}`);
      if (res.data.success) {
        setCourse(res.data.course);
        setTeacherProfile(res.data.teacherProfile);
        setLessons(res.data.lessons);
        setReviews(res.data.reviews);
        setIsEnrolled(res.data.isEnrolled);
      }
    } catch (err: any) {
      setError(err.response?.data?.message || 'Exhibition not found');
    } finally {
      setLoading(false);
    }
  };

  const fetchDemoStatus = async () => {
    if (!user) return;
    try {
      const res = await API.get(`/demos/check/${id}`);
      if (res.data?.success && res.data?.hasDemo) {
        setDemoBooking(res.data.demo);
      } else {
        setDemoBooking(null);
      }
    } catch (err) {
      console.warn('Could not check demo status', err);
    }
  };

  useEffect(() => {
    fetchCourseData();
    fetchDemoStatus();
  }, [id, user]);

  const handleBookDemoClick = () => {
    if (!user) {
      navigate('/login');
      return;
    }
    setShowDemoModal(true);
  };

  const handleFeedbackSubmit = async (feedback: 'enrolled' | 'not_interested') => {
    if (!demoBooking) return;
    setFeedbackLoading(true);
    try {
      const res = await API.post(`/demos/${demoBooking._id || demoBooking.id}/feedback`, { feedback });
      if (res.data?.success) {
        setDemoBooking(res.data.data);
        if (feedback === 'enrolled') {
          setShowCheckout(true);
        }
      }
    } catch (err: any) {
      alert(err.response?.data?.message || 'Failed to record feedback.');
    } finally {
      setFeedbackLoading(false);
    }
  };

  const handleEnrollClick = () => {
    if (!user) {
      navigate('/login');
      return;
    }
    setShowCheckout(true);
  };

  if (loading) {
    return (
      <div className="min-h-[70vh] flex flex-col items-center justify-center bg-gallery">
        <div className="w-12 h-12 border-4 border-charcoal border-t-acid rounded-full animate-spin"></div>
        <p className="mt-4 font-mono text-xs uppercase tracking-widest text-charcoal/70">
          Mounting Exhibition Placard...
        </p>
      </div>
    );
  }

  if (error || !course) {
    return (
      <div className="min-h-[60vh] flex flex-col items-center justify-center text-center p-6 bg-gallery">
        <div className="p-8 bg-gallery-canvas rounded-2xl border-2 border-charcoal shadow-brutal max-w-md">
          <AlertCircle className="w-12 h-12 text-tangerine mx-auto mb-3" />
          <h2 className="text-xl font-display font-bold text-charcoal">{error || 'Exhibition not found'}</h2>
          <p className="font-mono text-xs text-charcoal/70 mt-2">
            This artwork collection or curriculum does not appear to be mounted.
          </p>
          <Link
            to="/explore"
            className="mt-5 inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-forest text-acid font-mono text-xs font-bold border-2 border-charcoal shadow-brutal-sm"
          >
            <ArrowLeft className="w-4 h-4" /> Return to Gallery Wall
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gallery text-charcoal py-8 sm:py-12 relative overflow-hidden">
      {/* Decorative graffiti watermark */}
      <div className="absolute top-16 right-6 pointer-events-none opacity-10 select-none hidden lg:block">
        <span className="font-graffiti text-9xl text-charcoal transform rotate-6 block">
          EXHIBIT
        </span>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10 space-y-10">
        {/* Back Link */}
        <Link
          to="/explore"
          className="inline-flex items-center gap-2 font-mono text-xs font-bold uppercase tracking-wider text-charcoal hover:text-forest transition"
        >
          <ArrowLeft className="w-4 h-4" /> ← Back to Gallery Wall
        </Link>

        {/* Course Header Banner */}
        <div className="bg-forest text-gallery-canvas rounded-2xl border-2 border-charcoal p-6 sm:p-10 shadow-brutal-lg relative overflow-hidden">
          {/* Tape strip top decoration */}
          <div className="absolute -top-3 left-10 bg-acid px-3 py-0.5 border border-charcoal font-mono text-[10px] font-bold tracking-widest text-charcoal uppercase shadow-brutal-sm rotate-[-1deg]">
            EXHIBITION MONOGRAPH • CURATED CURRICULUM
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-center">
            <div className="lg:col-span-2 space-y-4">
              <div className="flex flex-wrap items-center gap-2">
                <span className="px-3 py-1 rounded-full bg-acid text-charcoal font-mono text-xs font-black uppercase tracking-wider border border-charcoal shadow-brutal-sm">
                  {course.category?.name || 'STUDIO WING'}
                </span>
                <span className="capitalize px-3 py-1 rounded-full bg-white/10 text-white font-mono text-xs font-bold border border-white/20">
                  {course.difficulty?.replace('_', ' ')}
                </span>
              </div>

              <h1 className="text-2xl sm:text-4xl lg:text-5xl font-display font-extrabold text-white leading-tight">
                {course.title}
              </h1>

              <p className="font-sans text-gallery-mat/90 text-sm sm:text-base leading-relaxed line-clamp-3">
                {course.description}
              </p>

              <div className="flex flex-wrap items-center gap-5 pt-2 font-mono text-xs text-gallery-mat">
                <StarRating rating={course.rating || 5.0} reviewsCount={course.numReviews} size="md" />
                <div className="flex items-center gap-1.5">
                  <Users className="w-4 h-4 text-acid" />
                  <span>{course.enrolledCount || 0} apprentices enrolled</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <Clock className="w-4 h-4 text-acid" />
                  <span>{course.durationMinutes} minutes duration</span>
                </div>
              </div>

              {/* Teacher Byline */}
              <div className="pt-3 flex items-center gap-3">
                <img
                  src={course.teacher?.avatar}
                  alt={course.teacher?.name}
                  className="w-11 h-11 rounded-lg object-cover border-2 border-acid shadow-brutal-sm"
                />
                <div>
                  <p className="font-mono text-[10px] uppercase text-acid font-bold tracking-wider">Curated by Resident Artist</p>
                  <Link
                    to={`/teachers/${course.teacher?._id}`}
                    className="font-display font-bold text-base text-white hover:text-acid transition"
                  >
                    {course.teacher?.name}
                  </Link>
                </div>
              </div>
            </div>

            {/* Thumbnail Preview Card */}
            <div className="lg:col-span-1">
              <div className="relative aspect-[16/10] rounded-2xl overflow-hidden shadow-brutal bg-charcoal border-2 border-charcoal group">
                <img
                  src={course.thumbnail}
                  alt={course.title}
                  className="w-full h-full object-cover group-hover:scale-105 transition duration-500 opacity-90"
                />
                {course.promoVideo && (
                  <button
                    onClick={() => setPreviewVideoUrl(course.promoVideo || null)}
                    className="absolute inset-0 flex items-center justify-center bg-charcoal/40 hover:bg-charcoal/20 transition"
                  >
                    <div className="w-14 h-14 rounded-full bg-acid text-charcoal border-2 border-charcoal flex items-center justify-center shadow-brutal pl-1 group-hover:scale-110 transition">
                      <Play className="w-6 h-6 fill-charcoal" />
                    </div>
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Main Content & Sticky Enrollment Card Layout */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-10">
          {/* Left Column: What you'll learn, Curriculum, Requirements, Reviews */}
          <div className="lg:col-span-2 space-y-8">
            {/* What you will learn */}
            {course.whatYouWillLearn && course.whatYouWillLearn.length > 0 && (
              <div className="p-6 sm:p-8 rounded-2xl bg-gallery-canvas border-2 border-charcoal shadow-brutal space-y-4">
                <h3 className="font-display font-bold text-lg text-charcoal flex items-center gap-2">
                  <Sparkles className="w-5 h-5 text-tangerine" /> Technical Competencies & Outcomes
                </h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                  {course.whatYouWillLearn.map((item, idx) => (
                    <div key={idx} className="flex items-start gap-2.5 font-sans text-xs sm:text-sm text-charcoal/80">
                      <CheckCircle2 className="w-4 h-4 text-forest shrink-0 mt-0.5" />
                      <span>{item}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Curriculum / Lessons Accordion */}
            <div className="p-6 sm:p-8 rounded-2xl bg-gallery-canvas border-2 border-charcoal shadow-brutal space-y-5">
              <div className="flex items-center justify-between border-b border-charcoal/10 pb-4">
                <div>
                  <h3 className="font-display font-bold text-lg text-charcoal flex items-center gap-2">
                    <BookOpen className="w-5 h-5 text-forest" /> Exhibition Syllabus & Lessons
                  </h3>
                  <p className="font-mono text-xs text-charcoal/60 mt-0.5">
                    {lessons.length} studio lessons • Studio notes & source files included
                  </p>
                </div>
              </div>

              <div className="divide-y-2 divide-charcoal/10 border-2 border-charcoal rounded-xl overflow-hidden bg-white">
                {lessons.map((lesson, idx) => (
                  <div
                    key={lesson._id}
                    className="p-4 sm:p-5 flex items-center justify-between hover:bg-gallery-mat/40 transition"
                  >
                    <div className="flex items-center gap-3.5">
                      <div className="w-8 h-8 rounded-lg bg-acid text-charcoal border border-charcoal flex items-center justify-center font-mono text-xs font-bold shrink-0 shadow-brutal-sm">
                        {idx + 1}
                      </div>
                      <div>
                        <h4 className="font-display font-bold text-sm text-charcoal">{lesson.title}</h4>
                        <p className="font-mono text-xs text-charcoal/60 line-clamp-1 mt-0.5">
                          {lesson.description || 'Studio video walkthrough with reference materials.'}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center gap-3">
                      <span className="font-mono text-xs text-charcoal/60 font-semibold">{lesson.durationMinutes} min</span>
                      {isEnrolled || lesson.isFreePreview ? (
                        <button
                          onClick={() => {
                            if (isEnrolled) {
                              navigate(`/learn/${course._id}`);
                            } else if (lesson.videoUrl) {
                              setPreviewVideoUrl(lesson.videoUrl);
                            }
                          }}
                          className="px-3 py-1 rounded-lg bg-acid text-charcoal font-mono text-xs font-bold border border-charcoal hover:bg-forest hover:text-acid shadow-brutal-sm transition flex items-center gap-1"
                        >
                          <Play className="w-3 h-3 fill-current" /> Preview
                        </button>
                      ) : (
                        <span className="p-1.5 text-charcoal/40" title="Locked lesson">
                          <Lock className="w-4 h-4" />
                        </span>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Requirements */}
            {course.requirements && course.requirements.length > 0 && (
              <div className="p-6 sm:p-8 rounded-2xl bg-gallery-canvas border-2 border-charcoal shadow-brutal space-y-3">
                <h3 className="font-display font-bold text-lg text-charcoal">Studio Equipment & Prerequisites</h3>
                <ul className="space-y-2 font-mono text-xs text-charcoal/80 list-disc list-inside">
                  {course.requirements.map((req, i) => (
                    <li key={i}>{req}</li>
                  ))}
                </ul>
              </div>
            )}

            {/* Instructor Card */}
            {teacherProfile && (
              <div className="p-6 sm:p-8 rounded-2xl bg-gallery-canvas border-2 border-charcoal shadow-brutal space-y-4">
                <h3 className="font-display font-bold text-lg text-charcoal">Curator Monograph</h3>
                <div className="flex items-start gap-4">
                  <img
                    src={teacherProfile.user?.avatar}
                    alt={teacherProfile.user?.name}
                    className="w-16 h-16 rounded-xl object-cover border-2 border-charcoal shadow-brutal-sm shrink-0"
                  />
                  <div>
                    <div className="flex items-center gap-2">
                      <h4 className="font-display font-bold text-base text-charcoal">
                        {teacherProfile.user?.name}
                      </h4>
                      {teacherProfile.verificationStatus === 'verified' && (
                        <span className="px-2 py-0.5 rounded bg-acid text-charcoal font-mono text-[10px] font-black border border-charcoal">
                          VERIFIED MASTER
                        </span>
                      )}
                    </div>
                    <p className="font-mono text-xs font-bold text-forest mt-0.5">
                      {teacherProfile.title}
                    </p>
                    <p className="font-sans text-xs text-charcoal/80 mt-2 leading-relaxed">
                      {teacherProfile.bio}
                    </p>
                    <Link
                      to={`/teachers/${teacherProfile.user?._id || teacherProfile._id}`}
                      className="inline-flex items-center gap-1.5 font-mono text-xs font-bold text-forest mt-3 hover:text-charcoal underline underline-offset-4"
                    >
                      Inspect artist folio <ArrowRight className="w-3.5 h-3.5" />
                    </Link>
                  </div>
                </div>
              </div>
            )}

            {/* Student Reviews */}
            <div className="p-6 sm:p-8 rounded-2xl bg-gallery-canvas border-2 border-charcoal shadow-brutal space-y-4">
              <h3 className="font-display font-bold text-lg text-charcoal">
                Peer Critiques & Student Reviews ({reviews.length})
              </h3>

              {reviews.length === 0 ? (
                <p className="font-mono text-xs text-charcoal/60 italic py-4">
                  No peer critiques recorded yet. Be the first apprentice to review this exhibition!
                </p>
              ) : (
                <div className="space-y-4 divide-y divide-charcoal/10">
                  {reviews.map((rev) => (
                    <div key={rev._id} className="pt-4 first:pt-0 space-y-2">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2.5">
                          <img
                            src={rev.user?.avatar}
                            alt={rev.user?.name}
                            className="w-8 h-8 rounded-lg object-cover border border-charcoal shadow-brutal-sm"
                          />
                          <span className="font-display font-bold text-xs text-charcoal">{rev.user?.name}</span>
                          {rev.isVerifiedLearner && (
                            <span className="font-mono text-[9px] font-bold text-charcoal bg-acid px-2 py-0.5 rounded border border-charcoal">
                              VERIFIED APPRENTICE
                            </span>
                          )}
                        </div>
                        <span className="font-mono text-[11px] text-charcoal/50">
                          {new Date(rev.createdAt).toLocaleDateString()}
                        </span>
                      </div>
                      <StarRating rating={rev.rating} size="sm" showCount={false} />
                      <p className="font-sans text-xs text-charcoal/80 leading-relaxed bg-white p-3 rounded-lg border border-charcoal/10">
                        "{rev.comment}"
                      </p>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* Right Column: Sticky Pricing & Enrollment Card */}
          <div className="lg:col-span-1">
            <div className="sticky top-28 bg-gallery-canvas p-6 sm:p-8 rounded-2xl border-2 border-charcoal shadow-brutal space-y-6">
              <div className="flex items-baseline justify-between border-b border-charcoal/10 pb-4">
                <span className="font-mono text-xs font-bold text-charcoal/60 uppercase tracking-wider">
                  Exhibition Pass
                </span>
                <span className="font-display font-extrabold text-3xl text-charcoal">
                  {course.price === 0 ? 'FREE PASS' : `₹${course.price}`}
                </span>
              </div>

              {isEnrolled ? (
                <div className="space-y-3">
                  <div className="p-3.5 rounded-xl bg-acid/40 border-2 border-charcoal text-charcoal font-mono text-xs font-bold flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4 text-forest shrink-0" />
                    <span>You hold an active Studio Pass!</span>
                  </div>
                  <Link
                    to={`/learn/${course._id}`}
                    className="w-full flex items-center justify-center gap-2 py-3.5 rounded-xl font-mono font-bold text-xs text-acid bg-forest border-2 border-charcoal shadow-brutal hover:-translate-y-0.5 active:translate-y-0 transition"
                  >
                    ENTER STUDIO CLASSROOM <ArrowRight className="w-4 h-4 stroke-[3]" />
                  </Link>
                </div>
              ) : (
                <div className="space-y-4">
                  {!demoBooking ? (
                    <div className="space-y-3">
                      <button
                        onClick={handleBookDemoClick}
                        className="w-full py-3.5 rounded-xl font-mono font-black text-xs text-charcoal bg-acid border-2 border-charcoal shadow-brutal hover:shadow-brutal-lg hover:-translate-y-0.5 active:translate-y-0 transition flex items-center justify-center gap-2"
                      >
                        <Zap className="w-4 h-4 text-forest fill-forest" />
                        BOOK FREE DEMO
                      </button>

                      {course.price > 0 ? (
                        <div className="p-3 bg-gallery-mat/50 border border-charcoal/30 rounded-xl space-y-1">
                          <div className="flex items-center gap-1.5 font-mono text-[11px] font-bold text-charcoal uppercase">
                            <Lock className="w-3.5 h-3.5 text-forest" />
                            <span>Free Demo Required Before Enrolment</span>
                          </div>
                          <p className="font-mono text-[10px] text-charcoal/70">
                            Experience the instructor's teaching live before paying. 100% free, zero commitment.
                          </p>
                        </div>
                      ) : (
                        <button
                          onClick={handleEnrollClick}
                          className="w-full py-3.5 rounded-xl font-mono font-bold text-xs text-acid bg-forest border-2 border-charcoal shadow-brutal hover:-translate-y-0.5 active:translate-y-0 transition flex items-center justify-center gap-2"
                        >
                          CLAIM FREE PASS
                        </button>
                      )}
                    </div>
                  ) : demoBooking.status === 'requested' ? (
                    <div className="p-4 bg-acid/30 border-2 border-charcoal rounded-xl space-y-2">
                      <div className="flex items-center gap-2 font-mono text-xs font-bold uppercase text-forest">
                        <Clock className="w-4 h-4 text-forest" />
                        <span>Free Demo Requested</span>
                      </div>
                      <p className="font-mono text-xs text-charcoal leading-relaxed">
                        Requested for <strong>{demoBooking.scheduledDate}</strong> at <strong>{demoBooking.timeSlot}</strong>. Waiting for instructor acceptance.
                      </p>
                    </div>
                  ) : demoBooking.status === 'accepted' ? (
                    <div className="p-4 bg-lavender border-2 border-charcoal rounded-xl space-y-3 shadow-brutal-sm">
                      <div className="flex items-center gap-2 font-mono text-xs font-bold uppercase text-charcoal">
                        <CheckCircle2 className="w-4 h-4 text-forest" />
                        <span>Demo Class Confirmed! 🎉</span>
                      </div>
                      <p className="font-mono text-xs text-charcoal/90">
                        Scheduled: <strong>{demoBooking.scheduledDate} • {demoBooking.timeSlot}</strong>
                      </p>
                      {demoBooking.meetingLink && (
                        <a
                          href={demoBooking.meetingLink}
                          target="_blank"
                          rel="noreferrer"
                          className="w-full py-2.5 px-3 bg-forest text-acid border-2 border-charcoal font-mono text-xs font-bold uppercase flex items-center justify-center gap-2 shadow-brutal-sm hover:bg-tangerine hover:text-white transition"
                        >
                          <Video className="w-4 h-4" />
                          Join Demo Class (Jitsi Meet)
                        </a>
                      )}
                    </div>
                  ) : demoBooking.status === 'completed' ? (
                    <div className="p-4 bg-[#FAF7F2] border-2 border-charcoal rounded-xl space-y-3 shadow-brutal-sm">
                      <span className="font-mono text-[10px] font-bold uppercase tracking-wider text-charcoal/60 block">
                        Post-Demo Review
                      </span>
                      <h4 className="font-display font-black text-sm text-forest">
                        How was your demo experience?
                      </h4>
                      {demoBooking.learnerFeedback === 'not_interested' ? (
                        <div className="p-2.5 bg-rose/20 border border-charcoal rounded font-mono text-xs text-charcoal">
                          Status: <strong>Not Interested</strong>. Closed with zero charges.
                        </div>
                      ) : demoBooking.learnerFeedback === 'enrolled' ? (
                        <div className="space-y-3">
                          <div className="p-2.5 bg-acid border border-charcoal rounded font-mono text-xs text-charcoal font-bold flex items-center gap-1.5">
                            <Check className="w-4 h-4 text-forest" />
                            <span>Demo Completed! Ready to enrol.</span>
                          </div>
                          <button
                            onClick={handleEnrollClick}
                            className="w-full py-3.5 rounded-xl font-mono font-bold text-xs text-acid bg-forest border-2 border-charcoal shadow-brutal hover:-translate-y-0.5 transition flex items-center justify-center gap-2"
                          >
                            ENROL IN COURSE • ₹{course.price}
                          </button>
                        </div>
                      ) : (
                        <div className="grid grid-cols-2 gap-2 pt-1">
                          <button
                            disabled={feedbackLoading}
                            onClick={() => handleFeedbackSubmit('enrolled')}
                            className="py-2.5 px-2 bg-acid text-charcoal border-2 border-charcoal shadow-brutal-sm font-mono text-[11px] font-bold uppercase hover:bg-forest hover:text-acid transition"
                          >
                            ENROL IN COURSE
                          </button>
                          <button
                            disabled={feedbackLoading}
                            onClick={() => handleFeedbackSubmit('not_interested')}
                            className="py-2.5 px-2 bg-gallery-canvas text-charcoal border-2 border-charcoal shadow-brutal-sm font-mono text-[11px] font-bold uppercase hover:bg-rose transition"
                          >
                            NOT INTERESTED
                          </button>
                        </div>
                      )}
                    </div>
                  ) : null}

                  <p className="font-mono text-[10px] text-center text-charcoal/60">
                    100% Free Demo • Verified Instructors • Zero Hidden Charges
                  </p>
                </div>
              )}

              <div className="pt-4 border-t-2 border-charcoal/10 space-y-3 font-mono text-xs text-charcoal/80">
                <div className="flex items-center justify-between">
                  <span className="flex items-center gap-2">
                    <BookOpen className="w-4 h-4 text-forest" /> Total Lessons
                  </span>
                  <span className="font-bold text-charcoal">{lessons.length}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="flex items-center gap-2">
                    <Clock className="w-4 h-4 text-forest" /> Total Runtime
                  </span>
                  <span className="font-bold text-charcoal">{course.durationMinutes} min</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="flex items-center gap-2">
                    <FileText className="w-4 h-4 text-forest" /> Studio Tasks
                  </span>
                  <span className="font-bold text-charcoal">Included</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="flex items-center gap-2">
                    <ShieldCheck className="w-4 h-4 text-forest" /> Refund Guarantee
                  </span>
                  <span className="font-bold text-forest">100% Protected</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Free Demo Booking Modal */}
      {showDemoModal && (
        <DemoBookingModal
          course={course}
          isOpen={showDemoModal}
          onClose={() => setShowDemoModal(false)}
          onSuccess={(booking) => {
            setDemoBooking(booking);
          }}
        />
      )}

      {/* Checkout Modal */}
      {showCheckout && (
        <CheckoutModal
          isOpen={showCheckout}
          onClose={() => setShowCheckout(false)}
          itemType="course"
          itemId={course._id}
          itemTitle={course.title}
          itemPrice={course.price}
          onSuccess={() => {
            setIsEnrolled(true);
            fetchCourseData();
          }}
        />
      )}

      {/* Free Lesson Video Preview Modal */}
      {previewVideoUrl && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-charcoal/80 backdrop-blur-sm p-4">
          <div className="relative w-full max-w-3xl bg-gallery-canvas rounded-2xl border-2 border-charcoal overflow-hidden shadow-brutal-xl">
            <button
              onClick={() => setPreviewVideoUrl(null)}
              className="absolute top-3 right-3 z-10 p-2 rounded-lg bg-charcoal text-acid border border-charcoal hover:bg-forest"
            >
              <X className="w-5 h-5" />
            </button>
            <video src={previewVideoUrl} controls autoPlay className="w-full h-auto max-h-[70vh]">
              Your browser does not support HTML5 video.
            </video>
          </div>
        </div>
      )}
    </div>
  );
};
