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
      <div className="min-h-screen flex flex-col items-center justify-center bg-[#FFFFFF]">
        <div className="w-10 h-10 border-2 border-[#111111] border-t-[#8655FF] animate-spin"></div>
        <p className="mt-4 font-mono text-xs uppercase tracking-widest text-[#888888]">
          ENTERING CLASSROOM...
        </p>
      </div>
    );
  }

  if (!course) {
    return (
      <div className="min-h-[60vh] flex flex-col items-center justify-center p-8 bg-[#FFFFFF] text-center">
        <p className="font-mono text-sm text-[#888888]">Course not found or access unavailable.</p>
        <Link
          to="/explore"
          className="mt-4 inline-block px-4 py-2 rounded-none bg-[#111111] text-[#FFFFFF] font-mono text-xs font-bold uppercase border border-[#111111] hover:bg-[#8655FF]"
        >
          Return to Courses
        </Link>
      </div>
    );
  }

  const isCurrentLessonComplete = activeLesson
    ? completedLessonIds.includes(activeLesson._id)
    : false;

  return (
    <div className="min-h-screen bg-[#FFFFFF] text-[#111111] flex flex-col">
      {/* Top Header */}
      <header className="h-16 px-4 sm:px-6 bg-[#FFFFFF] border-b border-[#111111] flex items-center justify-between shrink-0 relative z-20">
        <div className="flex items-center gap-3">
          <Link
            to={`/courses/${course.slug || course._id}`}
            className="p-2 rounded-none bg-[#F7F7F7] border border-[#111111] text-[#111111] hover:bg-[#D7FF38] transition"
            title="Back to Course Details"
          >
            <ChevronLeft className="w-4 h-4 stroke-[3]" />
          </Link>
          <div className="min-w-0">
            <h2 className="font-anton uppercase tracking-wide text-xl text-[#111111] truncate max-w-md">{course.title}</h2>
            <div className="flex items-center gap-2 font-mono text-[11px] uppercase text-[#666666]">
              <span>{completedLessonIds.length} OF {lessons.length} LESSONS COMPLETED</span>
              <span>•</span>
              <span className="text-[#8655FF] font-bold">{progressPercentage}% COMPLETE</span>
            </div>
          </div>
        </div>

        {/* Progress Bar & Actions */}
        <div className="flex items-center gap-4">
          <div className="hidden md:block w-36 h-3 rounded-none bg-[#F7F7F7] border border-[#111111] overflow-hidden">
            <div
              className="h-full bg-[#8655FF] transition-all duration-500"
              style={{ width: `${progressPercentage}%` }}
            />
          </div>

          <button
            onClick={() => setShowReviewModal(true)}
            className="px-3.5 py-1.5 rounded-none bg-[#FFFFFF] hover:bg-[#D7FF38] text-[#111111] border border-[#111111] font-mono text-xs font-bold uppercase transition flex items-center gap-1.5"
          >
            <Star className="w-3.5 h-3.5 fill-[#8655FF] text-[#8655FF]" />
            <span>Review Course</span>
          </button>
        </div>
      </header>

      {/* Main Learning Classroom Layout */}
      <div className="flex-1 flex flex-col lg:flex-row overflow-hidden">
        {/* Left Column: Video & Lesson Materials */}
        <div className="flex-1 flex flex-col overflow-y-auto bg-[#FFFFFF] p-4 sm:p-8">
          {/* Video Player */}
          <div className="aspect-video w-full bg-[#111111] rounded-none overflow-hidden relative border border-[#111111]">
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
              <div className="w-full h-full flex flex-col items-center justify-center p-6 text-center space-y-3 bg-[#111111] text-[#FFFFFF]">
                <FileText className="w-12 h-12 text-[#D7FF38]" />
                <h4 className="font-anton uppercase text-xl text-[#FFFFFF]">TEXT LESSON &amp; NOTES</h4>
                <p className="font-mono text-xs text-[#888888] max-w-sm">
                  This lesson focuses on reference notes, guides, and practice materials.
                </p>
              </div>
            )}
          </div>

          {/* Lesson Title & Mark Complete CTA */}
          <div className="mt-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-[#E5E5E5]">
            <div>
              <div className="inline-block px-2.5 py-0.5 rounded-none bg-[#D7FF38] border border-[#111111] font-mono text-[11px] font-bold uppercase mb-1.5">
                CURRENT LESSON
              </div>
              <h1 className="text-3xl sm:text-4xl font-anton uppercase text-[#111111]">{activeLesson?.title}</h1>
              <p className="font-mono text-xs uppercase text-[#666666] mt-1">
                DURATION: {activeLesson?.durationMinutes} MIN • INSTRUCTOR: {course.teacher?.name}
              </p>
            </div>

            <button
              onClick={handleMarkComplete}
              disabled={completing}
              className={`px-6 py-3.5 min-h-[46px] rounded-none font-mono font-bold text-xs sm:text-sm uppercase flex items-center gap-2 border border-[#111111] transition ${isCurrentLessonComplete
                ? 'bg-[#D7FF38] text-[#111111]'
                : 'bg-[#111111] text-[#FFFFFF] hover:bg-[#8655FF]'
                }`}
            >
              <CheckCircle className="w-4 h-4 stroke-[2.5]" />
              {completing
                ? 'UPDATING...'
                : isCurrentLessonComplete
                  ? 'COMPLETED ✓'
                  : 'MARK AS COMPLETED'}
            </button>
          </div>

          {/* Lesson Content / Notes */}
          <div className="py-6 space-y-6">
            <div>
              <h3 className="font-mono text-xs font-bold uppercase tracking-widest text-[#8655FF] mb-2.5">
                LESSON NOTES &amp; INSTRUCTIONS
              </h3>
              <p className="font-sans text-sm sm:text-base text-[#111111] leading-relaxed whitespace-pre-line bg-[#F7F7F7] p-5 sm:p-6 rounded-none border border-[#111111]">
                {activeLesson?.content || activeLesson?.description || 'No additional notes provided for this lesson.'}
              </p>
            </div>

            {/* Downloadable Materials */}
            {activeLesson?.materials && activeLesson.materials.length > 0 && (
              <div>
                <h3 className="font-mono text-xs font-bold uppercase tracking-widest text-[#8655FF] mb-2">
                  ATTACHMENTS &amp; ASSETS
                </h3>
                <div className="space-y-2.5">
                  {activeLesson.materials.map((mat, i) => (
                    <a
                      key={i}
                      href={mat.fileUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="p-3.5 rounded-none bg-[#F7F7F7] border border-[#111111] flex items-center justify-between hover:bg-[#D7FF38] transition"
                    >
                      <div className="flex items-center gap-3">
                        <div className="p-2 bg-[#D7FF38] rounded-none border border-[#111111]">
                          <FileText className="w-4 h-4 text-[#111111]" />
                        </div>
                        <div>
                          <p className="font-sans font-bold text-xs text-[#111111]">{mat.title}</p>
                          <span className="font-mono text-[10px] text-[#888888] uppercase font-semibold">
                            {mat.fileType} • {mat.fileSize || '1 MB'}
                          </span>
                        </div>
                      </div>
                      <Download className="w-4 h-4 text-[#111111]" />
                    </a>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Right Sidebar: Curriculum, Quizzes & Tasks */}
        <div className="w-full lg:w-96 bg-[#F7F7F7] border-l border-[#111111] flex flex-col shrink-0 overflow-y-auto">
          <div className="p-4 border-b border-[#111111] bg-[#FFFFFF] font-mono font-bold text-xs uppercase tracking-widest text-[#111111] flex items-center justify-between">
            <span>COURSE SYLLABUS</span>
            <span className="text-[10px] text-[#888888]">{lessons.length} LESSONS</span>
          </div>

          {/* Lessons List */}
          <div className="divide-y divide-[#E5E5E5]">
            {lessons.map((lesson, idx) => {
              const isSelected = activeLesson?._id === lesson._id;
              const isCompleted = completedLessonIds.includes(lesson._id);

              return (
                <button
                  key={lesson._id}
                  onClick={() => setActiveLesson(lesson)}
                  className={`w-full text-left p-4 transition-all flex items-start gap-3 ${isSelected
                    ? 'bg-[#D7FF38] border-l-4 border-[#111111] font-bold'
                    : 'hover:bg-[#FFFFFF]'
                    }`}
                >
                  <div className="mt-0.5">
                    {isCompleted ? (
                      <CheckCircle className="w-4 h-4 text-[#8655FF]" />
                    ) : (
                      <Circle className="w-4 h-4 text-[#888888]" />
                    )}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className={`font-sans text-xs ${isSelected ? 'font-bold text-[#111111]' : 'text-[#111111]'}`}>
                      {idx + 1}. {lesson.title}
                    </p>
                    <span className="font-mono text-[10px] text-[#888888] block mt-0.5">
                      {lesson.durationMinutes} min
                    </span>
                  </div>
                </button>
              );
            })}
          </div>

          {/* Quizzes & Assignments Section */}
          <div className="p-4 border-t border-[#111111] space-y-4 bg-[#FFFFFF]">
            {quizzes.length > 0 && (
              <div>
                <h4 className="font-mono text-[10px] font-bold text-[#8655FF] uppercase tracking-widest mb-2">
                  QUIZZES
                </h4>
                <div className="space-y-2">
                  {quizzes.map((quiz) => (
                    <button
                      key={quiz._id}
                      onClick={() => setActiveQuiz(quiz)}
                      className="w-full text-left p-3 rounded-none bg-[#F7F7F7] border border-[#111111] hover:bg-[#D7FF38] transition flex items-center justify-between"
                    >
                      <div className="flex items-center gap-2">
                        <HelpCircle className="w-4 h-4 text-[#8655FF]" />
                        <span className="font-sans font-bold text-xs text-[#111111]">{quiz.title}</span>
                      </div>
                      <span className="font-mono text-[10px] text-[#111111] font-bold uppercase">Start</span>
                    </button>
                  ))}
                </div>
              </div>
            )}

            {assignments.length > 0 && (
              <div>
                <h4 className="font-mono text-[10px] font-bold text-[#8655FF] uppercase tracking-widest mb-2">
                  ASSIGNMENTS
                </h4>
                <div className="space-y-2">
                  {assignments.map((assignment) => (
                    <button
                      key={assignment._id}
                      onClick={() => setActiveAssignment(assignment)}
                      className="w-full text-left p-3 rounded-none bg-[#F7F7F7] border border-[#111111] hover:bg-[#D7FF38] transition flex items-center justify-between"
                    >
                      <div className="flex items-center gap-2">
                        <Award className="w-4 h-4 text-[#8655FF]" />
                        <span className="font-sans font-bold text-xs text-[#111111]">{assignment.title}</span>
                      </div>
                      <span className="font-mono text-[10px] text-[#111111] font-bold uppercase">Submit</span>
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
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#111111]/80 p-4">
          <div className="relative w-full max-w-md bg-[#FFFFFF] border border-[#111111] p-6 sm:p-8 rounded-none text-[#111111]">
            <h3 className="font-anton uppercase text-2xl mb-1">REVIEW THIS COURSE</h3>
            <p className="font-mono text-xs text-[#888888] mb-4">
              Your feedback helps future learners choosing this curriculum.
            </p>

            {reviewSuccess ? (
              <div className="py-6 text-center text-[#111111] font-mono font-bold text-sm bg-[#D7FF38] rounded-none border border-[#111111]">
                Thank you! Your review has been posted.
              </div>
            ) : (
              <form onSubmit={handleReviewSubmit} className="space-y-4">
                <div>
                  <label className="block font-mono text-xs font-bold text-[#111111] uppercase mb-2">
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
                          className={`w-7 h-7 ${star <= reviewRating ? 'fill-[#8655FF] text-[#8655FF]' : 'text-[#E5E5E5]'}`}
                        />
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <label className="block font-mono text-xs font-bold text-[#111111] uppercase mb-1.5">
                    Written Feedback
                  </label>
                  <textarea
                    required
                    rows={4}
                    value={reviewComment}
                    onChange={(e) => setReviewComment(e.target.value)}
                    placeholder="Reflect on the teacher's technique, pacing, and assignments..."
                    className="w-full font-mono text-xs rounded-none bg-[#F7F7F7] border border-[#111111] p-3 text-[#111111] outline-none"
                  />
                </div>

                <div className="flex items-center justify-end gap-3 pt-2">
                  <button
                    type="button"
                    onClick={() => setShowReviewModal(false)}
                    className="px-4 py-2 font-mono text-xs font-bold uppercase text-[#111111] hover:bg-[#F7F7F7] rounded-none border border-[#111111]"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={submittingReview}
                    className="px-5 py-2.5 rounded-none bg-[#111111] text-xs font-mono font-bold uppercase text-[#FFFFFF] hover:bg-[#8655FF] border border-[#111111] transition"
                  >
                    {submittingReview ? 'POSTING...' : 'SUBMIT REVIEW'}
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
