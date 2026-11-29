import React, { useState } from 'react';
import { Upload, X, Film, Sparkles, Palette } from 'lucide-react';
import { Modal } from '../common/Modal.js';
import API from '../../services/api.js';
import { Category, Course } from '../../types/index.js';

interface VideoUploadModalProps {
  isOpen: boolean;
  onClose: () => void;
  categories: Category[];
  courses: Course[];
  onSuccess: () => void;
}

export const VideoUploadModal: React.FC<VideoUploadModalProps> = ({
  isOpen,
  onClose,
  categories,
  courses,
  onSuccess,
}) => {
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState(categories[0]?._id || '');
  const [videoUrl, setVideoUrl] = useState('');
  const [thumbnailUrl, setThumbnailUrl] = useState('');
  const [relatedCourse, setRelatedCourse] = useState('');
  const [durationSeconds, setDurationSeconds] = useState(60);
  const [uploading, setUploading] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const formData = new FormData();
    formData.append('file', file);
    formData.append('folder', 'showcase');

    setUploading(true);
    setError('');

    try {
      const res = await API.post('/upload', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });

      if (res.data.success) {
        setVideoUrl(res.data.data.url);
      }
    } catch (err: any) {
      setError(err.response?.data?.message || 'File upload failed');
    } finally {
      setUploading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title || !videoUrl || !category) {
      setError('Title, category, and video are required');
      return;
    }

    setSubmitting(true);
    setError('');

    try {
      const res = await API.post('/videos', {
        title,
        description,
        category,
        videoUrl,
        thumbnailUrl:
          thumbnailUrl ||
          'https://images.unsplash.com/photo-1516280440614-37939bbacd81?auto=format&fit=crop&q=80&w=600',
        relatedCourse: relatedCourse || undefined,
        durationSeconds: Number(durationSeconds) || 60,
      });

      if (res.data.success) {
        onSuccess();
        onClose();
        setTitle('');
        setDescription('');
        setVideoUrl('');
      }
    } catch (err: any) {
      setError(err.response?.data?.message || 'Failed to publish video');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Drop Street Art & Process Reel" maxWidth="lg">
      <form onSubmit={handleSubmit} className="space-y-4">
        {error && (
          <div className="p-3 rounded-xl bg-rose/30 border-2 border-charcoal text-charcoal font-mono text-xs font-bold shadow-brutal-sm">
            {error}
          </div>
        )}

        <div>
          <label className="block font-mono text-xs font-bold text-charcoal uppercase tracking-wider mb-1.5">
            Drop Title *
          </label>
          <input
            type="text"
            required
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="e.g. 60-Second Charcoal Blending & Atmospheric Depth"
            className="w-full font-mono text-xs rounded-xl border-2 border-charcoal p-2.5 bg-white outline-none shadow-brutal-sm"
          />
        </div>

        <div>
          <label className="block font-mono text-xs font-bold text-charcoal uppercase tracking-wider mb-1.5">
            Gallery Wing Category *
          </label>
          <select
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            className="w-full font-mono text-xs font-bold rounded-xl border-2 border-charcoal p-2.5 bg-white outline-none shadow-brutal-sm"
          >
            {categories.map((c) => (
              <option key={c._id} value={c._id}>
                {c.name}
              </option>
            ))}
          </select>
        </div>

        {/* Video Upload or Direct URL */}
        <div>
          <label className="block font-mono text-xs font-bold text-charcoal uppercase tracking-wider mb-1.5">
            Video Source File or Stream *
          </label>
          <div className="flex flex-col gap-2">
            <div className="flex items-center gap-2">
              <label className="cursor-pointer inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-acid text-charcoal font-mono text-xs font-bold border-2 border-charcoal shadow-brutal-sm hover:translate-y-[-1px] transition">
                <Upload className="w-3.5 h-3.5" />
                {uploading ? 'UPLOADING...' : 'UPLOAD RAW VIDEO'}
                <input
                  type="file"
                  accept="video/*"
                  onChange={handleFileUpload}
                  className="hidden"
                  disabled={uploading}
                />
              </label>
              <span className="font-mono text-xs text-charcoal/60">or direct recording URL:</span>
            </div>

            <input
              type="url"
              required
              value={videoUrl}
              onChange={(e) => setVideoUrl(e.target.value)}
              placeholder="https://... (.mp4, .webm, Cloudinary URL)"
              className="w-full font-mono text-xs rounded-xl border-2 border-charcoal p-2.5 bg-white outline-none shadow-brutal-sm"
            />
          </div>
        </div>

        <div>
          <label className="block font-mono text-xs font-bold text-charcoal uppercase tracking-wider mb-1.5">
            Thumbnail Image Canvas URL (optional)
          </label>
          <input
            type="url"
            value={thumbnailUrl}
            onChange={(e) => setThumbnailUrl(e.target.value)}
            placeholder="https://images.unsplash.com/..."
            className="w-full font-mono text-xs rounded-xl border-2 border-charcoal p-2.5 bg-white outline-none shadow-brutal-sm"
          />
        </div>

        <div>
          <label className="block font-mono text-xs font-bold text-charcoal uppercase tracking-wider mb-1.5">
            Link to Mounted Exhibition (optional)
          </label>
          <select
            value={relatedCourse}
            onChange={(e) => setRelatedCourse(e.target.value)}
            className="w-full font-mono text-xs rounded-xl border-2 border-charcoal p-2.5 bg-white outline-none shadow-brutal-sm"
          >
            <option value="">None (Independent Street Drop)</option>
            {courses.map((c) => (
              <option key={c._id} value={c._id}>
                {c.title}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="block font-mono text-xs font-bold text-charcoal uppercase tracking-wider mb-1.5">
            Artist Process Notes & Description
          </label>
          <textarea
            rows={3}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Demonstrated techniques, pigment grades, studio advice..."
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
            disabled={submitting || uploading}
            className="px-5 py-2.5 font-mono text-xs font-bold text-acid bg-forest border-2 border-charcoal shadow-brutal hover:-translate-y-0.5 active:translate-y-0 rounded-xl transition disabled:opacity-50"
          >
            {submitting ? 'MOUNTING DROP...' : 'PUBLISH STREET REEL'}
          </button>
        </div>
      </form>
    </Modal>
  );
};
