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
    <Modal isOpen={isOpen} onClose={onClose} title={`Curator Critique Quiz: ${quiz.title}`} maxWidth="2xl">
      <div className="space-y-6">
        {quiz.description && (
          <p className="font-mono text-xs text-charcoal/70 leading-relaxed bg-white/50 p-3 rounded-xl border border-charcoal/10">
            {quiz.description}
          </p>
        )}

        {error && (
          <div className="p-3 rounded-xl bg-rose/30 border-2 border-charcoal text-charcoal font-mono text-xs font-bold shadow-brutal-sm">
            {error}
          </div>
        )}

        {result ? (
          <div className="py-6 text-center space-y-4">
            <div
              className={`w-16 h-16 rounded-xl border-2 border-charcoal shadow-brutal mx-auto flex items-center justify-center ${
                result.passed ? 'bg-acid text-charcoal' : 'bg-rose/40 text-charcoal'
              }`}
            >
              {result.passed ? (
                <CheckCircle2 className="w-10 h-10 text-forest" />
              ) : (
                <XCircle className="w-10 h-10 text-tangerine" />
              )}
            </div>

            <div>
              <span className="text-4xl font-display font-extrabold text-charcoal">{result.score}%</span>
              <p className="font-mono text-xs font-bold uppercase tracking-wider text-charcoal/60 mt-1">
                Curatorial Passing Threshold: {result.passingScore}%
              </p>
            </div>

            <p className="font-sans text-sm font-semibold text-charcoal max-w-md mx-auto">
              {result.feedback}
            </p>

            <div className="pt-4 flex items-center justify-center gap-3">
              {!result.passed && (
                <button
                  onClick={handleReset}
                  className="px-5 py-2.5 rounded-xl font-mono font-bold text-xs bg-gallery-mat hover:bg-white text-charcoal border-2 border-charcoal shadow-brutal-sm transition"
                >
                  Re-attempt Critique
                </button>
              )}
              <button
                onClick={onClose}
                className="px-6 py-2.5 rounded-xl font-mono font-bold text-xs text-acid bg-forest border-2 border-charcoal shadow-brutal hover:-translate-y-0.5 active:translate-y-0 transition"
              >
                Close & Proceed
              </button>
            </div>
          </div>
        ) : (
          <div className="space-y-6">
            {quiz.questions.map((q, qIndex) => (
              <div key={qIndex} className="p-5 rounded-xl bg-white border-2 border-charcoal shadow-brutal space-y-3">
                <p className="font-display font-bold text-sm text-charcoal">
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
                        className={`w-full text-left p-3 rounded-xl font-mono text-xs font-bold transition flex items-center justify-between border-2 border-charcoal ${
                          isSelected
                            ? 'bg-acid text-charcoal shadow-brutal-sm translate-y-[-1px]'
                            : 'bg-gallery-canvas text-charcoal/80 hover:bg-gallery-mat'
                        }`}
                      >
                        <span>{opt}</span>
                        <div
                          className={`w-4 h-4 rounded-full border-2 border-charcoal flex items-center justify-center ${
                            isSelected ? 'bg-charcoal' : 'bg-white'
                          }`}
                        >
                          {isSelected && <div className="w-1.5 h-1.5 rounded-full bg-acid" />}
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>
            ))}

            <div className="pt-2 flex items-center justify-end gap-3 border-t-2 border-charcoal/10">
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2 font-mono text-xs font-bold text-charcoal hover:bg-gallery-mat rounded-xl border border-charcoal transition"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleSubmit}
                disabled={submitting}
                className="px-6 py-2.5 font-mono text-xs font-bold text-acid bg-forest border-2 border-charcoal shadow-brutal hover:-translate-y-0.5 active:translate-y-0 rounded-xl transition disabled:opacity-50"
              >
                {submitting ? 'APPRAISING...' : 'SUBMIT CRITIQUE ANSWERS'}
              </button>
            </div>
          </div>
        )}
      </div>
    </Modal>
  );
};
