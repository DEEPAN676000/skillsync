import React, { useEffect, useState } from 'react';
import { CheckCircle2, Clock, Award, AlertTriangle, Plus, Trash2, BookOpen } from 'lucide-react';
import { Modal } from '../common/Modal.js';
import { Button } from '../common/Button.js';
import { StatusPill } from '../common/StatusPill.js';
import {
  PostClassQuiz,
  PostClassQuizAttempt,
  PostClassQuizQuestion,
} from '../../types/index.js';
import { storageService } from '../../services/storageService.js';
import { useToast } from '../../context/ToastContext.js';

interface LearnerQuizRunnerModalProps {
  quiz: Omit<PostClassQuiz, 'attempts'>;
  attempt: PostClassQuizAttempt;
  learnerId: string;
  isOpen: boolean;
  onClose: () => void;
  onUpdated: () => void;
}

export const LearnerQuizRunnerModal: React.FC<LearnerQuizRunnerModalProps> = ({
  quiz,
  attempt,
  learnerId,
  isOpen,
  onClose,
  onUpdated,
}) => {
  const { showToast } = useToast();
  const [mcqAnswers, setMcqAnswers] = useState<Record<string, number>>(attempt.mcqAnswers || {});
  const [subjectiveAnswers, setSubjectiveAnswers] = useState<Record<string, string>>(
    attempt.subjectiveAnswers || {}
  );
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    setMcqAnswers(attempt.mcqAnswers || {});
    setSubjectiveAnswers(attempt.subjectiveAnswers || {});
  }, [quiz.id, attempt]);

  const isCompletedView =
    (attempt.status === 'Submitted' || attempt.status === 'Evaluated') && !quiz.allowRetake;

  const handleSaveDraft = () => {
    try {
      storageService.savePostClassQuizDraft(quiz.id, learnerId, mcqAnswers, subjectiveAnswers);
      showToast('Progress saved as In Progress.', 'success');
      onUpdated();
    } catch (err: any) {
      showToast(err?.message || 'Could not save draft.', 'error');
    }
  };

  const handleSubmit = () => {
    const mcqQs = quiz.questions.filter((q) => q.type === 'mcq');
    const missingMcq = mcqQs.some((q) => mcqAnswers[q.id] === undefined);
    if (missingMcq) {
      showToast('Answer all multiple-choice questions before submitting.', 'error');
      return;
    }
    try {
      setSubmitting(true);
      const res = storageService.submitPostClassQuizAttempt(
        quiz.id,
        learnerId,
        mcqAnswers,
        subjectiveAnswers
      );
      showToast(
        res.status === 'Evaluated'
          ? `Quiz graded automatically: ${res.totalScore}/${res.maxScore} (${res.percentage}%)`
          : `Submitted! Objective score ${res.objectiveScore}/${res.objectiveTotal}; subjective awaiting teacher review.`
      , 'success');
      onUpdated();
    } catch (err: any) {
      showToast(err?.message || 'Submission failed.', 'error');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} title={quiz.title} maxWidth="2xl">
      <div className="space-y-4 max-h-[75vh] overflow-y-auto pr-1">
        {/* Top Meta Strip */}
        <div className="p-3 bg-[#F7F7F7] border border-[#111111] flex flex-wrap items-center justify-between gap-2">
          <div>
            <p className="font-mono text-[10px] uppercase text-[#666666]">
              Linked Class: {quiz.classTopic} ({quiz.classDate}) • Teacher: {quiz.teacherName}
            </p>
            <p className="font-mono text-xs font-bold text-[#111111] mt-0.5 flex items-center gap-2">
              <Clock className="w-3.5 h-3.5 text-[#8655FF]" /> {quiz.durationMinutes} mins • Due {quiz.deadline}
            </p>
          </div>
          <StatusPill status={attempt.status} />
        </div>

        {/* Private Evaluation Banner (Visible when Submitted or Evaluated) */}
        {(attempt.status === 'Submitted' || attempt.status === 'Evaluated') && (
          <div className="p-4 border border-[#111111] bg-white space-y-2.5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <span className="font-mono text-[10px] uppercase text-[#666666]">
                  YOUR PRIVATE SCORE REPORT
                </span>
                <p className="font-anton text-3xl text-[#8655FF]">
                  {attempt.totalScore} / {attempt.maxScore} ({attempt.percentage}%)
                </p>
              </div>
              <div className="text-right font-mono text-xs">
                <p>MCQ Auto Score: <strong>{attempt.objectiveScore}/{attempt.objectiveTotal}</strong></p>
                {attempt.subjectiveTotal > 0 && (
                  <p>
                    Subjective Marks:{' '}
                    <strong>
                      {attempt.status === 'Evaluated'
                        ? `${attempt.subjectiveScore}/${attempt.subjectiveTotal}`
                        : `Pending Review (${attempt.subjectiveTotal} pts)`}
                    </strong>
                  </p>
                )}
              </div>
            </div>

            {attempt.topicsUnderstood.length > 0 && (
              <div className="flex flex-wrap gap-1.5 items-center">
                <span className="font-mono text-[10px] uppercase font-bold text-emerald-700">
                  Understood:
                </span>
                {attempt.topicsUnderstood.map((t) => (
                  <span key={t} className="px-2 py-0.5 bg-emerald-50 border border-emerald-300 font-mono text-[10px] text-emerald-800">
                    {t}
                  </span>
                ))}
              </div>
            )}

            {attempt.topicsNeedingRevision.length > 0 && (
              <div className="flex flex-wrap gap-1.5 items-center">
                <span className="font-mono text-[10px] uppercase font-bold text-red-700">
                  Needs Revision:
                </span>
                {attempt.topicsNeedingRevision.map((t) => (
                  <span key={t} className="px-2 py-0.5 bg-red-50 border border-red-300 font-mono text-[10px] text-red-800">
                    {t}
                  </span>
                ))}
              </div>
            )}

            {attempt.teacherEvaluationNote && (
              <p className="font-sans text-xs bg-[#D7FF38]/30 border border-[#111111] p-2.5 text-[#111111]">
                <strong>Teacher Evaluation Note:</strong> {attempt.teacherEvaluationNote}
              </p>
            )}
          </div>
        )}

        {/* Questions List */}
        <div className="space-y-4">
          {quiz.questions.map((q, idx) => {
            const chosen = mcqAnswers[q.id];
            const isCorrect = q.type === 'mcq' && chosen === q.correctAnswerIndex;
            return (
              <div key={q.id} className="border border-[#111111] bg-white p-4 space-y-2.5">
                <div className="flex items-start justify-between gap-2">
                  <p className="font-sans text-sm font-semibold text-[#111111]">
                    {idx + 1}. {q.question}
                  </p>
                  <span className="shrink-0 font-mono text-[10px] uppercase px-2 py-0.5 bg-[#F7F7F7] border border-[#E5E5E5]">
                    {q.topicTag} • {q.marks} pts
                  </span>
                </div>

                {q.type === 'mcq' && q.options ? (
                  <div className="space-y-1.5">
                    {q.options.map((opt, optIdx) => {
                      const selected = chosen === optIdx;
                      const showResult = attempt.status === 'Submitted' || attempt.status === 'Evaluated';
                      const isRightOpt = q.correctAnswerIndex === optIdx;
                      return (
                        <button
                          key={optIdx}
                          type="button"
                          disabled={isCompletedView}
                          onClick={() => setMcqAnswers((prev) => ({ ...prev, [q.id]: optIdx }))}
                          className={`w-full text-left px-3 py-2 border font-sans text-xs flex items-center justify-between gap-2 transition-colors ${
                            showResult && isRightOpt
                              ? 'border-emerald-600 bg-emerald-50 text-emerald-900 font-semibold'
                              : showResult && selected && !isRightOpt
                              ? 'border-red-500 bg-red-50 text-red-900'
                              : selected
                              ? 'border-[#111111] bg-[#D7FF38] text-[#111111] font-semibold'
                              : 'border-[#E5E5E5] bg-white hover:border-[#111111]'
                          }`}
                        >
                          <span>{opt}</span>
                          {showResult && isRightOpt && <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />}
                        </button>
                      );
                    })}

                    {(attempt.status === 'Submitted' || attempt.status === 'Evaluated') && q.explanation && (
                      <p className={`text-xs font-sans p-2 border ${isCorrect ? 'border-emerald-200 bg-emerald-50/50 text-emerald-800' : 'border-amber-200 bg-amber-50 text-amber-900'}`}>
                        <strong>Explanation:</strong> {q.explanation}
                      </p>
                    )}
                  </div>
                ) : (
                  <div className="space-y-2">
                    <textarea
                      rows={3}
                      disabled={isCompletedView}
                      value={subjectiveAnswers[q.id] || ''}
                      onChange={(e) => setSubjectiveAnswers((prev) => ({ ...prev, [q.id]: e.target.value }))}
                      placeholder="Write your short practical explanation or reflection..."
                      className="w-full p-2.5 border border-[#111111] bg-white font-sans text-xs focus:outline-none disabled:bg-[#F7F7F7]"
                    />
                    {attempt.status === 'Evaluated' && attempt.subjectiveFeedback?.[q.id] && (
                      <p className="text-xs font-sans p-2 border border-[#8655FF] bg-[#F7F7F7] text-[#111111]">
                        <strong>Teacher Score ({attempt.subjectiveScores?.[q.id] ?? 0}/{q.marks}):</strong>{' '}
                        {attempt.subjectiveFeedback[q.id]}
                      </p>
                    )}
                  </div>
                )}
              </div>
            );
          })}
        </div>

        {/* Actions */}
        <div className="flex flex-wrap items-center justify-end gap-2 pt-3 border-t border-[#E5E5E5]">
          <Button variant="ghost" onClick={onClose}>CLOSE</Button>
          {!isCompletedView && (
            <>
              <Button variant="secondary" onClick={handleSaveDraft}>
                SAVE DRAFT (IN PROGRESS)
              </Button>
              <Button variant="learner" onClick={handleSubmit} loading={submitting} icon={<Award className="w-4 h-4" />}>
                {quiz.allowRetake && (attempt.status === 'Submitted' || attempt.status === 'Evaluated')
                  ? 'RETAKE & RESUBMIT'
                  : 'SUBMIT QUIZ'}
              </Button>
            </>
          )}
        </div>
      </div>
    </Modal>
  );
};

interface PostClassQuizBuilderModalProps {
  teacherId: string;
  target: {
    type: 'individual' | 'group';
    id: string;
    title: string;
    skill: string;
    date: string;
  };
  isOpen: boolean;
  onClose: () => void;
  onCreated: () => void;
}

export const PostClassQuizBuilderModal: React.FC<PostClassQuizBuilderModalProps> = ({
  teacherId,
  target,
  isOpen,
  onClose,
  onCreated,
}) => {
  const { showToast } = useToast();
  const [title, setTitle] = useState(`Post-Class Quiz: ${target.title}`);
  const [topicsRaw, setTopicsRaw] = useState(target.skill);
  const [durationMinutes, setDurationMinutes] = useState(10);
  const [deadline, setDeadline] = useState(() => {
    const d = new Date();
    d.setDate(d.getDate() + 5);
    return d.toISOString().split('T')[0];
  });
  const [allowRetake, setAllowRetake] = useState(false);
  const [questions, setQuestions] = useState<Array<Omit<PostClassQuizQuestion, 'id'>>>([
    {
      type: 'mcq',
      question: '',
      topicTag: target.skill,
      options: ['', '', '', ''],
      correctAnswerIndex: 0,
      explanation: '',
      marks: 2,
    },
  ]);

  const addQuestion = (type: 'mcq' | 'subjective') => {
    setQuestions((prev) => [
      ...prev,
      type === 'mcq'
        ? {
            type: 'mcq',
            question: '',
            topicTag: topicsRaw.split(',')[0]?.trim() || target.skill,
            options: ['', '', '', ''],
            correctAnswerIndex: 0,
            explanation: '',
            marks: 2,
          }
        : {
            type: 'subjective',
            question: '',
            topicTag: topicsRaw.split(',')[0]?.trim() || target.skill,
            explanation: '',
            marks: 4,
          },
    ]);
  };

  const handlePublish = () => {
    if (!title.trim()) return showToast('Enter quiz title.', 'error');
    const invalidQ = questions.some(
      (q) => !q.question.trim() || (q.type === 'mcq' && q.options?.some((o) => !o.trim()))
    );
    if (invalidQ) {
      return showToast('Fill every question prompt and all MCQ answer options.', 'error');
    }
    try {
      const quiz = storageService.createPostClassQuiz(teacherId, {
        title: title.trim(),
        bookingId: target.type === 'individual' ? target.id : undefined,
        groupSessionId: target.type === 'group' ? target.id : undefined,
        topicsCovered: topicsRaw.split(',').map((s) => s.trim()).filter(Boolean),
        durationMinutes,
        deadline,
        allowRetake,
        questions,
      });
      showToast(
        `Published quiz & assigned automatically to ${quiz.assignedLearnerIds.length} learner${
          quiz.assignedLearnerIds.length > 1 ? 's' : ''
        }!`
      , 'success');
      onCreated();
      onClose();
    } catch (err: any) {
      showToast(err?.message || 'Could not publish quiz.', 'error');
    }
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Create Class-Linked Post-Class Quiz" maxWidth="2xl">
      <div className="space-y-4 max-h-[75vh] overflow-y-auto pr-1">
        <div className="p-3 bg-[#F7F7F7] border border-[#111111] flex items-center justify-between gap-2">
          <div>
            <p className="font-mono text-[10px] uppercase text-[#666666]">
              Target Completed {target.type === 'group' ? 'Group Class' : '1-on-1 Class'}
            </p>
            <p className="font-sans text-xs font-bold text-[#111111]">
              {target.title} ({target.date})
            </p>
          </div>
          <span className="px-2 py-0.5 bg-[#8655FF] text-white font-mono text-[10px] uppercase font-bold">
            AUTO-ASSIGNS TO ATTENDEES
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label className="block font-mono text-[10px] uppercase font-bold mb-1">Quiz Title</label>
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="w-full h-9 px-2.5 border border-[#111111] text-xs"
            />
          </div>
          <div>
            <label className="block font-mono text-[10px] uppercase font-bold mb-1">Topics Covered (comma-separated)</label>
            <input
              type="text"
              value={topicsRaw}
              onChange={(e) => setTopicsRaw(e.target.value)}
              className="w-full h-9 px-2.5 border border-[#111111] text-xs"
            />
          </div>
          <div>
            <label className="block font-mono text-[10px] uppercase font-bold mb-1">Duration (mins)</label>
            <input
              type="number"
              min={5}
              max={60}
              value={durationMinutes}
              onChange={(e) => setDurationMinutes(Number(e.target.value))}
              className="w-full h-9 px-2.5 border border-[#111111] text-xs"
            />
          </div>
          <div>
            <label className="block font-mono text-[10px] uppercase font-bold mb-1">Submission Deadline</label>
            <input
              type="date"
              value={deadline}
              onChange={(e) => setDeadline(e.target.value)}
              className="w-full h-9 px-2.5 border border-[#111111] text-xs"
            />
          </div>
        </div>

        <label className="inline-flex items-center gap-2 font-mono text-xs cursor-pointer">
          <input
            type="checkbox"
            checked={allowRetake}
            onChange={(e) => setAllowRetake(e.target.checked)}
            className="w-4 h-4 accent-[#8655FF]"
          />
          Allow learners to retake after submission
        </label>

        {/* Question Cards */}
        <div className="space-y-3">
          {questions.map((q, qIdx) => (
            <div key={qIdx} className="p-3.5 border border-[#111111] bg-white space-y-2.5">
              <div className="flex items-center justify-between gap-2">
                <span className="font-mono text-[10px] uppercase font-bold text-[#8655FF]">
                  Q{qIdx + 1} • {q.type.toUpperCase()}
                </span>
                {questions.length > 1 && (
                  <button
                    type="button"
                    onClick={() => setQuestions((prev) => prev.filter((_, i) => i !== qIdx))}
                    className="text-red-600 hover:text-red-800"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                )}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                <input
                  type="text"
                  value={q.question}
                  onChange={(e) =>
                    setQuestions((prev) =>
                      prev.map((item, i) => (i === qIdx ? { ...item, question: e.target.value } : item))
                    )
                  }
                  placeholder="Enter question prompt..."
                  className="sm:col-span-2 h-9 px-2.5 border border-[#111111] text-xs"
                />
                <input
                  type="text"
                  value={q.topicTag}
                  onChange={(e) =>
                    setQuestions((prev) =>
                      prev.map((item, i) => (i === qIdx ? { ...item, topicTag: e.target.value } : item))
                    )
                  }
                  placeholder="Topic tag"
                  className="h-9 px-2.5 border border-[#111111] text-xs"
                />
              </div>

              {q.type === 'mcq' && q.options && (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  {q.options.map((opt, oIdx) => (
                    <div key={oIdx} className="flex items-center gap-1.5">
                      <input
                        type="radio"
                        name={`correct_${qIdx}`}
                        checked={q.correctAnswerIndex === oIdx}
                        onChange={() =>
                          setQuestions((prev) =>
                            prev.map((item, i) => (i === qIdx ? { ...item, correctAnswerIndex: oIdx } : item))
                          )
                        }
                      />
                      <input
                        type="text"
                        value={opt}
                        onChange={(e) =>
                          setQuestions((prev) =>
                            prev.map((item, i) =>
                              i === qIdx
                                ? {
                                    ...item,
                                    options: item.options?.map((o, oi) => (oi === oIdx ? e.target.value : o)),
                                  }
                                : item
                            )
                          )
                        }
                        placeholder={`Option ${oIdx + 1}`}
                        className="flex-1 h-8 px-2 border border-[#E5E5E5] text-xs"
                      />
                    </div>
                  ))}
                  <input
                    type="text"
                    value={q.explanation || ''}
                    onChange={(e) =>
                      setQuestions((prev) =>
                        prev.map((item, i) => (i === qIdx ? { ...item, explanation: e.target.value } : item))
                      )
                    }
                    placeholder="Explanation shown after submission..."
                    className="sm:col-span-2 h-8 px-2 border border-[#E5E5E5] text-xs"
                  />
                </div>
              )}
            </div>
          ))}
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-[#E5E5E5]">
          <div className="flex gap-2">
            <Button size="sm" variant="secondary" onClick={() => addQuestion('mcq')} icon={<Plus className="w-3 h-3" />}>
              ADD MCQ
            </Button>
            <Button size="sm" variant="secondary" onClick={() => addQuestion('subjective')} icon={<BookOpen className="w-3 h-3" />}>
              ADD SUBJECTIVE
            </Button>
          </div>
          <div className="flex gap-2">
            <Button variant="ghost" onClick={onClose}>CANCEL</Button>
            <Button variant="teacher" onClick={handlePublish}>
              PUBLISH POST-CLASS QUIZ
            </Button>
          </div>
        </div>
      </div>
    </Modal>
  );
};
