import React, { useState } from 'react';
import { Film, Plus, X, AlertCircle } from 'lucide-react';
import { Modal } from '../common/Modal.js';
import { FormField } from '../common/FormField.js';
import { FileUpload, UploadedFileMeta } from '../common/FileUpload.js';
import { Button } from '../common/Button.js';
import { ALL_SKILLS_LIST } from '../../mockData/index.js';
import sessionMedia from '../../services/sessionMedia.js';
import storageService from '../../services/storageService.js';
import { useAuth } from '../../context/AuthContext.js';
import { useToast } from '../../context/ToastContext.js';

interface ReelUploadModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: () => void;
}

export const ReelUploadModal: React.FC<ReelUploadModalProps> = ({
  isOpen,
  onClose,
  onSuccess,
}) => {
  const { user } = useAuth();
  const { showToast } = useToast();

  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [skillTags, setSkillTags] = useState<string[]>(
    user?.teacherProfile?.skills?.slice(0, 2) || ['Music']
  );
  const [hashtagInput, setHashtagInput] = useState('');
  const [hashtags, setHashtags] = useState<string[]>(['#SkillSync']);
  const [videoFile, setVideoFile] = useState<UploadedFileMeta | null>(null);
  const [thumbFile, setThumbFile] = useState<UploadedFileMeta | null>(null);

  const [error, setError] = useState('');
  const [uploading, setUploading] = useState(false);
  const [progress, setProgress] = useState(0);

  const addHashtag = () => {
    const raw = hashtagInput.trim().replace(/\s+/g, '');
    if (!raw) return;
    const formatted = raw.startsWith('#') ? raw : `#${raw}`;
    if (hashtags.length >= 5) {
      setError('Maximum 5 hashtags allowed.');
      return;
    }
    if (!hashtags.includes(formatted)) {
      setHashtags([...hashtags, formatted]);
    }
    setHashtagInput('');
  };

  const toggleSkill = (s: string) => {
    if (skillTags.includes(s)) {
      setSkillTags(skillTags.filter((x) => x !== s));
    } else if (skillTags.length < 5) {
      setSkillTags([...skillTags, s]);
    }
  };

  const handlePost = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (!user) return;
    if (!title.trim() || title.trim().length > 80) {
      setError('Title is required (max 80 characters).');
      return;
    }
    if (description.trim().length > 300) {
      setError('Description must be 300 characters or less.');
      return;
    }
    if (skillTags.length === 0) {
      setError('Select 1 to 5 skill tags.');
      return;
    }
    if (!videoFile) {
      setError('Please upload a short video (max 60 seconds).');
      return;
    }

    setUploading(true);
    setProgress(20);

    const interval = setInterval(() => {
      setProgress((p) => (p >= 90 ? 90 : p + 25));
    }, 220);

    setTimeout(() => {
      clearInterval(interval);
      setProgress(100);

      const videoUrl =
        sessionMedia.getUrl(videoFile.mediaId) ||
        'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerBlazes.mp4';
      const thumbUrl =
        (thumbFile && sessionMedia.getUrl(thumbFile.mediaId)) ||
        'https://images.unsplash.com/photo-1513364776144-60967b0f800f?auto=format&fit=crop&q=80&w=600';

      storageService.createReel({
        teacherId: user.id,
        title: title.trim(),
        description: description.trim(),
        videoUrl,
        mediaId: videoFile.mediaId,
        thumbnailUrl: thumbUrl,
        durationSeconds: videoFile.durationSeconds || 30,
        skillTags,
        hashtags,
      });

      setUploading(false);
      setProgress(0);
      setTitle('');
      setDescription('');
      setVideoFile(null);
      setThumbFile(null);
      showToast('Reel posted!', 'success');
      onSuccess();
      onClose();
    }, 1000);
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Upload Teacher Reel (Max 60s)" maxWidth="lg">
      <form onSubmit={handlePost} className="space-y-4">
        {error && (
          <div
            role="alert"
            className="p-3 bg-[#111111] border border-[#111111] rounded-none font-mono text-xs font-bold text-[#D7FF38] flex items-center gap-2"
          >
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        <FileUpload
          label="Short Vertical Video *"
          accept=".mp4,.webm"
          allowedMimePrefixes={['video/mp4', 'video/webm']}
          allowedExtensionsLabel="MP4 or WEBM"
          maxSizeMB={50}
          maxDurationSeconds={60}
          value={videoFile}
          onChange={setVideoFile}
        />

        <FormField label={`Title (${title.length}/80)`} htmlFor="r-title" required>
          <input
            id="r-title"
            type="text"
            maxLength={80}
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="e.g. 30-second Watercolor Wash Tip"
            className="w-full px-3.5 py-2.5 min-h-[44px] bg-[#F7F7F7] border border-[#111111] rounded-none font-sans text-sm outline-none"
          />
        </FormField>

        <FormField label={`Description (${description.length}/300)`} htmlFor="r-desc">
          <textarea
            id="r-desc"
            rows={2}
            maxLength={300}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Explain what learners will see in this short reel..."
            className="w-full px-3.5 py-2 bg-[#F7F7F7] border border-[#111111] rounded-none font-sans text-sm outline-none"
          />
        </FormField>

        <div className="space-y-2">
          <span className="block font-mono text-[10px] font-bold uppercase tracking-widest text-[#888888]">
            Skill Tags ({skillTags.length}/5) *
          </span>
          <div className="flex flex-wrap gap-1.5 max-h-28 overflow-y-auto p-1">
            {ALL_SKILLS_LIST.map((s) => {
              const active = skillTags.includes(s);
              return (
                <button
                  key={s}
                  type="button"
                  onClick={() => toggleSkill(s)}
                  className={`px-2.5 py-1 rounded-none border font-mono text-[10px] font-bold uppercase ${
                    active ? 'bg-[#8655FF] text-[#FFFFFF] border-[#111111]' : 'bg-[#F7F7F7] text-[#111111] border-[#E5E5E5] hover:border-[#111111]'
                  }`}
                >
                  {s}
                </button>
              );
            })}
          </div>
        </div>

        <div className="space-y-2">
          <span className="block font-mono text-[10px] font-bold uppercase tracking-widest text-[#888888]">
            Hashtags ({hashtags.length}/5)
          </span>
          <div className="flex flex-wrap gap-1.5">
            {hashtags.map((h) => (
              <span
                key={h}
                className="inline-flex items-center gap-1 px-2.5 py-1 bg-[#D7FF38] border border-[#111111] rounded-none font-mono text-xs font-bold text-[#111111]"
              >
                {h}
                <button
                  type="button"
                  onClick={() => setHashtags(hashtags.filter((x) => x !== h))}
                  aria-label={`Remove ${h}`}
                >
                  <X className="w-3 h-3" />
                </button>
              </span>
            ))}
          </div>
          <div className="flex gap-2">
            <input
              type="text"
              value={hashtagInput}
              onChange={(e) => setHashtagInput(e.target.value)}
              placeholder="e.g. Watercolor"
              className="flex-1 px-3 py-2 min-h-[40px] bg-[#F7F7F7] border border-[#111111] rounded-none font-mono text-xs outline-none"
            />
            <Button type="button" variant="secondary" size="sm" onClick={addHashtag} icon={<Plus className="w-3.5 h-3.5" />}>
              Add #
            </Button>
          </div>
        </div>

        <FileUpload
          label="Optional Thumbnail (JPG or PNG, max 2 MB)"
          accept=".jpg,.jpeg,.png"
          allowedMimePrefixes={['image/jpeg', 'image/png']}
          allowedExtensionsLabel="JPG or PNG"
          maxSizeMB={2}
          value={thumbFile}
          onChange={setThumbFile}
          compact
        />

        {uploading && (
          <div className="space-y-1">
            <div className="flex justify-between font-mono text-xs font-bold uppercase text-[#111111]">
              <span>Uploading reel...</span>
              <span>{progress}%</span>
            </div>
            <div className="w-full h-2.5 bg-[#F7F7F7] border border-[#111111] rounded-none overflow-hidden">
              <div className="h-full bg-[#8655FF] transition-all" style={{ width: `${progress}%` }} />
            </div>
          </div>
        )}

        <div className="flex justify-end gap-3 pt-2 border-t border-[#E5E5E5]">
          <Button type="button" variant="secondary" onClick={onClose} disabled={uploading}>
            Cancel
          </Button>
          <Button type="submit" variant="teacher" loading={uploading} icon={<Film className="w-4 h-4" />}>
            Post
          </Button>
        </div>
      </form>
    </Modal>
  );
};
