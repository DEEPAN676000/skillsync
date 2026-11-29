import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import API from '../services/api.js';
import { Course, Lesson, Quiz, Assignment } from '../types/index.js';
import { useAuth } from '../context/AuthContext.js';
import { QuizModal } from '../components/course/QuizModal.js';
import { AssignmentModal } from '../components/course/AssignmentModal.js';
import {
  Play,
  CheckCircle,
  Circle,
  FileText,
  Download,
  HelpCircle,
  Award,
  Star,
  ChevronLeft,
  ChevronRight,
  Sparkles,
  Palette,
  X,
} from 'lucide-react';

export const CourseLearnPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const { user } = useAuth();

  const [course, setCourse] = useState<Course | null>(null);
  const [lessons, setLessons] = useState<Lesson[]>([]);
  const [quizzes, setQuizzes] = useState<Quiz[]>([]);
  const [assignments, setAssignments] = useState<Assignment[]>([]);
  const [activeLesson, setActiveLesson] = useState<Lesson | null>(null);
  const [completedLessonIds, setCompletedLessonIds] = useState<string[]>([]);
  const [progressPercentage, setProgressPercentage] = useState(0);
  const [loading, setLoading] = useState(true);
  const [completing, setCompleting] = useState(false);

  // Modals
  const [activeQuiz, setActiveQuiz] = useState<Quiz | null>(null);
  const [activeAssignment, setActiveAssignment] = useState<Assignment | null>(null);
  const [showReviewModal, setShowReviewModal] = useState(false);
  const [reviewRating, setReviewRating] = useState(5);
  const [reviewComment, setReviewComment] = useState('');
  const [submittingReview, setSubmittingReview] = useState(false);
  const [reviewSuccess, setReviewSuccess] = useState(false);

  const fetchCourseAndProgress = async () => {
    try {
      const [courseRes, progRes] = await Promise.all([
        API.get(`/courses/${id}`),
        API.get(`/progress/${id}`),
      ]);

      if (courseRes.data.success) {
        setCourse(courseRes.data.course);
        const lList: Lesson[] = courseRes.data.lessons;
        setLessons(lList);
        setQuizzes(courseRes.data.quizzes || []);
        setAssignments(courseRes.data.assignments || []);

        if (lList.length > 0) {
          const lastWatchedId = progRes.data?.progress?.lastWatchedLesson;
          const targetLesson = lList.find((l) => l._id === lastWatchedId) || lList[0];
          setActiveLesson(targetLesson);
        }
      }

      if (progRes.data.success && progRes.data.progress) {
        const cIds = (progRes.data.progress.completedLessons || []).map((item: any) =>
          typeof item === 'string' ? item : item._id
        );
        setCompletedLessonIds(cIds);
        setProgressPercentage(progRes.data.progress.progressPercentage || 0);
      }
    } catch (err) {
      console.error('Failed to load course learning data:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCourseAndProgress();
  }, [id]);

  const handleMarkComplete = async () => {
    if (!activeLesson) return;
    setCompleting(true);
    try {
      const res = await API.post(`/lessons/${activeLesson._id}/complete`);
      if (res.data.success) {
        if (!completedLessonIds.includes(activeLesson._id)) {
          setCompletedLessonIds((prev) => [...prev, activeLesson._id]);
        }
        setProgressPercentage(res.data.progress.progressPercentage);

        // Auto advance to next lesson if available
        const currentIndex = lessons.findIndex((l) => l._id === activeLesson._id);
        if (currentIndex < lessons.length - 1) {
          setActiveLesson(lessons[currentIndex + 1]);
        }
      }
    } catch (err) {
      console.error('Failed to mark lesson complete:', err);
    } finally {
      setCompleting(false);
    }
  };

  const handleReviewSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!reviewComment.trim()) return;
    setSubmittingReview(true);
    try {
      const res = await API.post('/reviews', {
        courseId: id,
        rating: reviewRating,
        comment: reviewComment,
      });
      if (res.data.success) {
        setReviewSuccess(true);
        setTimeout(() => {
          setShowReviewModal(false);
          setReviewSuccess(false);
          setReviewComment('');
        }, 1500);
      }
    } catch (err: any) {
      alert(err.response?.data?.message || 'Failed to submit review');
    } finally {
      setSubmittingReview(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-gallery">
        <div className="w-12 h-12 border-4 border-charcoal border-t-acid rounded-full animate-spin"></div>
        <p className="mt-4 font-mono text-xs uppercase tracking-widest text-charcoal/70">
          Entering Studio Classroom...
        </p>
      </div>
    );
  }

  if (!course) {
    return (
      <div className="min-h-[60vh] flex flex-col items-center justify-center p-8 bg-gallery text-center">
        <p className="font-mono text-sm text-charcoal/70">Exhibition not found or pass unauthorized.</p>
        <Link
          to="/explore"
          className="mt-4 inline-block px-4 py-2 rounded-xl bg-forest text-acid font-mono text-xs font-bold border-2 border-charcoal shadow-brutal-sm"
        >
          Return to Gallery Wall
        </Link>
      </div>
    );
  }

  const isCurrentLessonComplete = activeLesson
    ? completedLessonIds.includes(activeLesson._id)
    : false;

  return (
    <div className="min-h-screen bg-gallery text-charcoal flex flex-col">
      {/* Top Header */}
      <header className="h-16 px-4 sm:px-6 bg-gallery-canvas border-b-2 border-charcoal flex items-center justify-between shrink-0 relative z-20">
        <div className="flex items-center gap-3">
          <Link
            to={`/courses/${course.slug || course._id}`}
            className="p-2 rounded-xl bg-white border-2 border-charcoal text-charcoal hover:bg-acid shadow-brutal-sm transition"
            title="Back to Exhibition Details"
          >
            <ChevronLeft className="w-4 h-4 stroke-[3]" />
          </Link>
          <div className="min-w-0">
            <h2 className="font-display font-bold text-sm text-charcoal truncate max-w-md">{course.title}</h2>
            <div className="flex items-center gap-2 font-mono text-[11px] text-charcoal/70">
              <span>{completedLessonIds.length} of {lessons.length} lessons mastered</span>
              <span>•</span>
              <span className="text-forest font-bold">{progressPercentage}% Complete</span>
            </div>
          </div>
        </div>

        {/* Progress Bar & Actions */}
        <div className="flex items-center gap-4">
          <div className="hidden md:block w-36 h-3 rounded-full bg-gallery-mat border border-charcoal overflow-hidden shadow-inner">
            <div
              className="h-full bg-acid border-r border-charcoal transition-all duration-500"
              style={{ width: `${progressPercentage}%` }}
            />
          </div>

          <button
            onClick={() => setShowReviewModal(true)}
            className="px-3.5 py-1.5 rounded-xl bg-white hover:bg-gallery-mat text-charcoal border-2 border-charcoal font-mono text-xs font-bold shadow-brutal-sm transition flex items-center gap-1.5"
          >
            <Star className="w-3.5 h-3.5 fill-tangerine text-tangerine" />
            <span>Critique Exhibition</span>
          </button>
        </div>
      </header>

      {/* Main Learning Classroom Layout */}
      <div className="flex-1 flex flex-col lg:flex-row overflow-hidden">
        {/* Left Column: Video & Lesson Materials */}
        <div className="flex-1 flex flex-col overflow-y-auto bg-gallery p-4 sm:p-8">
          {/* Video Player */}
          <div className="aspect-video w-full bg-charcoal rounded-2xl overflow-hidden shadow-brutal-lg relative border-2 border-charcoal">
            {activeLesson?.videoUrl ? (
              <video
                key={activeLesson._id}
                src={activeLesson.videoUrl}
                controls
                autoPlay
                className="w-full h-full object-contain"
              >
                Your browser does not support HTML5 video.
              </video>
            ) : (
              <div className="w-full h-full flex flex-col items-center justify-center p-6 text-center space-y-3 bg-charcoal text-gallery-canvas">
                <FileText className="w-12 h-12 text-acid" />
                <h4 className="font-display font-bold text-base text-white">Studio Sketchbook & Text Module</h4>
                <p className="font-mono text-xs text-gallery-mat/70 max-w-sm">
                  This masterclass unit focuses on reference notes, high-res plates, and studio downloads.
                </p>
              </div>
            )}
          </div>

          {/* Lesson Title & Mark Complete CTA */}
          <div className="mt-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b-2 border-charcoal/10">
            <div>
              <div className="inline-block px-2.5 py-0.5 rounded bg-acid border border-charcoal font-mono text-[10px] font-bold uppercase mb-1">
                CURRENT MODULE
              </div>
              <h1 className="text-xl sm:text-2xl font-display font-extrabold text-charcoal">{activeLesson?.title}</h1>
              <p className="font-mono text-xs text-charcoal/60 mt-1">
                Duration: {activeLesson?.durationMinutes} minutes • Master: {course.teacher?.name}
              </p>
            </div>

            <button
              onClick={handleMarkComplete}
              disabled={completing}
              className={`px-6 py-3 rounded-xl font-mono font-bold text-xs flex items-center gap-2 border-2 border-charcoal shadow-brutal transition-transform hover:-translate-y-0.5 active:translate-y-0 ${isCurrentLessonComplete
                ? 'bg-acid text-charcoal hover:bg-acid/90'
                : 'bg-forest text-acid hover:bg-forest/90'
                }`}
            >
              <CheckCircle className="w-4 h-4 stroke-[2.5]" />
              {completing
                ? 'RECORDING...'
                : isCurrentLessonComplete
                  ? 'MASTERED ✓ (CLICK TO RE-RECORD)'
                  : 'MARK LESSON AS MASTERED'}
            </button>
          </div>

          {/* Lesson Content / Notes */}
          <div className="py-6 space-y-6">
            <div>
              <h3 className="font-mono text-xs font-bold uppercase tracking-wider text-forest mb-2">
                STUDIO NOTES & PEDAGOGICAL BREAKDOWN
              </h3>
              <p className="font-sans text-xs sm:text-sm text-charcoal/80 leading-relaxed whitespace-pre-line bg-gallery-canvas p-5 rounded-2xl border-2 border-charcoal shadow-brutal-sm">
                {activeLesson?.content || activeLesson?.description || 'No additional studio notes provided for this lesson.'}
              </p>
            </div>

            {/* Downloadable Materials */}
            {activeLesson?.materials && activeLesson.materials.length > 0 && (
              <div>
                <h3 className="font-mono text-xs font-bold uppercase tracking-wider text-forest mb-2">
                  STUDIO ATTACHMENTS & ASSETS
                </h3>
                <div className="space-y-2.5">
                  {activeLesson.materials.map((mat, i) => (
                    <a
                      key={i}
                      href={mat.fileUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="p-3.5 rounded-xl bg-gallery-canvas border-2 border-charcoal flex items-center justify-between hover:bg-white shadow-brutal-sm transition"
                    >
                      <div className="flex items-center gap-3">
                        <div className="p-2 bg-acid rounded-lg border border-charcoal">
                          <FileText className="w-4 h-4 text-charcoal" />
                        </div>
                        <div>
                          <p className="font-display font-bold text-xs text-charcoal">{mat.title}</p>
                          <span className="font-mono text-[10px] text-charcoal/60 uppercase font-semibold">
                            {mat.fileType} • {mat.fileSize || '1 MB'}
                          </span>
                        </div>
                      </div>
                      <Download className="w-4 h-4 text-forest" />
                    </a>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Right Sidebar: Curriculum, Quizzes & Tasks */}
        <div className="w-full lg:w-96 bg-gallery-canvas border-l-2 border-charcoal flex flex-col shrink-0 overflow-y-auto">
          <div className="p-4 border-b-2 border-charcoal bg-gallery-mat font-mono font-bold text-xs uppercase tracking-wider text-charcoal flex items-center justify-between">
            <span>EXHIBITION SYLLABUS</span>
            <span className="text-[10px] text-charcoal/60">{lessons.length} LESSONS</span>
          </div>

          {/* Lessons List */}
          <div className="divide-y-2 divide-charcoal/10">
            {lessons.map((lesson, idx) => {
              const isSelected = activeLesson?._id === lesson._id;
              const isCompleted = completedLessonIds.includes(lesson._id);

              return (
                <button
                  key={lesson._id}
                  onClick={() => setActiveLesson(lesson)}
                  className={`w-full text-left p-4 transition-all flex items-start gap-3 ${isSelected
                    ? 'bg-acid/30 border-l-4 border-charcoal font-bold'
                    : 'hover:bg-gallery-mat/50'
                    }`}
                >
                  <div className="mt-0.5">
                    {isCompleted ? (
                      <CheckCircle className="w-4 h-4 text-forest" />
                    ) : (
                      <Circle className="w-4 h-4 text-charcoal/40" />
                    )}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className={`font-display text-xs ${isSelected ? 'font-bold text-charcoal' : 'text-charcoal/80'}`}>
                      {idx + 1}. {lesson.title}
                    </p>
                    <span className="font-mono text-[10px] text-charcoal/50 block mt-0.5">
                      {lesson.durationMinutes} min
                    </span>
                  </div>
                </button>
              );
            })}
          </div>

          {/* Quizzes & Assignments Section */}
          <div className="p-4 border-t-2 border-charcoal space-y-4 bg-gallery-mat/30">
            {quizzes.length > 0 && (
              <div>
                <h4 className="font-mono text-[10px] font-bold text-forest uppercase tracking-wider mb-2">
                  CURATOR CRITIQUE QUIZZES
                </h4>
                <div className="space-y-2">
                  {quizzes.map((quiz) => (
                    <button
                      key={quiz._id}
                      onClick={() => setActiveQuiz(quiz)}
                      className="w-full text-left p-3 rounded-xl bg-white border-2 border-charcoal hover:bg-acid shadow-brutal-sm transition flex items-center justify-between"
                    >
                      <div className="flex items-center gap-2">
                        <HelpCircle className="w-4 h-4 text-forest" />
                        <span className="font-display font-bold text-xs text-charcoal">{quiz.title}</span>
                      </div>
                      <span className="font-mono text-[10px] text-charcoal font-black uppercase">Start</span>
                    </button>
                  ))}
                </div>
              </div>
            )}

            {assignments.length > 0 && (
              <div>
                <h4 className="font-mono text-[10px] font-bold text-tangerine uppercase tracking-wider mb-2">
                  STUDIO ARTWORK ASSIGNMENTS
                </h4>
                <div className="space-y-2">
                  {assignments.map((assignment) => (
                    <button
                      key={assignment._id}
                      onClick={() => setActiveAssignment(assignment)}
                      className="w-full text-left p-3 rounded-xl bg-white border-2 border-charcoal hover:bg-tangerine/20 shadow-brutal-sm transition flex items-center justify-between"
                    >
                      <div className="flex items-center gap-2">
                        <Award className="w-4 h-4 text-tangerine" />
                        <span className="font-display font-bold text-xs text-charcoal">{assignment.title}</span>
                      </div>
                      <span className="font-mono text-[10px] text-charcoal font-black uppercase">Submit</span>
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Quiz Modal */}
      {activeQuiz && (
        <QuizModal
          isOpen={Boolean(activeQuiz)}
          onClose={() => setActiveQuiz(null)}
          quiz={activeQuiz}
          onSuccess={() => fetchCourseAndProgress()}
        />
      )}

      {/* Assignment Modal */}
      {activeAssignment && (
        <AssignmentModal
          isOpen={Boolean(activeAssignment)}
          onClose={() => setActiveAssignment(null)}
          assignment={activeAssignment}
          onSuccess={() => fetchCourseAndProgress()}
        />
      )}

      {/* Review Modal */}
      {showReviewModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-charcoal/80 backdrop-blur-sm p-4">
          <div className="relative w-full max-w-md bg-gallery-canvas border-2 border-charcoal p-6 sm:p-8 rounded-2xl shadow-brutal-xl text-charcoal">
            <h3 className="font-display font-bold text-xl mb-1">Critique this Exhibition</h3>
            <p className="font-mono text-xs text-charcoal/70 mb-4">
              Your critique dossier guides future apprentices through this curriculum.
            </p>

            {reviewSuccess ? (
              <div className="py-6 text-center text-forest font-mono font-bold text-sm bg-acid/40 rounded-xl border border-charcoal">
                Thank you! Your critique has been mounted.
              </div>
            ) : (
              <form onSubmit={handleReviewSubmit} className="space-y-4">
                <div>
                  <label className="block font-mono text-xs font-bold text-charcoal uppercase mb-2">
                    Score (1 to 5 Stars)
                  </label>
                  <div className="flex gap-2">
                    {[1, 2, 3, 4, 5].map((star) => (
                      <button
                        key={star}
                        type="button"
                        onClick={() => setReviewRating(star)}
                        className="p-1 hover:scale-110 transition"
                      >
                        <Star
                          className={`w-7 h-7 ${star <= reviewRating ? 'fill-tangerine text-tangerine' : 'text-charcoal/30'
                            }`}
                        />
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <label className="block font-mono text-xs font-bold text-charcoal uppercase mb-1.5">
                    Written Critique
                  </label>
                  <textarea
                    required
                    rows={4}
                    value={reviewComment}
                    onChange={(e) => setReviewComment(e.target.value)}
                    placeholder="Reflect on the resident master's technique, pacing, and assignments..."
                    className="w-full font-mono text-xs rounded-xl bg-white border-2 border-charcoal p-3 text-charcoal outline-none shadow-brutal-sm"
                  />
                </div>

                <div className="flex items-center justify-end gap-3 pt-2">
                  <button
                    type="button"
                    onClick={() => setShowReviewModal(false)}
                    className="px-4 py-2 font-mono text-xs font-bold text-charcoal hover:bg-gallery-mat rounded-xl border border-charcoal"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={submittingReview}
                    className="px-5 py-2.5 rounded-xl bg-forest text-xs font-mono font-bold text-acid border-2 border-charcoal shadow-brutal hover:-translate-y-0.5 active:translate-y-0 transition"
                  >
                    {submittingReview ? 'POSTING...' : 'MOUNT CRITIQUE'}
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
