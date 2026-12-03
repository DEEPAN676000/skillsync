import React, { useRef, useState } from 'react';
import { Upload, FileText, Trash2, RefreshCw, AlertCircle, Film, Image as ImageIcon } from 'lucide-react';
import sessionMedia from '../../services/sessionMedia.js';

export interface UploadedFileMeta {
  mediaId: string;
  fileName: string;
  fileType: string;
  fileSize: number;
  durationSeconds?: number;
}

interface FileUploadProps {
  label?: string;
  accept: string; // e.g., ".jpg,.jpeg,.png,.webp" or ".pdf,.jpg,.jpeg,.png" or ".mp4,.webm"
  allowedMimePrefixes?: string[]; // e.g., ['image/jpeg', 'image/png', 'application/pdf']
  allowedExtensionsLabel: string; // e.g., "JPG or PNG"
  maxSizeMB: number;
  maxDurationSeconds?: number;
  value: UploadedFileMeta | null;
  onChange: (meta: UploadedFileMeta | null) => void;
  helperText?: string;
  error?: string;
  compact?: boolean;
}

export const FileUpload: React.FC<FileUploadProps> = ({
  label,
  accept,
  allowedMimePrefixes,
  allowedExtensionsLabel,
  maxSizeMB,
  maxDurationSeconds,
  value,
  onChange,
  helperText,
  error: externalError,
  compact = false,
}) => {
  const inputRef = useRef<HTMLInputElement>(null);
  const [dragging, setDragging] = useState(false);
  const [localError, setLocalError] = useState('');
  const [checking, setChecking] = useState(false);

  const previewUrl = value ? sessionMedia.getUrl(value.mediaId) : null;
  const displayError = externalError || localError;

  const validateAndProcessFile = async (file: File) => {
    setLocalError('');
    setChecking(true);

    try {
      // 1. Validate MIME / Extension
      const ext = `.${file.name.split('.').pop()?.toLowerCase() || ''}`;
      const acceptedExts = accept.split(',').map((s) => s.trim().toLowerCase());
      const mimeOk = allowedMimePrefixes ? allowedMimePrefixes.includes(file.type) : true;
      const extOk = acceptedExts.some((a) => a === ext || (a.endsWith('/*') && file.type.startsWith(a.replace('/*', '/'))));

      if (!mimeOk && !extOk) {
        setLocalError(`Only ${allowedExtensionsLabel} files are allowed`);
        return;
      }

      // 2. Validate size
      const maxBytes = maxSizeMB * 1024 * 1024;
      if (file.size > maxBytes) {
        setLocalError(`File is larger than ${maxSizeMB} MB`);
        return;
      }

      // 3. Optional Video Duration Check (e.g., max 60 seconds for reels)
      let durationSeconds: number | undefined = undefined;
      if (file.type.startsWith('video/') && maxDurationSeconds) {
        const tempUrl = URL.createObjectURL(file);
        try {
          durationSeconds = await new Promise<number>((resolve, reject) => {
            const video = document.createElement('video');
            video.preload = 'metadata';
            video.onloadedmetadata = () => {
              resolve(Math.round(video.duration));
            };
            video.onerror = () => reject(new Error('Could not read video duration'));
            video.src = tempUrl;
          });
          if (durationSeconds > maxDurationSeconds) {
            URL.revokeObjectURL(tempUrl);
            setLocalError(`Video must be ${maxDurationSeconds} seconds or less`);
            return;
          }
        } finally {
          URL.revokeObjectURL(tempUrl);
        }
      }

      // Clean old session object URL if replacing
      if (value?.mediaId) {
        sessionMedia.revoke(value.mediaId);
      }

      const mediaId = `media_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`;
      sessionMedia.registerFile(mediaId, file);

      onChange({
        mediaId,
        fileName: file.name,
        fileType: file.type || ext,
        fileSize: file.size,
        durationSeconds,
      });
    } catch {
      setLocalError('Could not read file. Please try another file.');
    } finally {
      setChecking(false);
    }
  };

  const handleFileInput = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      validateAndProcessFile(file);
    }
    e.target.value = '';
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setDragging(false);
    const file = e.dataTransfer.files?.[0];
    if (file) {
      validateAndProcessFile(file);
    }
  };

  const handleRemove = () => {
    if (value?.mediaId) {
      sessionMedia.revoke(value.mediaId);
    }
    setLocalError('');
    onChange(null);
  };

  const isImage = value?.fileType?.startsWith('image/') || /\.(jpg|jpeg|png|webp)$/i.test(value?.fileName || '');
  const isVideo = value?.fileType?.startsWith('video/') || /\.(mp4|webm)$/i.test(value?.fileName || '');

  return (
    <div className="space-y-2">
      {label && (
        <span className="block font-mono text-xs font-bold text-ink uppercase tracking-wider">
          {label}
        </span>
      )}

      <input
        ref={inputRef}
        type="file"
        accept={accept}
        onChange={handleFileInput}
        className="sr-only"
        aria-label={label || 'Upload file'}
      />

      {!value ? (
        <div
          role="button"
          tabIndex={0}
          onClick={() => inputRef.current?.click()}
          onKeyDown={(e) => {
            if (e.key === 'Enter' || e.key === ' ') {
              e.preventDefault();
              inputRef.current?.click();
            }
          }}
          onDragOver={(e) => {
            e.preventDefault();
            setDragging(true);
          }}
          onDragLeave={() => setDragging(false)}
          onDrop={handleDrop}
          className={`border border-dashed rounded-none text-center cursor-pointer transition flex flex-col items-center justify-center gap-2 ${
            compact ? 'p-4' : 'p-6'
          } ${
            dragging
              ? 'border-[#8655FF] bg-[#D7FF38]/20'
              : displayError
              ? 'border-[#111111] bg-[#D7FF38]/30'
              : 'border-[#111111]/40 bg-[#F7F7F7] hover:border-[#111111] hover:bg-[#FFFFFF]'
          }`}
        >
          <Upload className="w-6 h-6 text-[#8655FF]" aria-hidden="true" />
          <p className="font-mono text-xs sm:text-sm font-bold uppercase text-[#111111]">
            {checking ? 'Checking file...' : 'Drop file here or click to browse'}
          </p>
          <p className="font-mono text-[11px] uppercase text-[#666666]">
            {allowedExtensionsLabel} • Max {maxSizeMB} MB
            {maxDurationSeconds ? ` • Max ${maxDurationSeconds}s` : ''}
          </p>
        </div>
      ) : (
        <div className="bg-[#F7F7F7] border border-[#111111] rounded-none p-3.5 space-y-3">
          {/* Preview Area */}
          {previewUrl ? (
            isImage ? (
              <div className="relative rounded-none overflow-hidden border border-[#111111] bg-[#FFFFFF] max-h-48 flex items-center justify-center">
                <img
                  src={previewUrl}
                  alt={value.fileName}
                  className="max-h-48 w-auto object-contain"
                />
              </div>
            ) : isVideo ? (
              <div className="relative rounded-none overflow-hidden border border-[#111111] bg-[#111111]">
                <video
                  src={previewUrl}
                  controls
                  className="max-h-52 w-full object-contain"
                />
              </div>
            ) : (
              <div className="flex items-center gap-3 p-3 bg-[#FFFFFF] border border-[#111111] rounded-none">
                <FileText className="w-6 h-6 text-[#8655FF] shrink-0" />
                <div className="min-w-0">
                  <p className="font-mono text-xs font-bold text-[#111111] truncate">{value.fileName}</p>
                  <p className="font-mono text-[11px] text-[#888888]">
                    {(value.fileSize / 1024 / 1024).toFixed(2)} MB • Ready for preview
                  </p>
                </div>
              </div>
            )
          ) : (
            <div className="flex items-start gap-3 p-3 bg-[#D7FF38]/30 border border-[#111111] rounded-none">
              {isImage ? (
                <ImageIcon className="w-5 h-5 text-[#111111] shrink-0 mt-0.5" />
              ) : isVideo ? (
                <Film className="w-5 h-5 text-[#111111] shrink-0 mt-0.5" />
              ) : (
                <FileText className="w-5 h-5 text-[#111111] shrink-0 mt-0.5" />
              )}
              <div className="text-left min-w-0">
                <p className="font-mono text-xs font-bold text-[#111111] truncate">{value.fileName}</p>
                <p className="font-sans text-xs text-[#888888]">
                  Preview not available after refresh. Please upload again.
                </p>
              </div>
            </div>
          )}

          {/* Meta & Actions */}
          <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
            <span className="font-mono text-xs text-[#888888] truncate max-w-[200px]">
              {value.fileName}
            </span>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => inputRef.current?.click()}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 min-h-[36px] bg-[#FFFFFF] hover:bg-[#D7FF38] border border-[#111111] rounded-none font-mono text-xs font-bold uppercase text-[#111111] transition"
              >
                <RefreshCw className="w-3.5 h-3.5" />
                Replace
              </button>
              <button
                type="button"
                onClick={handleRemove}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 min-h-[36px] bg-[#111111] hover:bg-[#8655FF] border border-[#111111] rounded-none font-mono text-xs font-bold uppercase text-[#FFFFFF] transition"
              >
                <Trash2 className="w-3.5 h-3.5" />
                Remove
              </button>
            </div>
          </div>
        </div>
      )}

      {helperText && !displayError && (
        <p className="font-sans text-xs text-[#888888]">{helperText}</p>
      )}

      {displayError && (
        <p role="alert" className="font-mono text-xs font-bold text-[#111111] bg-[#D7FF38] border border-[#111111] px-2.5 py-1.5 flex items-center gap-1.5">
          <AlertCircle className="w-3.5 h-3.5 shrink-0" />
          <span>{displayError}</span>
        </p>
      )}
    </div>
  );
};
