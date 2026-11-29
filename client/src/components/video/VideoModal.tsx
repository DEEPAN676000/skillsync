import React from 'react';
import { X, Heart, Bookmark, Eye, BookOpen, ExternalLink, Palette } from 'lucide-react';
import { Link } from 'react-router-dom';
import { VideoShowcase } from '../../types/index.js';

interface VideoModalProps {
  video: VideoShowcase | null;
  isOpen: boolean;
  onClose: () => void;
  onToggleLike: (id: string) => void;
  onToggleSave: (id: string) => void;
}

export const VideoModal: React.FC<VideoModalProps> = ({
  video,
  isOpen,
  onClose,
  onToggleLike,
  onToggleSave,
}) => {
  if (!isOpen || !video) return null;

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto">
      <div className="fixed inset-0 bg-charcoal/85 backdrop-blur-md transition-opacity" onClick={onClose} />

      <div className="flex min-h-full items-center justify-center p-3 sm:p-6">
        <div
          className="relative w-full max-w-4xl bg-gallery-canvas rounded-2xl overflow-hidden shadow-brutal-xl border-2 border-charcoal flex flex-col md:flex-row max-h-[90vh]"
          onClick={(e) => e.stopPropagation()}
        >
          {/* Close Button */}
          <button
            onClick={onClose}
            className="absolute top-4 right-4 z-20 p-2 rounded-xl bg-charcoal/80 text-acid border border-charcoal hover:bg-charcoal transition"
          >
            <X className="w-5 h-5 stroke-[2.5]" />
          </button>

          {/* Video Player Column */}
          <div className="flex-1 bg-charcoal flex items-center justify-center min-h-[350px] md:min-h-[500px]">
            <video
              src={video.videoUrl}
              controls
              autoPlay
              className="w-full h-full max-h-[550px] object-contain"
            >
              Your browser does not support HTML5 video.
            </video>
          </div>

          {/* Details Sidebar Column */}
          <div className="w-full md:w-80 bg-gallery-canvas text-charcoal p-5 flex flex-col justify-between overflow-y-auto border-t-2 md:border-t-0 md:border-l-2 border-charcoal">
            <div>
              {/* Teacher Info */}
              <div className="flex items-center gap-3 pb-4 border-b-2 border-charcoal/10">
                <img
                  src={
                    video.teacher?.avatar ||
                    'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&q=80&w=300'
                  }
                  alt={video.teacher?.name}
                  className="w-10 h-10 rounded-lg object-cover border border-charcoal shadow-brutal-sm"
                />
                <div className="flex-1 min-w-0">
                  <h4 className="font-display font-bold text-sm text-charcoal truncate">{video.teacher?.name}</h4>
                  <Link
                    to={`/teachers/${video.teacher?._id}`}
                    className="font-mono text-xs text-forest hover:text-charcoal flex items-center gap-1 font-bold transition"
                  >
                    Resident Folio <ExternalLink className="w-3 h-3" />
                  </Link>
                </div>
              </div>

              {/* Title & Description */}
              <div className="py-4 space-y-2">
                <span className="px-2.5 py-0.5 rounded bg-acid text-charcoal font-mono text-[10px] font-black uppercase border border-charcoal">
                  {video.category?.name || 'STUDIO DROP'}
                </span>
                <h3 className="font-display font-bold text-base text-charcoal leading-snug">{video.title}</h3>
                <p className="font-sans text-xs text-charcoal/80 leading-relaxed whitespace-pre-line bg-white/70 p-3 rounded-lg border border-charcoal/10">
                  {video.description || 'Raw process capture from the studio.'}
                </p>

                {video.tags && video.tags.length > 0 && (
                  <div className="flex flex-wrap gap-1.5 pt-2">
                    {video.tags.map((tag, i) => (
                      <span key={i} className="font-mono text-[10px] text-charcoal/70 bg-gallery-mat px-2 py-0.5 rounded border border-charcoal/20">
                        #{tag}
                      </span>
                    ))}
                  </div>
                )}
              </div>
            </div>

            {/* Actions & Course Link */}
            <div className="pt-4 border-t-2 border-charcoal/10 space-y-3">
              <div className="flex items-center justify-between font-mono text-xs text-charcoal/70">
                <div className="flex items-center gap-3">
                  <button
                    onClick={() => onToggleLike(video._id)}
                    className={`flex items-center gap-1.5 font-bold transition ${
                      video.isLiked ? 'text-tangerine' : 'text-charcoal hover:text-tangerine'
                    }`}
                  >
                    <Heart className={`w-4 h-4 ${video.isLiked ? 'fill-tangerine text-tangerine' : ''}`} />
                    <span>{video.likesCount || 0}</span>
                  </button>
                  <button
                    onClick={() => onToggleSave(video._id)}
                    className={`flex items-center gap-1 font-bold transition ${
                      video.isSaved ? 'text-forest' : 'text-charcoal hover:text-forest'
                    }`}
                  >
                    <Bookmark className={`w-4 h-4 ${video.isSaved ? 'fill-forest text-forest' : ''}`} />
                    <span>Save</span>
                  </button>
                </div>
                <span>{video.views} views</span>
              </div>

              {video.relatedCourse && (
                <div className="p-3.5 rounded-xl bg-white border-2 border-charcoal shadow-brutal-sm">
                  <p className="font-mono text-[10px] text-forest font-bold uppercase mb-1">Associated Exhibition:</p>
                  <p className="font-display font-bold text-xs text-charcoal line-clamp-1">
                    {(video.relatedCourse as any).title}
                  </p>
                  <Link
                    to={`/courses/${(video.relatedCourse as any).slug || (video.relatedCourse as any)._id}`}
                    onClick={onClose}
                    className="mt-2.5 w-full flex items-center justify-center gap-1.5 py-2 rounded-lg bg-forest text-xs font-mono font-bold text-acid border border-charcoal shadow-brutal-sm hover:-translate-y-0.5 active:translate-y-0 transition"
                  >
                    <BookOpen className="w-3.5 h-3.5" /> Mount Exhibition Details
                  </Link>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
