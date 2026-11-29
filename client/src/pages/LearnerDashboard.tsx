import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import API from '../services/api.js';
import { useAuth } from '../context/AuthContext.js';
import { LiveClass, Booking, PaymentTransaction, Course, DemoBooking } from '../types/index.js';
import { JitsiMeetingModal } from '../components/live/JitsiMeetingModal.js';
import {
  BookOpen,
  Video,
  Clock,
  Calendar,
  Award,
  Bookmark,
  CreditCard,
  Bell,
  Sparkles,
  ArrowRight,
  CheckCircle,
  ExternalLink,
  Paintbrush,
  Palette,
  Layers,
  Zap,
  Check,
  X,
  AlertCircle,
} from 'lucide-react';

export const LearnerDashboard: React.FC = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<'courses' | 'demos' | 'classes' | 'bookings' | 'saved' | 'payments'>('courses');
  const [feedbackSubmittingId, setFeedbackSubmittingId] = useState<string | null>(null);

  // Live class conference modal
  const [activeMeetingClass, setActiveMeetingClass] = useState<LiveClass | null>(null);

  const fetchDashboardData = async () => {
    try {
      const res = await API.get('/users/learner-dashboard');
      if (res.data.success) {
        setData(res.data.data);
      }
    } catch (err) {
      console.error('Failed to load learner dashboard:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDashboardData();
  }, []);

  if (loading) {
    return (
      <div className="min-h-[70vh] flex flex-col items-center justify-center space-y-3 bg-gallery">
        <div className="w-12 h-12 border-4 border-charcoal border-t-acid animate-spin"></div>
        <p className="font-mono text-xs uppercase font-bold text-charcoal tracking-wider">
          OPENING YOUR ATELIER SKETCHBOOK...
        </p>
      </div>
    );
  }

  const {
    enrolledCourses = [],
    demoBookings = [],
    upcomingLiveClasses = [],
    bookings = [],
    payments = [],
    savedCourses = [],
    savedTeachers = [],
    recommendedCourses = [],
    stats = { totalEnrolled: 0, completedCourses: 0, upcomingClassesCount: 0, demoClassesCount: 0 },
  } = data || {};

  const handleFeedback = async (demoId: string, feedback: 'enrolled' | 'not_interested', courseId?: string) => {
    setFeedbackSubmittingId(demoId);
    try {
      const res = await API.post(`/demos/${demoId}/feedback`, { feedback });
      if (res.data?.success) {
        if (feedback === 'enrolled' && courseId) {
          navigate(`/courses/${courseId}`);
        } else {
          fetchDashboardData();
        }
      }
    } catch (err: any) {
      alert(err.response?.data?.message || 'Failed to submit feedback');
    } finally {
      setFeedbackSubmittingId(null);
    }
  };

  return (
    <div className="min-h-screen bg-gallery py-10">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        {/* Welcome Banner: Artist Apprenticeship Desk */}
        <div className="bg-forest text-gallery-canvas p-6 sm:p-8 border-2 border-charcoal shadow-brutal-xl relative overflow-hidden flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
          <div className="flex items-center gap-5 relative z-10">
            <img
              src={user?.avatar}
              alt={user?.name}
              className="w-16 h-16 object-cover border-2 border-charcoal shadow-brutal-sm"
            />
            <div>
              <div className="inline-flex items-center gap-1.5 px-2 py-0.5 bg-acid text-charcoal font-mono text-[10px] font-bold uppercase tracking-wider mb-1 border border-charcoal">
                <Paintbrush className="w-3 h-3 text-forest" /> APPRENTICE STUDIO PASS // 2026
              </div>
              <h1 className="text-2xl sm:text-4xl font-black font-display text-white tracking-tight">
                WELCOME BACK, {user?.name?.toUpperCase()}
              </h1>
              <p className="font-mono text-xs text-gallery-canvas/80 mt-1 uppercase tracking-wider">
                Your creative sketchbook, enrolled master ateliers, and live studio critiques.
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3 relative z-10">
            <Link
              to="/explore"
              className="px-5 py-2.5 bg-acid hover:bg-acid-hover text-charcoal font-mono text-xs font-bold uppercase border-2 border-charcoal shadow-brutal hover:translate-x-[-1px] hover:translate-y-[-1px] transition flex items-center gap-1.5"
            >
              <Palette className="w-4 h-4 text-forest" /> Explore More Ateliers
            </Link>
          </div>
        </div>

        {/* Analytics Stat Placards */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 sm:gap-6">
          <div className="p-5 sm:p-6 bg-gallery-canvas border-2 border-charcoal shadow-brutal flex items-center gap-3 sm:gap-4">
            <div className="w-10 h-10 sm:w-12 sm:h-12 bg-acid border-2 border-charcoal shadow-brutal-sm flex items-center justify-center font-bold text-charcoal">
              <BookOpen className="w-5 h-5 sm:w-6 sm:h-6 text-forest" />
            </div>
            <div>
              <span className="font-mono text-[9px] sm:text-[10px] text-charcoal/70 font-bold block uppercase tracking-widest">
                Enrolled Pieces
              </span>
              <span className="font-display font-black text-2xl sm:text-3xl text-forest">{stats.totalEnrolled}</span>
            </div>
          </div>

          <div className="p-5 sm:p-6 bg-gallery-canvas border-2 border-charcoal shadow-brutal flex items-center gap-3 sm:gap-4">
            <div className="w-10 h-10 sm:w-12 sm:h-12 bg-rose border-2 border-charcoal shadow-brutal-sm flex items-center justify-center font-bold text-charcoal">
              <Zap className="w-5 h-5 sm:w-6 sm:h-6 text-forest fill-forest" />
            </div>
            <div>
              <span className="font-mono text-[9px] sm:text-[10px] text-charcoal/70 font-bold block uppercase tracking-widest">
                Demo Classes
              </span>
              <span className="font-display font-black text-2xl sm:text-3xl text-forest">
                {stats.demoClassesCount || demoBookings.length}
              </span>
            </div>
          </div>

          <div className="p-5 sm:p-6 bg-gallery-canvas border-2 border-charcoal shadow-brutal flex items-center gap-3 sm:gap-4">
            <div className="w-10 h-10 sm:w-12 sm:h-12 bg-tangerine border-2 border-charcoal shadow-brutal-sm flex items-center justify-center font-bold text-white">
              <Award className="w-5 h-5 sm:w-6 sm:h-6 text-white" />
            </div>
            <div>
              <span className="font-mono text-[9px] sm:text-[10px] text-charcoal/70 font-bold block uppercase tracking-widest">
                Mastered Exhibits
              </span>
              <span className="font-display font-black text-2xl sm:text-3xl text-forest">{stats.completedCourses}</span>
            </div>
          </div>

          <div className="p-5 sm:p-6 bg-gallery-canvas border-2 border-charcoal shadow-brutal flex items-center gap-3 sm:gap-4">
            <div className="w-10 h-10 sm:w-12 sm:h-12 bg-lavender border-2 border-charcoal shadow-brutal-sm flex items-center justify-center font-bold text-charcoal">
              <Video className="w-5 h-5 sm:w-6 sm:h-6 text-forest" />
            </div>
            <div>
              <span className="font-mono text-[9px] sm:text-[10px] text-charcoal/70 font-bold block uppercase tracking-widest">
                Live Studio Critiques
              </span>
              <span className="font-display font-black text-2xl sm:text-3xl text-forest">{stats.upcomingClassesCount}</span>
            </div>
          </div>
        </div>

        {/* Dashboard Navigation Tabs */}
        <div className="flex items-center gap-2 border-b-2 border-charcoal/20 pb-2 overflow-x-auto">
          {[
            { id: 'courses', label: 'My Enrolled Courses', count: enrolledCourses.length },
            { id: 'demos', label: 'My Demo Classes', count: demoBookings.length },
            { id: 'classes', label: 'Live Masterclasses', count: upcomingLiveClasses.length },
            { id: 'bookings', label: 'Studio Pass History', count: bookings.length },
            { id: 'saved', label: 'Saved Pieces & Artists', count: savedCourses.length + savedTeachers.length },
            { id: 'payments', label: 'Acquisition Receipts', count: payments.length },
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as any)}
              className={`px-4 py-2 font-mono text-xs font-bold uppercase tracking-wider shrink-0 transition flex items-center gap-2 border-2 ${
                activeTab === tab.id
                  ? 'bg-acid text-charcoal border-charcoal shadow-brutal-sm -rotate-1'
                  : 'bg-gallery-canvas text-charcoal/80 border-charcoal/30 hover:border-charcoal hover:bg-gallery-mat'
              }`}
            >
              <span>{tab.label}</span>
              {tab.count > 0 && (
                <span className="px-1.5 py-0.2 font-mono text-[10px] bg-charcoal text-white font-bold">
                  {tab.count}
                </span>
              )}
            </button>
          ))}
        </div>

        {/* Tab 1: My Courses with Artistic Progress Tracker */}
        {activeTab === 'courses' && (
          <div className="space-y-6">
            {enrolledCourses.length === 0 ? (
              <div className="p-12 text-center bg-gallery-canvas border-2 border-charcoal shadow-brutal space-y-3">
                <Palette className="w-12 h-12 text-tangerine mx-auto" />
                <h3 className="font-display font-black text-lg text-forest">YOUR ATELIER IS CURRENTLY EMPTY</h3>
                <p className="font-mono text-xs text-charcoal/70 uppercase">
                  Discover masterclasses and claim your pass to start practicing.
                </p>
                <Link
                  to="/explore"
                  className="inline-block mt-2 px-6 py-2.5 bg-acid text-charcoal font-mono text-xs font-bold uppercase border-2 border-charcoal shadow-brutal hover:translate-x-[-1px] hover:translate-y-[-1px]"
                >
                  Explore The Gallery Wall →
                </Link>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {enrolledCourses.map((item: any) => (
                  <div
                    key={item.enrollmentId}
                    className="bg-gallery-canvas border-2 border-charcoal shadow-brutal hover:shadow-brutal-lg transition flex flex-col justify-between overflow-hidden"
                  >
                    <div>
                      <div className="relative aspect-[16/10] bg-charcoal/5 border-b-2 border-charcoal overflow-hidden">
                        <img
                          src={item.course?.thumbnail}
                          alt={item.course?.title}
                          className="w-full h-full object-cover"
                        />
                        <div className="absolute top-3 right-3">
                          <span
                            className={`px-2.5 py-1 font-mono text-[10px] font-bold uppercase border border-charcoal shadow-brutal-sm ${
                              item.status === 'completed'
                                ? 'bg-acid text-charcoal'
                                : 'bg-tangerine text-white'
                            }`}
                          >
                            {item.status === 'completed' ? 'MASTERED 🎉' : 'STUDIO IN PROGRESS'}
                          </span>
                        </div>
                      </div>

                      <div className="p-5 space-y-3">
                        <span className="font-mono text-[10px] font-bold text-forest uppercase">
                          MEDIUM // {item.course?.category?.name || 'STUDIO PIECE'}
                        </span>
                        <h3 className="font-display font-black text-forest text-base line-clamp-2 leading-snug">
                          {item.course?.title}
                        </h3>

                        {/* Progress Bar with Neo-Brutalist Frame */}
                        <div className="space-y-1.5 pt-2">
                          <div className="flex items-center justify-between font-mono text-xs font-bold text-charcoal">
                            <span>PROGRESSION</span>
                            <span className="text-forest">
                              {item.progress?.percentage || 0}%
                            </span>
                          </div>
                          <div className="w-full h-3 bg-gallery-mat border border-charcoal overflow-hidden">
                            <div
                              className="h-full bg-acid transition-all duration-500"
                              style={{ width: `${item.progress?.percentage || 0}%` }}
                            />
                          </div>
                        </div>
                      </div>
                    </div>

                    <div className="p-5 pt-0">
                      <Link
                        to={`/learn/${item.course?._id}`}
                        className="w-full py-2.5 bg-forest hover:bg-forest-light text-acid font-mono text-xs font-bold uppercase transition flex items-center justify-center gap-1.5 border border-charcoal shadow-brutal-sm"
                      >
                        <span>{item.progress?.percentage > 0 ? 'Resume Studio Session' : 'Enter Atelier'}</span>
                        <ArrowRight className="w-3.5 h-3.5" />
                      </Link>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* Tab: My Demo Classes */}
        {activeTab === 'demos' && (
          <div className="space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-5 bg-acid/30 border-2 border-charcoal rounded-xl">
              <div>
                <h3 className="font-display font-black text-lg text-forest">
                  Free Demo Class Hub
                </h3>
                <p className="font-mono text-xs text-charcoal/80 mt-0.5">
                  Attend interactive 1-on-1 demo sessions with instructors before any financial commitment. 100% free with zero charges.
                </p>
              </div>
              <Link
                to="/explore"
                className="px-4 py-2 bg-acid text-charcoal font-mono text-xs font-bold uppercase border-2 border-charcoal shadow-brutal-sm hover:shadow-brutal transition shrink-0"
              >
                + Book Another Demo
              </Link>
            </div>

            {demoBookings.length === 0 ? (
              <div className="p-12 text-center bg-gallery-canvas border-2 border-charcoal shadow-brutal space-y-3">
                <Zap className="w-12 h-12 text-tangerine mx-auto" />
                <h3 className="font-display font-black text-lg text-forest">NO DEMO SESSIONS BOOKED YET</h3>
                <p className="font-mono text-xs text-charcoal/70 uppercase">
                  Explore instructor courses and click "BOOK FREE DEMO" to schedule your first trial class.
                </p>
                <Link
                  to="/explore"
                  className="inline-block mt-2 px-6 py-2.5 bg-acid text-charcoal font-mono text-xs font-bold uppercase border-2 border-charcoal shadow-brutal hover:translate-x-[-1px] hover:translate-y-[-1px]"
                >
                  Explore Courses & Free Demos →
                </Link>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {demoBookings.map((demo: DemoBooking) => {
                  const courseTitle = demo.course?.title || 'Creative Course';
                  const teacherName = demo.teacher?.name || 'Instructor';
                  const teacherAvatar = demo.teacher?.avatar || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&q=80&w=300';
                  const courseId = demo.course?._id || (demo.course as any)?.id;

                  return (
                    <div
                      key={demo._id || demo.id}
                      className="bg-gallery-canvas border-2 border-charcoal shadow-brutal rounded-xl p-6 flex flex-col justify-between space-y-5"
                    >
                      <div className="space-y-4">
                        {/* Header Badge */}
                        <div className="flex items-center justify-between">
                          <span className="font-mono text-[10px] font-bold uppercase text-charcoal/60">
                            DEMO PASS // #{demo._id?.slice(-6) || 'SS'}
                          </span>
                          <span
                            className={`px-2.5 py-0.5 font-mono text-[10px] font-bold uppercase border border-charcoal shadow-brutal-sm ${
                              demo.status === 'accepted'
                                ? 'bg-lavender text-charcoal'
                                : demo.status === 'completed'
                                ? 'bg-forest text-acid'
                                : demo.status === 'rejected'
                                ? 'bg-rose text-charcoal'
                                : demo.status === 'rescheduled'
                                ? 'bg-tangerine text-white'
                                : 'bg-acid text-charcoal'
                            }`}
                          >
                            {demo.status === 'accepted'
                              ? 'CONFIRMED • READY'
                              : demo.status === 'completed'
                              ? 'COMPLETED ✓'
                              : demo.status === 'rejected'
                              ? 'DECLINED'
                              : demo.status === 'rescheduled'
                              ? 'TIME PROPOSED'
                              : 'REQUESTED • PENDING'}
                          </span>
                        </div>

                        {/* Course & Instructor details */}
                        <div className="flex items-start gap-4">
                          {demo.course?.thumbnail && (
                            <img
                              src={demo.course.thumbnail}
                              alt={courseTitle}
                              className="w-16 h-16 object-cover rounded-lg border-2 border-charcoal shadow-brutal-sm shrink-0"
                            />
                          )}
                          <div className="space-y-1">
                            <h4 className="font-display font-black text-base text-forest line-clamp-1">
                              {courseTitle}
                            </h4>
                            <div className="flex items-center gap-2 font-mono text-xs text-charcoal/80">
                              <img
                                src={teacherAvatar}
                                alt={teacherName}
                                className="w-5 h-5 rounded-full border border-charcoal object-cover"
                              />
                              <span>Instructor: {teacherName}</span>
                            </div>
                          </div>
                        </div>

                        {/* Scheduled Slot Info */}
                        <div className="p-3 bg-gallery-mat/40 border border-charcoal/20 rounded-lg space-y-1 font-mono text-xs text-charcoal">
                          <div className="flex items-center gap-2">
                            <Calendar className="w-3.5 h-3.5 text-forest" />
                            <span>Date: <strong>{demo.scheduledDate}</strong></span>
                          </div>
                          <div className="flex items-center gap-2">
                            <Clock className="w-3.5 h-3.5 text-forest" />
                            <span>Slot: <strong>{demo.timeSlot}</strong></span>
                          </div>
                          {demo.notes && (
                            <p className="text-[11px] text-charcoal/70 pt-1 border-t border-charcoal/10">
                              Note: "{demo.notes}"
                            </p>
                          )}
                        </div>

                        {/* Rescheduled / Rejected message */}
                        {demo.status === 'rescheduled' && (
                          <div className="p-3 bg-tangerine/10 border border-tangerine/30 rounded font-mono text-xs text-charcoal">
                            <strong>Instructor Suggested Alternate Time:</strong> {demo.suggestedTime}
                          </div>
                        )}
                        {demo.status === 'rejected' && (
                          <div className="p-3 bg-rose/20 border border-charcoal/20 rounded font-mono text-xs text-charcoal">
                            <strong>Reason:</strong> {demo.rejectionReason || 'Instructor is unavailable at requested time.'}
                          </div>
                        )}
                      </div>

                      {/* Action Area based on Demo Status */}
                      <div className="pt-3 border-t-2 border-charcoal/10">
                        {demo.status === 'accepted' && (
                          <div className="space-y-2">
                            {demo.meetingLink ? (
                              <a
                                href={demo.meetingLink}
                                target="_blank"
                                rel="noreferrer"
                                className="w-full py-2.5 px-3 bg-forest text-acid border-2 border-charcoal font-mono text-xs font-bold uppercase flex items-center justify-center gap-2 shadow-brutal-sm hover:bg-tangerine hover:text-white transition"
                              >
                                <Video className="w-4 h-4" />
                                Join Demo Class (Jitsi Meet)
                              </a>
                            ) : (
                              <div className="font-mono text-xs text-center text-charcoal/70">
                                Video room link will be activated before session.
                              </div>
                            )}
                          </div>
                        )}

                        {demo.status === 'requested' && (
                          <div className="p-2.5 bg-[#FAF7F2] border border-charcoal/20 text-center font-mono text-xs text-charcoal/70">
                            Instructor has been notified. You will receive an alert once accepted.
                          </div>
                        )}

                        {demo.status === 'completed' && (
                          <div className="space-y-3 p-3 bg-[#FAF7F2] border-2 border-charcoal rounded-xl">
                            <span className="font-mono text-[10px] font-bold uppercase tracking-wider text-charcoal/60 block">
                              Post-Demo Experience
                            </span>

                            {demo.learnerFeedback === 'not_interested' ? (
                              <div className="p-2 bg-gallery-canvas border border-charcoal rounded font-mono text-xs text-charcoal flex items-center gap-1.5">
                                <CheckCircle className="w-4 h-4 text-forest" />
                                <span>Closed with zero charges. No payment was made.</span>
                              </div>
                            ) : demo.learnerFeedback === 'enrolled' ? (
                              <div className="space-y-2">
                                <div className="p-2 bg-acid border border-charcoal rounded font-mono text-xs text-charcoal font-bold flex items-center gap-1.5">
                                  <Check className="w-4 h-4 text-forest" />
                                  <span>Demo Completed & Enrolled!</span>
                                </div>
                                {courseId && (
                                  <Link
                                    to={`/courses/${courseId}`}
                                    className="w-full py-2 bg-forest text-acid border-2 border-charcoal font-mono text-xs font-bold uppercase flex items-center justify-center gap-1 shadow-brutal-sm"
                                  >
                                    View Course Details
                                  </Link>
                                )}
                              </div>
                            ) : (
                              <div className="space-y-2">
                                <p className="font-display font-black text-xs text-forest">
                                  How was your demo experience?
                                </p>
                                <div className="grid grid-cols-2 gap-2">
                                  <button
                                    disabled={feedbackSubmittingId === (demo._id || demo.id)}
                                    onClick={() => handleFeedback(demo._id || demo.id || '', 'enrolled', courseId)}
                                    className="py-2 px-2 bg-acid text-charcoal border-2 border-charcoal shadow-brutal-sm font-mono text-[10px] font-bold uppercase hover:bg-forest hover:text-acid transition"
                                  >
                                    ENROL IN COURSE
                                  </button>
                                  <button
                                    disabled={feedbackSubmittingId === (demo._id || demo.id)}
                                    onClick={() => handleFeedback(demo._id || demo.id || '', 'not_interested')}
                                    className="py-2 px-2 bg-gallery-canvas text-charcoal border-2 border-charcoal shadow-brutal-sm font-mono text-[10px] font-bold uppercase hover:bg-rose transition"
                                  >
                                    NOT INTERESTED
                                  </button>
                                </div>
                              </div>
                            )}
                          </div>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}

        {/* Tab 2: Upcoming Live Classes */}
        {activeTab === 'classes' && (
          <div className="space-y-6">
            {upcomingLiveClasses.length === 0 ? (
              <div className="p-12 text-center bg-gallery-canvas border-2 border-charcoal shadow-brutal space-y-2">
                <Video className="w-10 h-10 text-tangerine mx-auto" />
                <h3 className="font-display font-black text-base text-forest">NO UPCOMING LIVE CRITIQUES SCHEDULED</h3>
                <p className="font-mono text-xs text-charcoal/70 uppercase">Explore live studio masterclasses to join real-time critique sessions.</p>
                <Link
                  to="/live"
                  className="inline-block mt-2 px-5 py-2 font-mono text-xs font-bold uppercase bg-acid text-charcoal border border-charcoal shadow-brutal-sm"
                >
                  Browse Live Masterclasses
                </Link>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {upcomingLiveClasses.map((liveClass: LiveClass) => (
                  <div
                    key={liveClass._id}
                    className="p-6 bg-gallery-canvas border-2 border-charcoal shadow-brutal flex flex-col justify-between"
                  >
                    <div>
                      <div className="flex items-center justify-between mb-2">
                        <span className="font-mono text-[10px] uppercase font-bold text-tangerine">
                          LIVE ATELIER // {liveClass.durationMinutes || 60} MIN
                        </span>
                        <span className="px-2 py-0.5 font-mono text-[9px] font-bold uppercase bg-acid border border-charcoal">
                          CONFIRMED
                        </span>
                      </div>
                      <h3 className="font-display font-black text-forest text-lg leading-snug">
                        {liveClass.title}
                      </h3>
                      <p className="font-sans text-xs text-charcoal/70 mt-2 line-clamp-2">
                        {liveClass.description}
                      </p>
                      <div className="mt-4 flex items-center gap-2 font-mono text-xs text-charcoal/80">
                        <Calendar className="w-4 h-4 text-forest" />
                        <span>{new Date(liveClass.scheduledAt).toLocaleString()}</span>
                      </div>
                    </div>

                    <div className="mt-6 pt-4 border-t-2 border-charcoal/15 flex items-center justify-between">
                      <span className="font-mono text-xs font-bold text-forest">
                        HOST // {liveClass.teacher?.name}
                      </span>
                      <button
                        onClick={() => setActiveMeetingClass(liveClass)}
                        className="px-4 py-2 font-mono text-xs font-bold uppercase bg-tangerine text-white border border-charcoal shadow-brutal-sm hover:translate-x-[-1px] hover:translate-y-[-1px] flex items-center gap-1.5"
                      >
                        <Video className="w-3.5 h-3.5" />
                        Enter Jitsi Room
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* Tab 3: Bookings History */}
        {activeTab === 'bookings' && (
          <div className="bg-gallery-canvas border-2 border-charcoal shadow-brutal overflow-hidden">
            <div className="p-4 bg-gallery-mat border-b-2 border-charcoal font-mono text-xs font-bold uppercase text-charcoal">
              ACQUISITIONS & STUDIO BOOKING RECORD
            </div>
            {bookings.length === 0 ? (
              <div className="p-8 text-center font-mono text-xs uppercase text-charcoal/60">
                NO BOOKING TRANSACTIONS FOUND
              </div>
            ) : (
              <div className="divide-y-2 border-charcoal/20">
                {bookings.map((b: any) => (
                  <div key={b._id} className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    <div>
                      <span className="font-mono text-[10px] uppercase font-bold text-tangerine">
                        ID: {b._id.slice(-6).toUpperCase()}
                      </span>
                      <h4 className="font-display font-black text-forest text-sm">
                        {b.course?.title || b.liveClass?.title || 'Studio Session Pass'}
                      </h4>
                      <p className="font-mono text-[10px] text-charcoal/60">
                        {new Date(b.createdAt).toLocaleDateString()} • {b.bookingType?.toUpperCase()}
                      </p>
                    </div>
                    <div className="flex items-center gap-3">
                      <span className="font-mono font-bold text-sm text-forest">₹{b.amount}</span>
                      <span className="px-2 py-0.5 font-mono text-[10px] font-bold uppercase bg-acid border border-charcoal">
                        {b.status}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* Tab 4: Saved Courses */}
        {activeTab === 'saved' && (
          <div className="space-y-6">
            <h3 className="font-display font-black text-xl text-forest">BOOKMARKED ARTWORKS & SAVED RESIDENTS</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {savedCourses.map((course: Course) => (
                <div key={course._id} className="p-4 bg-gallery-canvas border-2 border-charcoal shadow-brutal space-y-2">
                  <h4 className="font-display font-black text-forest text-base">{course.title}</h4>
                  <p className="font-sans text-xs text-charcoal/70 line-clamp-2">{course.description}</p>
                  <Link
                    to={`/courses/${course.slug || course._id}`}
                    className="inline-block mt-2 font-mono text-xs font-bold uppercase text-forest hover:text-tangerine"
                  >
                    View Studio Exhibit →
                  </Link>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Tab 5: Payments */}
        {activeTab === 'payments' && (
          <div className="bg-gallery-canvas border-2 border-charcoal shadow-brutal overflow-hidden">
            <div className="p-4 bg-gallery-mat border-b-2 border-charcoal font-mono text-xs font-bold uppercase text-charcoal">
              OFFICIAL PAYMENT RECEIPTS & RAZORPAY VERIFICATIONS
            </div>
            {payments.length === 0 ? (
              <div className="p-8 text-center font-mono text-xs uppercase text-charcoal/60">
                NO PAYMENT RECEIPTS AVAILABLE
              </div>
            ) : (
              <div className="divide-y-2 border-charcoal/20">
                {payments.map((p: any) => (
                  <div key={p._id} className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4 font-mono text-xs">
                    <div>
                      <p className="font-bold text-forest">ORDER ID: {p.razorpayOrderId || p._id}</p>
                      <p className="text-[10px] text-charcoal/60">{new Date(p.createdAt).toLocaleString()} • RAZORPAY VERIFIED</p>
                    </div>
                    <div className="flex items-center gap-3">
                      <span className="font-black text-base text-forest">₹{p.amount}</span>
                      <span className="px-2 py-0.5 text-[10px] font-bold uppercase bg-acid border border-charcoal">
                        PAID
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </div>

      {/* Jitsi Meeting Modal */}
      {activeMeetingClass && (
        <JitsiMeetingModal
          isOpen={!!activeMeetingClass}
          liveClass={activeMeetingClass}
          onClose={() => setActiveMeetingClass(null)}
        />
      )}
    </div>
  );
};
