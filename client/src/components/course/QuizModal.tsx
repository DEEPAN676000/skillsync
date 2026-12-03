import React, { useState } from 'react';
import { HelpCircle, CheckCircle2, XCircle, Award, ArrowRight } from 'lucide-react';
import { Modal } from '../common/Modal.js';
import API from '../../services/api.js';
import { Quiz } from '../../types/index.js';

interface QuizModalProps {
  isOpen: boolean;
  onClose: () => void;
  quiz: Quiz | null;
  onSuccess: () => void;
}

export const QuizModal: React.FC<QuizModalProps> = ({ isOpen, onClose, quiz, onSuccess }) => {
  const [selectedAnswers, setSelectedAnswers] = useState<Record<number, number>>({});
  const [submitting, setSubmitting] = useState(false);
  const [result, setResult] = useState<any>(null);
  const [error, setError] = useState('');

  if (!isOpen || !quiz) return null;

  const handleSelectOption = (qIndex: number, optionIndex: number) => {
    if (result) return;
    setSelectedAnswers((prev) => ({
      ...prev,
      [qIndex]: optionIndex,
    }));
  };

  const handleSubmit = async () => {
    if (Object.keys(selectedAnswers).length < quiz.questions.length) {
      setError('Please answer all critique prompts before submitting.');
      return;
    }

    setSubmitting(true);
    setError('');

    try {
      const answersArray = quiz.questions.map((_, i) => selectedAnswers[i]);
      const res = await API.post(`/progress/quiz/${quiz._id}/submit`, {
        answers: answersArray,
      });

      if (res.data.success) {
        setResult(res.data);
        onSuccess();
      }
    } catch (err: any) {
      setError(err.response?.data?.message || 'Failed to submit quiz');
    } finally {
      setSubmitting(false);
    }
  };

  const handleReset = () => {
    setSelectedAnswers({});
    setResult(null);
    setError('');
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} title={`Skill Quiz: ${quiz.title}`} maxWidth="2xl">
      <div className="space-y-6">
        {quiz.description && (
          <p className="font-sans text-sm text-[#555555] leading-relaxed bg-[#F7F7F7] p-3.5 rounded-none border border-[#E5E5E5]">
            {quiz.description}
          </p>
        )}

        {error && (
          <div className="p-3 rounded-none bg-[#111111] border border-[#111111] text-[#D7FF38] font-mono text-xs font-bold">
            {error}
          </div>
        )}

        {result ? (
          <div className="py-6 text-center space-y-4">
            <div
              className={`w-16 h-16 rounded-none border border-[#111111] mx-auto flex items-center justify-center ${
                result.passed ? 'bg-[#D7FF38] text-[#111111]' : 'bg-[#F7F7F7] text-[#111111]'
              }`}
            >
              {result.passed ? (
                <CheckCircle2 className="w-10 h-10 text-[#111111]" />
              ) : (
                <XCircle className="w-10 h-10 text-[#8655FF]" />
              )}
            </div>

            <div>
              <span className="text-4xl font-anton text-[#111111]">{result.score}%</span>
              <p className="font-mono text-xs font-bold uppercase tracking-wider text-[#666666] mt-1">
                Passing Threshold: {result.passingScore}%
              </p>
            </div>

            <p className="font-sans text-sm font-semibold text-[#111111] max-w-md mx-auto">
              {result.feedback}
            </p>

            <div className="pt-4 flex items-center justify-center gap-3">
              {!result.passed && (
                <button
                  onClick={handleReset}
                  className="px-5 py-2.5 min-h-[44px] rounded-none font-mono font-bold text-xs uppercase bg-[#F7F7F7] hover:bg-[#FFFFFF] text-[#111111] border border-[#111111] transition"
                >
                  Re-attempt Quiz
                </button>
              )}
              <button
                onClick={onClose}
                className="px-6 py-2.5 min-h-[44px] rounded-none font-mono font-bold text-xs uppercase text-[#FFFFFF] bg-[#111111] hover:bg-[#8655FF] border border-[#111111] transition"
              >
                Close &amp; Proceed
              </button>
            </div>
          </div>
        ) : (
          <div className="space-y-6">
            {quiz.questions.map((q, qIndex) => (
              <div key={qIndex} className="p-5 rounded-none bg-[#FFFFFF] border border-[#111111] space-y-3">
                <p className="font-sans font-bold text-base text-[#111111]">
                  {qIndex + 1}. {q.question}
                </p>

                <div className="space-y-2">
                  {q.options.map((opt, optIndex) => {
                    const isSelected = selectedAnswers[qIndex] === optIndex;
                    return (
                      <button
                        key={optIndex}
                        type="button"
                        onClick={() => handleSelectOption(qIndex, optIndex)}
                        className={`w-full text-left p-3.5 min-h-[44px] rounded-none font-mono text-xs sm:text-sm font-bold transition flex items-center justify-between border ${
                          isSelected
                            ? 'bg-[#D7FF38] text-[#111111] border-[#111111]'
                            : 'bg-[#F7F7F7] text-[#111111] border-[#E5E5E5] hover:border-[#111111]'
                        }`}
                      >
                        <span>{opt}</span>
                        <div
                          className={`w-4 h-4 rounded-none border border-[#111111] flex items-center justify-center shrink-0 ${
                            isSelected ? 'bg-[#111111]' : 'bg-[#FFFFFF]'
                          }`}
                        >
                          {isSelected && <div className="w-2 h-2 bg-[#D7FF38]" />}
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>
            ))}

            <div className="pt-3 flex items-center justify-end gap-3 border-t border-[#E5E5E5]">
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2.5 min-h-[44px] font-mono text-xs font-bold uppercase text-[#111111] hover:bg-[#F7F7F7] rounded-none border border-[#111111] transition"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleSubmit}
                disabled={submitting}
                className="px-6 py-2.5 min-h-[44px] font-mono text-xs font-bold uppercase text-[#FFFFFF] bg-[#111111] hover:bg-[#8655FF] border border-[#111111] rounded-none transition disabled:opacity-50"
              >
                {submitting ? 'GRADING...' : 'SUBMIT ANSWERS'}
              </button>
            </div>
          </div>
        )}
      </div>
    </Modal>
  );
};
