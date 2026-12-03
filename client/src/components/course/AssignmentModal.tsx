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
    <Modal isOpen={isOpen} onClose={onClose} title={`Course Assignment: ${assignment.title}`} maxWidth="lg">
      {success ? (
        <div className="py-8 text-center space-y-3">
          <div className="w-14 h-14 rounded-none bg-[#D7FF38] text-[#111111] border border-[#111111] mx-auto flex items-center justify-center">
            <CheckCircle2 className="w-8 h-8 text-[#111111]" />
          </div>
          <h3 className="font-anton uppercase text-2xl text-[#111111]">ASSIGNMENT SUBMITTED</h3>
          <p className="font-mono text-xs text-[#666666]">Your teacher has received your submission.</p>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="p-4 rounded-none bg-[#F7F7F7] border border-[#111111]">
            <p className="font-mono text-[11px] font-bold text-[#8655FF] uppercase tracking-wider mb-1">
              Assignment Brief
            </p>
            <p className="font-sans text-sm text-[#111111] leading-relaxed whitespace-pre-line">
              {assignment.description}
            </p>
            <div className="mt-2.5 text-xs font-mono text-[#666666] font-bold flex items-center gap-2 pt-2 border-t border-[#E5E5E5]">
              <span>Max Score: {assignment.maxScore} pts</span>
              <span>•</span>
              <span>Deadline: {new Date(assignment.dueDate).toLocaleDateString()}</span>
            </div>
          </div>

          {error && (
            <div className="p-3 rounded-none bg-[#111111] border border-[#111111] text-[#D7FF38] font-mono text-xs font-bold">
              {error}
            </div>
          )}

          <div>
            <label className="block font-mono text-xs font-bold text-[#111111] uppercase tracking-wider mb-2">
              Notes &amp; Project Description *
            </label>
            <textarea
              required
              rows={4}
              value={content}
              onChange={(e) => setContent(e.target.value)}
              placeholder="Outline your process, notes, or repository links..."
              className="w-full font-sans text-sm rounded-none border border-[#111111] p-3 bg-[#F7F7F7] focus:bg-[#FFFFFF] outline-none"
            />
          </div>

          <div>
            <label className="block font-mono text-xs font-bold text-[#111111] uppercase tracking-wider mb-2">
              Attachment or Portfolio URL (optional)
            </label>
            <input
              type="url"
              value={attachmentUrl}
              onChange={(e) => setAttachmentUrl(e.target.value)}
              placeholder="https://drive.google.com/... or https://behance.net/..."
              className="w-full font-mono text-xs sm:text-sm rounded-none border border-[#111111] p-3 min-h-[44px] bg-[#F7F7F7] focus:bg-[#FFFFFF] outline-none"
            />
          </div>

          <div className="pt-3 flex items-center justify-end gap-3 border-t border-[#E5E5E5]">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2.5 min-h-[44px] font-mono text-xs font-bold uppercase text-[#111111] hover:bg-[#F7F7F7] rounded-none border border-[#111111] transition"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="px-6 py-2.5 min-h-[44px] font-mono text-xs font-bold uppercase text-[#FFFFFF] bg-[#111111] hover:bg-[#8655FF] border border-[#111111] rounded-none transition disabled:opacity-50"
            >
              {submitting ? 'SUBMITTING...' : 'SUBMIT ASSIGNMENT'}
            </button>
          </div>
        </form>
      )}
    </Modal>
  );
};
