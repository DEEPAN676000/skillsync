import React, { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import API from '../services/api.js';
import { Course, Lesson, TeacherProfile, Review, DemoSessionBooking } from '../types/index.js';
import storageService from '../services/storageService.js';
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
  const [demoBooking, setDemoBooking] = useState<DemoSessionBooking | null>(null);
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
      setError(err.response?.data?.message || 'Course not found');
    } finally {
      setLoading(false);
    }
  };

  const fetchDemoStatus = async () => {
    if (!user || !course?.teacher?.id) return;
    const existing = storageService.getExistingDemoForTeacherSkill(user.id, course.teacher.id);
    setDemoBooking(existing);
  };

  useEffect(() => {
    fetchCourseData();
  }, [id, user]);

  useEffect(() => {
    fetchDemoStatus();
  }, [course, user]);

  const handleBookDemoClick = () => {
    if (!user) {
      navigate('/login');
      return;
    }
    setShowDemoModal(true);
  };

  const handleFeedbackSubmit = async (feedback: 'enrolled' | 'not_interested') => {
    if (!demoBooking || !course) return;
    setFeedbackLoading(true);
    try {
      const updated = storageService.submitPostDemoDecision(
        demoBooking.id,
        feedback === 'enrolled' ? 'Continue Learning' : 'Not Interested'
      );
      setDemoBooking(updated);
      if (feedback === 'enrolled') {
        navigate(`/subscribe/${course.teacher.id}?skill=${encodeURIComponent(course.tags?.[0] || course.title)}`);
      }
    } finally {
      setFeedbackLoading(false);
    }
  };

  const handleEnrollClick = () => {
    if (!user) {
      navigate('/login');
      return;
    }
    if (course?.teacher?.id) {
      navigate(`/subscribe/${course.teacher.id}?skill=${encodeURIComponent(course.tags?.[0] || course.title)}`);
    } else {
      setShowCheckout(true);
    }
  };

  if (loading) {
    return (
      <div className="min-h-[70vh] flex flex-col items-center justify-center bg-[#FFFFFF]">
        <div className="w-10 h-10 border-2 border-[#111111] border-t-[#8655FF] animate-spin"></div>
        <p className="mt-4 font-mono text-xs uppercase tracking-widest text-[#888888]">
          LOADING COURSE DETAILS...
        </p>
      </div>
    );
  }

  if (error || !course) {
    return (
      <div className="min-h-[60vh] flex flex-col items-center justify-center text-center p-6 bg-[#FFFFFF]">
        <div className="p-8 bg-[#F7F7F7] rounded-none border border-[#111111] max-w-md">
          <AlertCircle className="w-10 h-10 text-[#8655FF] mx-auto mb-3" />
          <h2 className="text-2xl font-anton uppercase text-[#111111]">{error || 'Course not found'}</h2>
          <p className="font-mono text-xs text-[#888888] mt-2">
            This course could not be found or has not been published yet.
          </p>
          <Link
            to="/explore"
            className="mt-5 inline-flex items-center gap-2 px-4 py-2 rounded-none bg-[#111111] text-[#FFFFFF] font-mono text-xs font-bold uppercase border border-[#111111] hover:bg-[#8655FF] transition"
          >
            <ArrowLeft className="w-4 h-4" /> RETURN TO COURSES
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#FFFFFF] text-[#111111] py-8 sm:py-12 relative overflow-hidden">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10 space-y-10">
        {/* Back Link */}
        <Link
          to="/explore"
          className="inline-flex items-center gap-2 font-mono text-xs font-bold uppercase tracking-widest text-[#111111] hover:text-[#8655FF] transition"
        >
          <ArrowLeft className="w-4 h-4" /> BACK TO COURSES
        </Link>

        {/* Course Header Banner */}
        <div className="bg-[#111111] text-[#FFFFFF] rounded-none border border-[#111111] p-6 sm:p-10 relative overflow-hidden">
          <div className="inline-block bg-[#D7FF38] px-3 py-1 border border-[#111111] font-mono text-[10px] font-bold tracking-widest text-[#111111] uppercase mb-5">
            /01 COURSE OVERVIEW
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-center">
            <div className="lg:col-span-2 space-y-4">
              <div className="flex flex-wrap items-center gap-2">
                <span className="px-3 py-1 rounded-none bg-[#8655FF] text-[#FFFFFF] font-mono text-xs font-bold uppercase tracking-widest border border-[#FFFFFF]">
                  {course.category?.name || 'COURSE'}
                </span>
                <span className="uppercase px-3 py-1 rounded-none bg-[#111111] text-[#D7FF38] font-mono text-xs font-bold border border-[#888888]">
                  {course.difficulty?.replace('_', ' ')}
                </span>
              </div>

              <h1 className="text-3xl sm:text-5xl font-anton uppercase text-[#FFFFFF] leading-none tracking-tight">
                {course.title}
              </h1>

              <p className="font-sans text-[#E5E5E5] text-sm sm:text-base leading-relaxed line-clamp-3">
                {course.description}
              </p>

              <div className="flex flex-wrap items-center gap-5 pt-2 font-mono text-xs text-[#E5E5E5]">
                <StarRating rating={course.rating || 5.0} reviewsCount={course.numReviews} size="md" />
                <div className="flex items-center gap-1.5">
                  <Users className="w-4 h-4 text-[#D7FF38]" />
                  <span>{course.enrolledCount || 0} STUDENTS ENROLLED</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <Clock className="w-4 h-4 text-[#D7FF38]" />
                  <span>{course.durationMinutes} MIN DURATION</span>
                </div>
              </div>

              {/* Teacher Byline */}
              <div className="pt-3 flex items-center gap-3">
                <img
                  src={course.teacher?.avatar}
                  alt={course.teacher?.name}
                  className="w-11 h-11 rounded-none object-cover border border-[#D7FF38] grayscale"
                />
                <div>
                  <p className="font-mono text-[10px] uppercase text-[#D7FF38] font-bold tracking-widest">INSTRUCTOR</p>
                  <Link
                    to={`/teachers/${course.teacher?._id}`}
                    className="font-anton uppercase tracking-wide text-lg text-[#FFFFFF] hover:text-[#D7FF38] transition"
                  >
                    {course.teacher?.name}
                  </Link>
                </div>
              </div>
            </div>

            {/* Thumbnail Preview Card */}
            <div className="lg:col-span-1">
              <div className="relative aspect-[16/10] rounded-none overflow-hidden bg-[#111111] border border-[#E5E5E5] group">
                <img
                  src={course.thumbnail}
                  alt={course.title}
                  className="w-full h-full object-cover grayscale group-hover:grayscale-0 transition duration-300"
                />
                {course.promoVideo && (
                  <button
                    onClick={() => setPreviewVideoUrl(course.promoVideo || null)}
                    className="absolute inset-0 flex items-center justify-center bg-[#111111]/40 hover:bg-[#111111]/20 transition"
                  >
                    <div className="w-14 h-14 rounded-none bg-[#D7FF38] text-[#111111] border border-[#111111] flex items-center justify-center pl-1 group-hover:scale-105 transition">
                      <Play className="w-6 h-6 fill-[#111111]" />
                    </div>
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Main Content & Sticky Enrollment Card Layout */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Left Column */}
          <div className="lg:col-span-2 space-y-6">
            {/* What you will learn */}
            {course.whatYouWillLearn && course.whatYouWillLearn.length > 0 && (
              <div className="p-6 sm:p-8 rounded-none bg-[#F7F7F7] border border-[#111111] space-y-4">
                <h3 className="font-anton uppercase text-2xl text-[#111111] flex items-center gap-2">
                  <Sparkles className="w-5 h-5 text-[#8655FF]" /> WHAT YOU WILL LEARN
                </h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                  {course.whatYouWillLearn.map((item, idx) => (
                    <div key={idx} className="flex items-start gap-2.5 font-sans text-sm text-[#111111]">
                      <CheckCircle2 className="w-4 h-4 text-[#8655FF] shrink-0 mt-0.5" />
                      <span>{item}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Curriculum */}
            <div className="p-6 sm:p-8 rounded-none bg-[#FFFFFF] border border-[#111111] space-y-5">
              <div className="flex items-center justify-between border-b border-[#E5E5E5] pb-4">
                <div>
                  <h3 className="font-anton uppercase text-2xl text-[#111111] flex items-center gap-2">
                    <BookOpen className="w-5 h-5 text-[#8655FF]" /> COURSE CURRICULUM
                  </h3>
                  <p className="font-mono text-xs text-[#666666] mt-1 uppercase">
                    {lessons.length} LESSONS • REFERENCE NOTES INCLUDED
                  </p>
                </div>
              </div>

              <div className="divide-y divide-[#E5E5E5] border border-[#111111] rounded-none overflow-hidden bg-[#FFFFFF]">
                {lessons.map((lesson, idx) => (
                  <div
                    key={lesson._id}
                    className="p-4 sm:p-5 flex items-center justify-between gap-4 hover:bg-[#F7F7F7] transition"
                  >
                    <div className="flex items-center gap-3.5">
                      <div className="w-9 h-9 rounded-none bg-[#D7FF38] text-[#111111] border border-[#111111] flex items-center justify-center font-mono text-xs font-bold shrink-0">
                        {String(idx + 1).padStart(2, '0')}
                      </div>
                      <div>
                        <h4 className="font-sans font-bold text-sm sm:text-base text-[#111111]">{lesson.title}</h4>
                        <p className="font-mono text-xs text-[#666666] line-clamp-1 mt-0.5">
                          {lesson.description || 'Video lesson and practice resources.'}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center gap-3 shrink-0">
                      <span className="font-mono text-xs text-[#666666] font-semibold">{lesson.durationMinutes} MIN</span>
                      {isEnrolled || lesson.isFreePreview ? (
                        <button
                          onClick={() => {
                            if (isEnrolled) {
                              navigate(`/learn/${course._id}`);
                            } else if (lesson.videoUrl) {
                              setPreviewVideoUrl(lesson.videoUrl);
                            }
                          }}
                          className="px-3 py-1 rounded-none bg-[#111111] text-[#D7FF38] font-mono text-xs font-bold uppercase border border-[#111111] hover:bg-[#8655FF] hover:text-[#FFFFFF] transition flex items-center gap-1"
                        >
                          <Play className="w-3 h-3 fill-current" /> PREVIEW
                        </button>
                      ) : (
                        <span className="p-1.5 text-[#888888]" title="Locked lesson">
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
              <div className="p-6 sm:p-8 rounded-none bg-[#F7F7F7] border border-[#111111] space-y-3">
                <h3 className="font-anton uppercase text-xl text-[#111111]">PREREQUISITES & SETUP</h3>
                <ul className="space-y-2 font-mono text-xs text-[#111111] list-disc list-inside">
                  {course.requirements.map((req, i) => (
                    <li key={i}>{req}</li>
                  ))}
                </ul>
              </div>
            )}

            {/* Instructor Card */}
            {teacherProfile && (
              <div className="p-6 sm:p-8 rounded-none bg-[#FFFFFF] border border-[#111111] space-y-4">
                <h3 className="font-anton uppercase text-xl text-[#111111]">INSTRUCTOR PROFILE</h3>
                <div className="flex items-start gap-4">
                  <img
                    src={teacherProfile.user?.avatar}
                    alt={teacherProfile.user?.name}
                    className="w-16 h-16 rounded-none object-cover border border-[#111111] grayscale shrink-0"
                  />
                  <div>
                    <div className="flex items-center gap-2">
                      <h4 className="font-anton uppercase text-lg text-[#111111]">
                        {teacherProfile.user?.name}
                      </h4>
                      {teacherProfile.verificationStatus === 'Verified' && (
                        <span className="px-2 py-0.5 rounded-none bg-[#D7FF38] text-[#111111] font-mono text-[10px] font-bold border border-[#111111]">
                          VERIFIED
                        </span>
                      )}
                    </div>
                    <p className="font-mono text-xs font-bold uppercase text-[#8655FF] mt-0.5">
                      {teacherProfile.title}
                    </p>
                    <p className="font-sans text-sm text-[#555555] mt-2 leading-relaxed">
                      {teacherProfile.bio}
                    </p>
                    <Link
                      to={`/teachers/${teacherProfile.user?._id || teacherProfile._id}`}
                      className="inline-flex items-center gap-1.5 font-mono text-xs font-bold uppercase text-[#111111] mt-3 hover:text-[#8655FF] underline underline-offset-4"
                    >
                      VIEW TEACHER PROFILE <ArrowRight className="w-3.5 h-3.5" />
                    </Link>
                  </div>
                </div>
              </div>
            )}

            {/* Student Reviews */}
            <div className="p-6 sm:p-8 rounded-none bg-[#FFFFFF] border border-[#111111] space-y-4">
              <h3 className="font-anton uppercase text-2xl text-[#111111]">
                STUDENT REVIEWS ({reviews.length})
              </h3>

              {reviews.length === 0 ? (
                <p className="font-mono text-xs uppercase text-[#666666] py-4">
                  No reviews yet. Be the first student to review this course.
                </p>
              ) : (
                <div className="space-y-4 divide-y divide-[#E5E5E5]">
                  {reviews.map((rev) => (
                    <div key={rev._id} className="pt-4 first:pt-0 space-y-2">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2.5">
                          <img
                            src={rev.user?.avatar}
                            alt={rev.user?.name}
                            className="w-8 h-8 rounded-none object-cover border border-[#111111] grayscale"
                          />
                          <span className="font-mono font-bold text-xs uppercase text-[#111111]">{rev.user?.name}</span>
                          {rev.isVerifiedLearner && (
                            <span className="font-mono text-[10px] font-bold text-[#111111] bg-[#D7FF38] px-2 py-0.5 rounded-none border border-[#111111]">
                              VERIFIED LEARNER
                            </span>
                          )}
                        </div>
                        <span className="font-mono text-xs text-[#666666]">
                          {new Date(rev.createdAt).toLocaleDateString()}
                        </span>
                      </div>
                      <StarRating rating={rev.rating} size="sm" showCount={false} />
                      <p className="font-sans text-sm text-[#111111] leading-relaxed bg-[#F7F7F7] p-3.5 rounded-none border border-[#E5E5E5]">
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
            <div className="sticky top-28 bg-[#F7F7F7] p-6 sm:p-8 rounded-none border border-[#111111] space-y-6">
              <div className="flex items-baseline justify-between border-b border-[#E5E5E5] pb-4">
                <span className="font-mono text-xs font-bold text-[#888888] uppercase tracking-widest">
                  COURSE FEE
                </span>
                <span className="font-anton text-4xl text-[#111111]">
                  {course.price === 0 ? 'FREE' : `₹${course.price}`}
                </span>
              </div>

              {isEnrolled ? (
                <div className="space-y-3">
                  <div className="p-3.5 rounded-none bg-[#D7FF38] border border-[#111111] text-[#111111] font-mono text-xs font-bold uppercase flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4 text-[#111111] shrink-0" />
                    <span>YOU ARE ENROLLED IN THIS COURSE</span>
                  </div>
                  <Link
                    to={`/learn/${course._id}`}
                    className="w-full flex items-center justify-center gap-2 py-3.5 rounded-none font-mono font-bold text-xs uppercase text-[#FFFFFF] bg-[#111111] border border-[#111111] hover:bg-[#8655FF] transition"
                  >
                    GO TO CLASSROOM <ArrowRight className="w-4 h-4" />
                  </Link>
                </div>
              ) : (
                <div className="space-y-4">
                  {!demoBooking ? (
                    <div className="space-y-3">
                      <button
                        onClick={handleBookDemoClick}
                        className="w-full py-3.5 rounded-none font-mono font-bold text-xs uppercase text-[#111111] bg-[#D7FF38] border border-[#111111] hover:bg-[#111111] hover:text-[#FFFFFF] transition flex items-center justify-center gap-2"
                      >
                        <Zap className="w-4 h-4" />
                        BOOK FREE DEMO
                      </button>

                      {course.price > 0 ? (
                        <div className="p-3 bg-[#FFFFFF] border border-[#E5E5E5] rounded-none space-y-1">
                          <div className="flex items-center gap-1.5 font-mono text-[11px] font-bold text-[#111111] uppercase">
                            <Lock className="w-3.5 h-3.5 text-[#8655FF]" />
                            <span>Free Demo Required Before Enrollment</span>
                          </div>
                          <p className="font-mono text-[10px] text-[#888888]">
                            Experience the teacher&apos;s class before paying. 100% free with zero commitment.
                          </p>
                        </div>
                      ) : (
                        <button
                          onClick={handleEnrollClick}
                          className="w-full py-3.5 rounded-none font-mono font-bold text-xs uppercase text-[#FFFFFF] bg-[#111111] border border-[#111111] hover:bg-[#8655FF] transition flex items-center justify-center gap-2"
                        >
                          ENROLL FOR FREE
                        </button>
                      )}
                    </div>
                  ) : demoBooking.status === 'Requested' ? (
                    <div className="p-4 bg-[#FFFFFF] border border-[#111111] rounded-none space-y-2">
                      <div className="flex items-center gap-2 font-mono text-xs font-bold uppercase text-[#8655FF]">
                        <Clock className="w-4 h-4" />
                        <span>Free Demo Requested</span>
                      </div>
                      <p className="font-mono text-xs text-[#111111] leading-relaxed">
                        Requested for <strong>{demoBooking.scheduledDate}</strong> at <strong>{demoBooking.timeSlot}</strong>. Waiting for teacher confirmation.
                      </p>
                    </div>
                  ) : demoBooking.status === 'Accepted' ? (
                    <div className="p-4 bg-[#FFFFFF] border border-[#111111] rounded-none space-y-3">
                      <div className="flex items-center gap-2 font-mono text-xs font-bold uppercase text-[#111111]">
                        <CheckCircle2 className="w-4 h-4 text-[#8655FF]" />
                        <span>Demo Class Confirmed!</span>
                      </div>
                      <p className="font-mono text-xs text-[#888888]">
                        Scheduled: <strong className="text-[#111111]">{demoBooking.scheduledDate} • {demoBooking.timeSlot}</strong>
                      </p>
                      {demoBooking.meetingLink && (
                        <a
                          href={demoBooking.meetingLink}
                          target="_blank"
                          rel="noreferrer"
                          className="w-full py-2.5 px-3 bg-[#111111] text-[#D7FF38] border border-[#111111] font-mono text-xs font-bold uppercase flex items-center justify-center gap-2 hover:bg-[#8655FF] hover:text-[#FFFFFF] transition"
                        >
                          <Video className="w-4 h-4" />
                          JOIN DEMO CLASS
                        </a>
                      )}
                    </div>
                  ) : demoBooking.status === 'Completed' ? (
                    <div className="p-4 bg-[#FFFFFF] border border-[#111111] rounded-none space-y-3">
                      <span className="font-mono text-[10px] font-bold uppercase tracking-widest text-[#888888] block">
                        POST-DEMO DECISION
                      </span>
                      <h4 className="font-sans font-bold text-sm text-[#111111]">
                        Would you like to continue learning with this teacher?
                      </h4>
                      {demoBooking.learnerDecision === 'Not Interested' ? (
                        <div className="p-2.5 bg-[#F7F7F7] border border-[#E5E5E5] rounded-none font-mono text-xs text-[#888888]">
                          Status: <strong className="text-[#111111]">Not Interested</strong>. Closed with zero charges.
                        </div>
                      ) : demoBooking.learnerDecision === 'Continue Learning' ? (
                        <div className="space-y-3">
                          <div className="p-2.5 bg-[#D7FF38] border border-[#111111] rounded-none font-mono text-xs text-[#111111] font-bold flex items-center gap-1.5">
                            <Check className="w-4 h-4" />
                            <span>Demo Completed! Ready to subscribe.</span>
                          </div>
                          <button
                            onClick={handleEnrollClick}
                            className="w-full py-3.5 rounded-none font-mono font-bold text-xs uppercase text-[#FFFFFF] bg-[#8655FF] border border-[#111111] hover:bg-[#111111] transition flex items-center justify-center gap-2"
                          >
                            CONTINUE LEARNING • ₹{course.price}/MO
                          </button>
                        </div>
                      ) : (
                        <div className="grid grid-cols-2 gap-2 pt-1">
                          <button
                            disabled={feedbackLoading}
                            onClick={() => handleFeedbackSubmit('enrolled')}
                            className="py-2.5 px-2 bg-[#111111] text-[#D7FF38] border border-[#111111] font-mono text-[11px] font-bold uppercase hover:bg-[#8655FF] hover:text-[#FFFFFF] transition"
                          >
                            Continue
                          </button>
                          <button
                            disabled={feedbackLoading}
                            onClick={() => handleFeedbackSubmit('not_interested')}
                            className="py-2.5 px-2 bg-[#FFFFFF] text-[#111111] border border-[#111111] font-mono text-[11px] font-bold uppercase hover:bg-[#F7F7F7] transition"
                          >
                            Not Interested
                          </button>
                        </div>
                      )}
                    </div>
                  ) : null}

                  <p className="font-mono text-[10px] uppercase text-center text-[#888888]">
                    100% FREE DEMO • VERIFIED TEACHERS • NO HIDDEN FEES
                  </p>
                </div>
              )}

              <div className="pt-4 border-t border-[#E5E5E5] space-y-3 font-mono text-xs text-[#888888]">
                <div className="flex items-center justify-between">
                  <span className="flex items-center gap-2">
                    <Video className="w-4 h-4 text-[#8655FF]" /> CLASS MODE
                  </span>
                  <span className="font-bold text-[#111111]">ONLINE</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="flex items-center gap-2">
                    <BookOpen className="w-4 h-4 text-[#8655FF]" /> TOTAL LESSONS
                  </span>
                  <span className="font-bold text-[#111111]">{lessons.length}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="flex items-center gap-2">
                    <Clock className="w-4 h-4 text-[#8655FF]" /> RUNTIME
                  </span>
                  <span className="font-bold text-[#111111]">{course.durationMinutes} MIN</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="flex items-center gap-2">
                    <FileText className="w-4 h-4 text-[#8655FF]" /> RESOURCES
                  </span>
                  <span className="font-bold text-[#111111]">INCLUDED</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="flex items-center gap-2">
                    <ShieldCheck className="w-4 h-4 text-[#8655FF]" /> PROTECTION
                  </span>
                  <span className="font-bold text-[#111111]">100% PROTECTED</span>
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
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#111111]/85 p-4">
          <div className="relative w-full max-w-3xl bg-[#111111] rounded-none border border-[#FFFFFF] overflow-hidden">
            <button
              onClick={() => setPreviewVideoUrl(null)}
              className="absolute top-3 right-3 z-10 p-2 rounded-none bg-[#111111] text-[#D7FF38] border border-[#FFFFFF] hover:bg-[#8655FF] hover:text-[#FFFFFF]"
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
