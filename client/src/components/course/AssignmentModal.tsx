import React, { useState } from 'react';
import { Upload, FileText, CheckCircle2 } from 'lucide-react';
import { Modal } from '../common/Modal.js';
import API from '../../services/api.js';
import { Assignment } from '../../types/index.js';

interface AssignmentModalProps {
  isOpen: boolean;
  onClose: () => void;
  assignment: Assignment | null;
  onSuccess: () => void;
}

export const AssignmentModal: React.FC<AssignmentModalProps> = ({
  isOpen,
  onClose,
  assignment,
  onSuccess,
}) => {
  const [content, setContent] = useState('');
  const [attachmentUrl, setAttachmentUrl] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);

  if (!isOpen || !assignment) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!content.trim()) {
      setError('Please provide your studio submission response or project notes.');
      return;
    }

    setSubmitting(true);
    setError('');

    try {
      const res = await API.post(`/progress/assignment/${assignment._id}/submit`, {
        content,
        attachmentUrl,
      });

      if (res.data.success) {
        setSuccess(true);
        onSuccess();
        setTimeout(() => {
          setSuccess(false);
          setContent('');
          onClose();
        }, 1500);
      }
    } catch (err: any) {
      setError(err.response?.data?.message || 'Failed to submit assignment');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} title={`Studio Assignment: ${assignment.title}`} maxWidth="lg">
      {success ? (
        <div className="py-8 text-center space-y-3">
          <div className="w-14 h-14 rounded-xl bg-acid text-charcoal border-2 border-charcoal mx-auto flex items-center justify-center shadow-brutal-sm">
            <CheckCircle2 className="w-8 h-8 text-charcoal" />
          </div>
          <h3 className="font-display font-bold text-lg text-charcoal">Studio Piece Turned In!</h3>
          <p className="font-mono text-xs text-charcoal/70">Your resident master has received your artwork submission.</p>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="p-4 rounded-xl bg-gallery-mat border-2 border-charcoal shadow-brutal-sm">
            <p className="font-mono text-[10px] font-bold text-forest uppercase tracking-wider mb-1">
              Curator Prompt & Brief
            </p>
            <p className="font-sans text-xs text-charcoal leading-relaxed whitespace-pre-line">
              {assignment.description}
            </p>
            <div className="mt-2 text-[11px] font-mono text-charcoal/80 font-bold flex items-center gap-2 pt-2 border-t border-charcoal/10">
              <span>Max Appraisal: {assignment.maxScore} pts</span>
              <span>•</span>
              <span>Deadline: {new Date(assignment.dueDate).toLocaleDateString()}</span>
            </div>
          </div>

          {error && (
            <div className="p-3 rounded-xl bg-rose/30 border-2 border-charcoal text-charcoal font-mono text-xs font-bold shadow-brutal-sm">
              {error}
            </div>
          )}

          <div>
            <label className="block font-mono text-xs font-bold text-charcoal uppercase tracking-wider mb-1.5">
              Apprentice Notes & Process Description *
            </label>
            <textarea
              required
              rows={4}
              value={content}
              onChange={(e) => setContent(e.target.value)}
              placeholder="Outline your process, medium selections, GitHub/Behance links, and portfolio observations..."
              className="w-full font-mono text-xs rounded-xl border-2 border-charcoal p-3 bg-white outline-none shadow-brutal-sm"
            />
          </div>

          <div>
            <label className="block font-mono text-xs font-bold text-charcoal uppercase tracking-wider mb-1.5">
              Artwork Attachment or Portfolio URL (optional)
            </label>
            <input
              type="url"
              value={attachmentUrl}
              onChange={(e) => setAttachmentUrl(e.target.value)}
              placeholder="https://drive.google.com/... or https://behance.net/..."
              className="w-full font-mono text-xs rounded-xl border-2 border-charcoal p-2.5 bg-white outline-none shadow-brutal-sm"
            />
          </div>

          <div className="pt-2 flex items-center justify-end gap-3 border-t-2 border-charcoal/10">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 font-mono text-xs font-bold text-charcoal hover:bg-gallery-mat rounded-xl border border-charcoal transition"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="px-6 py-2.5 font-mono text-xs font-bold text-acid bg-forest border-2 border-charcoal shadow-brutal hover:-translate-y-0.5 active:translate-y-0 rounded-xl transition disabled:opacity-50"
            >
              {submitting ? 'SUBMITTING...' : 'TURN IN STUDIO PIECE'}
            </button>
          </div>
        </form>
      )}
    </Modal>
  );
};
